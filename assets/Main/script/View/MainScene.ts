import async from 'async';
import {_decorator, AudioClip, AudioSource, Camera, Canvas, find, instantiate, Node, Prefab, v3} from 'cc';
import {STAMPS_INFO_CONFIGS} from '../../res/subViews/configs/stamps_info';
import {AudioManager} from '../Controller/AudioManager';
import {FixedScreen} from '../Controller/FixedScreen';
import WSManager from '../Controller/network/WSManager';
import {NotificationCenter} from '../Controller/NotificationCenter';
import {PlatformManager} from '../Controller/platform/PlatformManager';
import {SlotCommon} from '../Controller/SlotCommon';
import {ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE} from '../Controller/UIManager';
import {HallSlot} from '../Model/HallSlot';
import ConsoleLog from '../Utils/ConsoleLog';
import {GAME_DEFINE} from '../Utils/GameDefine';
import {STAMP_ITEM_INFO} from '../Utils/StampDefine';
import {LocalConfigManager} from "../Controller/LocalConfigManager";
import {HttpManager} from "../Controller/network/HttpManager";

const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = MainScene
 * DateTime = Fri Nov 26 2021 17:10:13 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = MainScene.ts
 * FileBasenameNoExtension = MainScene
 * URL = db://assets/Main/script/View/MainScene.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('MainScene')
export class MainScene extends FixedScreen {
	@property({ type: [Prefab], displayName:''})
	private slotPrefabs: Prefab[] = [];
	
	@property({ type: Prefab, displayName:'' })
	private networkAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private rewardAlertView: Prefab = null;
	
	@property({ type: Prefab, displayName:'' })
	private playbillAlertView: Prefab = null;
	
	@property({ type: Prefab, displayName:'' })
	private dailyBonusAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private remoteLoginAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private withdrawAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private newsView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private emailAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private inviteFriendsAlertView: Prefab = null;

	@property({type: Prefab})
	private firstRechargeAlertView: Prefab = null;

	@property({type: Prefab})
	private phoneBindAlertView: Prefab = null;

	@property({type: Prefab})
	private noticeAlertView: Prefab = null;

	@property({type: Prefab})
	private userBackAlertView: Prefab = null;

	@property({type: Prefab})
	private betAlertView: Prefab = null;

	@property({type: Node})
	private m_lobbyPhoneBindNode: Node = null;

	@property(Node)
	private m_lobbySlotsContent: Node = null;

	@property(Node)
	private m_diamondSlotsContent: Node = null;

	@property(Node)
	private m_hallView: Node = null;

	@property(Node)
	private m_hallBgNode: Node = null;

	@property(Node)
	private m_subViewRootNode: Node = null;

	@property(Node)
	private m_subToolsView: Node = null;

	@property(AudioSource)
	private m_bgmAudio: AudioSource = null;

	@property(AudioSource)
	private m_soundAudio: AudioSource = null;

	@property(AudioClip)
	private m_bgmClip: AudioClip = null;

	@property(Node)
	private m_btnOldPlayer: Node = null;

	@property(Node)
	private m_inviteNode: Node = null;

	private m_slotInfoList: SlotCommon.HALL_SLOT_INFO[] = null;
	private m_slotPrefabList: {[name: string]: Prefab} = null;
	private m_heardBeatInterval: number = -1;
	private m_slotList: { [machineCode: string]: HallSlot} = null;
	private m_backDay: number = 0;

    onLoad(){
		super.onLoad();
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_ENTER);
		ConsoleLog.getInstance().info(this, "onLoad");
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOBBY_ENTER);
		// Add By Zack@20230531
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_NETWORK_VIEW, ()=>{
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, this.networkAlertView);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_BET_ALERT_VIEW, (data: any)=>{
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.BET_ALERT_VIEW, this.betAlertView, false, data);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_REMOTE_LOGIN, ()=>{
			UIManager.getInstance().closeAllView();
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.REMOTE_LOGIN_VIEW, this.remoteLoginAlertView, false);
		}, this);

		// Add By Zack@20231013
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS, (data: any) => {
			if (data && data['coins'] > 0) {
				UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.USER_BACK_ALERT_VIEW, this.userBackAlertView, true, data);
			}
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PHONE_BIND, ()=>{
			this.m_lobbyPhoneBindNode.active = false;
		}, this);
		this.updatePhoneBind();
		this.uploadReferrer();
		// this.m_inviteNode.active = SlotCommon.HallConfig.IS_B;

		this.m_heardBeatInterval = setInterval(() => {
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.HEARTBEAT);
		}, 3000);

		AudioManager.getInstance().init(this.m_bgmAudio, this.m_soundAudio);
		AudioManager.getInstance().playMusic(this.m_bgmClip, true);
		UIManager.getInstance().init(this.m_subViewRootNode);

		const canvas: Canvas = find("Canvas").getComponent(Canvas);

		let playerId = LocalConfigManager.getInstance().getPlayerId();
		if (parseInt(playerId) >= 10015748 && parseInt(playerId) <= 10016704) {
			let showBackNotice = LocalConfigManager.getInstance().getItem("ShowBackNotice");
			if (!showBackNotice) {
				UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.NOTICE_VIEW, this.noticeAlertView, true, 0);
			}
		}

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_SLOT_LIST, (slotListInfo: SlotCommon.HALL_SLOT_INFO[])=>{
			this.m_slotInfoList = slotListInfo;
			if (!this.m_slotPrefabList) {
				// Modify By Zack@20230601
				if (this.slotPrefabs.length <= 0) {
					ConsoleLog.getInstance().error(this, "load slots error!");
					return;
				}
				this.initSlotPrefabList(this.slotPrefabs);
				this.updateSlotList(slotListInfo);
				// ResourcesManager.getInstance().loadDir("prefabs/slots", Prefab, (prefabList: Prefab[]) => {
				// 	if (!prefabList) {
				// 		ConsoleLog.getInstance().error(this, "load slots error!");
				// 		return;
				// 	}
				// 	this.initSlotPrefabList(prefabList);
				// 	this.updateSlotList(slotListInfo);
				// });
				return;
			}
			this.updateSlotList(slotListInfo);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SLOT_VIEW, ()=>{
			canvas.alignCanvasWithScreen = false;
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SLOT_LOADING_VIEW);
			this.m_hallView.active = false;
			this.m_hallBgNode.active = false;
			this.m_subToolsView.active = true;
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_AD_SLOT_VIEW, () => {
			this.m_hallView.active = false;
			this.m_hallBgNode.active = false;
		}, this);

		const camera: Camera = find("Canvas").getComponentInChildren(Camera);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW, () => {
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_LOBBY_CONFIG);
			canvas.alignCanvasWithScreen = true;
			camera.node.position = v3(0, 0, camera.node.position.z);
			SlotCommon.HallConfig.SLOT_IS_LOADING = false;
			this.m_hallView.active = true;
			this.m_hallBgNode.active = true;
			this.m_subToolsView.active = false;
			AudioManager.getInstance().closeSound();
			AudioManager.getInstance().playMusic(this.m_bgmClip, true);
			// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_HAS_MONTHLY_PAYMENT);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_DAILY_INFO);
			// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_IS_BACK_PLAYER);
			// Delete By Zack@20230604
			// const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
			// if (vipInfo.vipLevel < 2) {
				// Modify By Zack@20230704
				// UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FIRST_RECHARGE_VIEW, this.firstRechargeAlertView, true, 0);
				// UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYBILL_VIEW, this.playbillAlertView, true, 0, () => {
					// UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYBILL_VIEW, true, 1);
				// });
			// }
		}, this);

		// Modify By Zack@20230801
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BONUS_INFO, (dailyBonusInfo: SlotCommon.CHECK_IN_INFO) => {
			if (dailyBonusInfo.todayIsReceived || SlotCommon.HallConfig.IS_SHOW_NEWS) {
				UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FIRST_RECHARGE_VIEW, this.firstRechargeAlertView, true, 0);
				return;
			}
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DAILY_BONUS_VIEW, this.dailyBonusAlertView, true, dailyBonusInfo);
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FIRST_RECHARGE_VIEW, this.firstRechargeAlertView, true, 0);
		}, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HAS_MONTHLY_PAYMENT, () => {
		// 	UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.MONTHLY_PAYMENT_VIEW);
		// }, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEW_STAMPS, (stampsList)=>{
			const stampsInfoList: STAMP_ITEM_INFO[] = [];
			for(let i=0; i<stampsList.length; i++){
				const stamp = stampsList[i];
				stampsInfoList.push({
					id: stamp['id'],
					name: STAMPS_INFO_CONFIGS['stamp' + stamp['id']].name,
					star: stamp['star'],
					color: STAMPS_INFO_CONFIGS['stamp' + stamp['id']].color,
					lp: stamp['price'],
					count: stamp['count'],
					info: ""
				});
			}
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.rewardAlertView, false, { stamps: stampsInfoList });
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ALBUM_EXCHANGE_RESULT, (result) => {
			if(result['result'] != 1){
				UIManager.getInstance().showToast(result['message']);
				return;
			}
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.rewardAlertView, false, { coin: result['rewardCoin'], lp: result['rewardLp'] });
		}, this);

		// Deleted By Zack@20230529
		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_INFO, (day: number)=>{
		// 	this.m_backDay = day;
		// 	if (day > 0){
		// 		this.m_btnOldPlayer.active = true;
		// 		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.OLD_PLAYER_BACK_VIEW, true, this.m_backDay);
		// 	} else {
		// 		this.m_btnOldPlayer.active = false;
		// 	}
		// }, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIDEO_AD_REWARD, (rewardNum: number) => {
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		}, this);

		// Add By Zack@20230717
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, ()=>{
			this.updateSlotList(this.m_slotInfoList);
		}, this)

		// Add By Zack@20230724
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_FIRST_RECHARGE, ()=>{
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FIRST_RECHARGE_VIEW, this.firstRechargeAlertView, false, 0);
		}, this)

		// Modify By Zack@20230522
		// PlatformManager.getInstance().checkPay();
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_LOBBY_CONFIG);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STORE_FREE_COINS);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_WHEEL_HOURLY);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_WHEEL_WIN);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_VIP_INFO);
		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_IS_BACK_PLAYER);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_DAILY_INFO);
	}

	private uploadReferrer() {
		ConsoleLog.getInstance().info(this, `uploadReferrer enter`);
		let referrerLoad = LocalConfigManager.getInstance().getItem("ReferrerUpload");
		ConsoleLog.getInstance().info(this, `uploadReferrer1 ${JSON.stringify(referrerLoad)}`);
		if (referrerLoad) {
			return;
		}
		jsb.bridge.onNative = (referrer: string): void => {
			ConsoleLog.getInstance().info(this, `uploadReferrer2 ${JSON.stringify(referrer)}`);
			HttpManager.uploadReferrerUrl(referrer, (isSuccess => {
				ConsoleLog.getInstance().info(this, `uploadReferrer3 ${JSON.stringify(isSuccess)}`);
				if (isSuccess) {
					LocalConfigManager.getInstance().setItem("ReferrerUpload", true);
				}
			}));
		}
		if (GAME_DEFINE.RES_OFFLINE_FLAG) {
			jsb.bridge.onNative("");
			return;
		}
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2004) {
			jsb.bridge.sendToNative("initClient", "");
			return;
		}
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2007) {
			jsb.reflection.callStaticMethod("com.cocos.lib.CocosHelper", "initInstall", "()V");
			return;
		}
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2009) {
			jsb.reflection.callStaticMethod("com.cocos.lib.CocosHelper", "initAndroidClient", "()V");
			return;
		}
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2010) {
			jsb.reflection.callStaticMethod("com.cocos.lib.CocosHelper", "initReferrerClient", "()V");
			return;
		}
	}

	private updatePhoneBind() {
		let lastPhone = LocalConfigManager.getInstance().getLastLoginPhone();
		if (lastPhone) {
			this.m_lobbyPhoneBindNode.active = false;
		}
	}

	private updateSlotList(slotListInfo: SlotCommon.HALL_SLOT_INFO[]){
		if (!this.m_slotList) {
			this.m_slotList = {};
		}
		// Add By Zack@20230717
		let slotsNum = slotListInfo.length;
		for (let i = 0; i < slotsNum; i++) {
			let slotItemInfo = slotListInfo[i];
			slotItemInfo.machineVipLevel = (i < (slotsNum/2) ? 2 : 3);
		}
		async.eachLimit(slotListInfo, 5, (item, cb) => {
			this.createSlot(item);
			setTimeout(cb, 0);
		});
	}

	private initSlotPrefabList(prefabList: Prefab[]){
		this.m_slotPrefabList = {};
		for(let i=0, count=prefabList.length; i<count; i++){
			const prefab = prefabList[i];
			this.m_slotPrefabList[prefab.data.name] = prefab;
		}
	}

	private createSlot(slotInfo: SlotCommon.HALL_SLOT_INFO){
		const prefab = this.m_slotPrefabList[`Slot${slotInfo.machineCode}`];
		if (!prefab){
			return;
		}
		const machineCode: string = String(slotInfo.machineCode);
		let slot: HallSlot = this.m_slotList[machineCode];
		if (slot){
			slot.initSlot(slotInfo);
			return;
		}
		const item: Node = instantiate(prefab);
		slot = item.getComponent(HallSlot);
		this.m_slotList[machineCode] = slot;
		slot.initSlot(slotInfo);
		// ConsoleLog.getInstance().flow(this, `createSlot ${JSON.stringify(slotInfo)}`);
		item.parent = this.m_lobbySlotsContent;
	}

	private onSelectedTab(e: Event, index: number){
		this.m_lobbySlotsContent.active = index == 1;
		this.m_diamondSlotsContent.active = index == 2;
	}

	private onClickMission(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_DAILY);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DAILY_BONUS_VIEW, this.dailyBonusAlertView, true, null);
		// UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.TASK_VIEW);
	}

	private onClickStamp(){
    	ConsoleLog.getInstance().error(this, "StampView not found!");
		// UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.STAMP_VIEW, this.stampView);
	}

	private onClickNews() {
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.NEWS_VIEW, this.newsView);
	}

	private onClickEmail(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_INBOX);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.EMAIL_VIEW, this.emailAlertView);
	}

	private onClickInvite() {
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.INVITE_FRIENDS_VIEW, this.inviteFriendsAlertView);
	}

	private onClickAd(){
		ConsoleLog.getInstance().error(this, "AdView not found!");
		// UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIDEO_VIEW);
		// PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_REWARD_VIDEO);
		// UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.GET_COIN, (isSuccess: boolean, msg?: string) => {
		// 	if (!isSuccess) {
		// 		//toast显示msg
		// 		UIManager.getInstance().showToast(msg);
		// 		return;
		// 	}
		// 	WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_AD_COMPLETE);
		// 	PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_REWARD_VIDEO);
		// });
	}

	private onClickAdSlot(){
		ConsoleLog.getInstance().error(this, "AdSlotView not found!");
	// 	UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
	// 	HttpManager.getAdSlotConfig((isSuccess: boolean, data: any) => {
	// 		if (!isSuccess) {
	// 			return;
	// 		}
	// 		const showAdSlot = async ()=>{
	// 			const prefab = await ResourcesManager.getInstance().getResWithPath("prefabs/view/AdSlotView", Prefab);
	// 			const view = UIManager.getInstance().addSlotView(prefab);
	// 			view.getComponent(AdSlotMachineView).initAdSlot(data);
	// 		}
	// 		showAdSlot();
	// 	});
	}

	private onClickOldPlayer(){
		ConsoleLog.getInstance().error(this, "OldPlayerView not found!");
		// UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.OLD_PLAYER_BACK_VIEW, true, this.m_backDay);
	}

	private onClickWithdraw(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_WITHDRAW);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.WITHDRAW_VIEW, this.withdrawAlertView);
	}

	private onClickBindPhone(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_BIND);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_BIND_VIEW, this.phoneBindAlertView);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_SLOT_LIST, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_NETWORK_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_BET_ALERT_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SLOT_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_AD_SLOT_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HAS_MONTHLY_PAYMENT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEW_STAMPS, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ALBUM_EXCHANGE_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BONUS_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIDEO_AD_REWARD, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_REMOTE_LOGIN, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PHONE_BIND, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_FIRST_RECHARGE, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS, this);
		clearInterval(this.m_heardBeatInterval);
		WSManager.getInstance().closeHallSocket();
	}
}
