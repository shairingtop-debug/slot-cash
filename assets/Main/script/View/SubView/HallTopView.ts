
import { _decorator, Component, Node, Label, Widget, view, Size, Animation, UITransform, ParticleSystem2D, AudioClip, AudioSource, Sprite, SpriteFrame, tween, Prefab } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import { LocalConfigManager } from '../../Controller/LocalConfigManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import ResourcesManager from '../../Controller/ResourcesManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { HallVip } from '../SubNode/HallVip';
import { TopOthersPanel } from '../SubNode/TopOthersPanel';
import WSManager from "../../Controller/network/WSManager";
import ConsoleLog from "../../Utils/ConsoleLog";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = HallTopView
 * DateTime = Fri Nov 26 2021 13:59:27 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HallTopView.ts
 * FileBasenameNoExtension = HallTopView
 * URL = db://assets/Main/script/View/SubView/HallTopView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('HallTopView')
export class HallTopView extends Component {

	@property({ type: Prefab, displayName:'' })
	private serviceAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private feedbackAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private playerInfoAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private pigBankView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private exitAlertView: Prefab = null;
	
	@property(Sprite)
	private m_head: Sprite = null;

    @property(HallVip)
	private m_vipNode: HallVip = null;

	@property(Widget)
	private m_coinWidget: Widget = null;

	@property(Widget)
	private m_diamondWidget: Widget = null;

	@property(Widget)
	private m_levelWidget: Widget = null;

	@property(Label)
	private m_lblCoin: Label = null;

	@property(Label)
	private m_lblDiamond: Label = null;

	@property(Label)
	private m_lblLevel: Label = null;

	@property(UITransform)
	private m_levelMask: UITransform = null;

	@property(UITransform)
	private m_levelProgress: UITransform = null;

	@property(ParticleSystem2D)
	private m_lvParticle: ParticleSystem2D = null;

	@property(Node)
	private m_btnBack: Node = null;

	@property(Node)
	private m_otherBtn: Node = null;

	@property(TopOthersPanel)
	private m_topOthersPanel: TopOthersPanel = null;

	@property(Animation)
	private m_piggyAni: Animation = null;

	@property(AudioClip)
	private m_addCoinClip: AudioClip = null;

	@property(AudioSource)
	private m_audioSource: AudioSource = null;

	private m_coinNum: number = 0;
	private m_diamondNum: number = 0;
	private m_expPercent: number = 0;
	private m_bankIsFull: boolean = false;
	private m_expWidth: number = 0;
	private m_isLogin: boolean = true;

	onLoad(){
		const visibleSize: Size = view.getVisibleSize();
		if (visibleSize.width / visibleSize.height > 1334 / 750) {
			const ratio = visibleSize.height / 750;
			const marginOffset = Math.abs(visibleSize.width - 1334 * ratio) * 0.5;
			this.m_coinWidget.right += marginOffset;
			// this.m_diamondWidget.left += marginOffset;
			// this.m_diamondWidget.right += marginOffset;
			this.m_levelWidget.left += marginOffset;
		}

		this.updateHeadImg();
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HEAD_IMG, this.updateHeadImg.bind(this), this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, ()=>{
			this.m_vipNode.setVipLevel(SlotCommon.HallConfig.VIP_INFO_DATA.vipLevel);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, (coinsNum: number)=>{
			this.updateCoin(coinsNum);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_DIAMOND, (diamondNum: number) => {
			this.updateDiamond(diamondNum);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, (time?: number)=>{
			this.updateUserInfo(time);
		}, this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_LEVEL, this.updateLevel.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SLOT_VIEW, ()=>{
			this.node.active = true;
			this.m_head.node.parent.active = false;
			this.m_btnBack.active = true;
		}, this);


		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_AD_SLOT_VIEW, () => {
			this.node.active = true;
			this.m_head.node.parent.active = false;
			this.m_btnBack.active = true;
		}, this);


		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW, () => {
			this.node.active = true;
			this.m_head.node.parent.active = true;
			this.m_btnBack.active = false;
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, () => {
			if (this.m_piggyAni) {
				if (this.m_piggyAni.getState("piggy_add_coin").isPlaying){
					return;
				}
				this.m_piggyAni.play();
			}
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, (data) => {
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		}, this);

		// Delete By Zack@20230529
		// const debugAction = tween(this.m_otherBtn).delay(8).call(()=>{
		// 	UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DEBUG_VIEW, null, null);
		// });
		// this.m_otherBtn.on(Node.EventType.TOUCH_START, ()=>{
		// 	debugAction.start();
		// }, this);
		//
		// this.m_otherBtn.on(Node.EventType.TOUCH_END, () => {
		// 	debugAction.stop();
		// }, this);
		//
		// this.m_otherBtn.on(Node.EventType.TOUCH_CANCEL, () => {
		// 	debugAction.stop();
		// }, this);
	}

	private updateHeadImg(){
		const userInfo = LocalConfigManager.getInstance().getPlayerInfo();
		if (userInfo.headImg && userInfo.headImg.length > 0) {
			ResourcesManager.getInstance().loadFrameWithUrl(userInfo.headImg, (frame: SpriteFrame) => {
				this.m_head.spriteFrame = frame;
			});
		}
	}

	start(){
		this.m_expWidth = this.m_levelMask.node.parent.getComponent(UITransform).width;
		this.m_levelProgress.width = this.m_expWidth-18;
	}

	onEnable(){
		this.updateUserInfo();
	}

	private onClickHead(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_HEAD);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYER_INFO_VIEW, this.playerInfoAlertView);
	}

	private onClickBack(){
		if(SlotCommon.SlotConfig.IS_SPECIAL){
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.EXIT_VIEW, this.exitAlertView);
		} else {
			UIManager.getInstance().closeSubView();
		}
	}

	private onClickPigBank(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_PIGGY);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.PIG_BANK_VIEW, this.pigBankView);
	}

	private onClickLevel(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_LEVEL);
		UIManager.getInstance().showToast("Betting amount can increase level");
	}

	private updateCoin(coinNum: number, time: number=3){
		if (CustomTools.toDecimal(coinNum) != CustomTools.toDecimal(this.m_coinNum)) {
			ConsoleLog.getInstance().info(this, `updateCoin ${coinNum} - ${this.m_coinNum} - ${time}`);
			this.m_lblCoin.node.parent.getComponent(Widget).updateAlignment();
			const numLen = Math.floor(this.m_lblCoin.node.parent.getComponent(UITransform).width / 32) - 3;
			CustomTools.updateLabelNum(this.m_lblCoin, this.m_coinNum, coinNum, time, true, "", numLen);
			AudioManager.getInstance().stopMusic(this.m_audioSource);
			if (!this.m_isLogin && this.m_coinNum < coinNum){
				AudioManager.getInstance().playMusic(this.m_addCoinClip, false, this.m_audioSource);
				this.scheduleOnce(() => {
					AudioManager.getInstance().stopMusic(this.m_audioSource);
				}, time);
			}
			this.m_isLogin = false;
			this.m_coinNum = coinNum;
		}
	}

	private updateDiamond(diamondNum: number, time: number = 3) {
		if (diamondNum != this.m_diamondNum) {
			if (diamondNum.toString().length > 3) {
				this.m_lblDiamond.string = CustomTools.bigNumber2Short(diamondNum, 1);
			} else {
				this.m_lblDiamond.string = CustomTools.bigNumber2Str(diamondNum);
			}
			this.m_diamondNum = diamondNum;
		}
	}

	private updateBankStatus(isFull: boolean){
		if (isFull != this.m_bankIsFull) {
			this.m_bankIsFull = isFull;
		}
	}

	private updateUserInfo(time: number=3){
		this.updateCoin(SlotCommon.HallConfig.USER_INFO_DATA.coins, time);
		this.updateLevel();
		this.updateDiamond(SlotCommon.HallConfig.USER_INFO_DATA.diamond, time);
	}

	private updateLevel(){
		this.m_lblLevel.string = "L." + SlotCommon.HallConfig.USER_INFO_DATA.level;
		const expPercent = SlotCommon.HallConfig.USER_INFO_DATA.exp_percent;
		if (SlotCommon.HallConfig.USER_INFO_DATA.exp_percent != this.m_expPercent) {
			this.m_lvParticle.resetSystem();
			CustomTools.updatePercent(this.m_levelMask, this.m_expPercent / 100, expPercent / 100, this.m_expWidth - 18);
			this.m_expPercent = expPercent;
		} else {
			this.m_levelMask.width = expPercent / 100 * (this.m_expWidth - 20);
		}
	}

	private onClickContact(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_SERVICE);
		// Modify By Zack@20230525
		if (SlotCommon.HallConfig.IS_B) {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SERVICE_VIEW, this.serviceAlertView);
		} else {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FEEDBACK_VIEW, this.feedbackAlertView);
		}
	}

	private onClickOthers(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_MENU);
		this.m_topOthersPanel.showPanel();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_LEVEL, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SLOT_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HEAD_IMG, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_DIAMOND, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, this);
	}
}
