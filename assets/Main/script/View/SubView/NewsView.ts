
import { _decorator, Component, Node, Label, Button, instantiate, Prefab } from 'cc';
import { LocalConfigManager } from '../../Controller/LocalConfigManager';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { DailyBonusAlertView } from './DailyBonusAlertView';
import { SubView } from './SubView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = NewsView
 * DateTime = Tue Apr 12 2022 11:14:31 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = NewsView.ts
 * FileBasenameNoExtension = NewsView
 * URL = db://assets/Main/script/View/SubView/NewsView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('NewsView')
export class NewsView extends SubView {
	@property({ type: Prefab, displayName:'' })
	private shopView: Prefab = null;
	
	@property({ type: Prefab, displayName:'' })
	private vipInfoAlertView: Prefab = null;

	@property(Node)
	private m_newsNodeArr: Node[] = [];

	// @property(Label)
	// private m_lblTime: Label = null;

	// @property(Label)
	// private  m_lblReward: Label = null;

	// @property(Node)
	// private m_timeInfoNode: Node = null;

	// @property(Node)
	// private m_rewardInfoNode: Node = null;

	@property(Node)
	private m_redPoints: Node[] = [];

	// @property(Node)
	// private m_timeNode: Node = null;

	@property(Button)
	private m_btnReward: Button = null;

	@property(Node)
	private m_dailyBonusLoading: Node = null;

	@property(DailyBonusAlertView)
	private m_dailyBonusView: DailyBonusAlertView = null;

	private m_timeCount: number = 0;
	private m_isReceived: boolean = false;
	private m_rewardNum: number = 0;

	showView(args: any, cb: () => void) {
		SlotCommon.HallConfig.IS_SHOW_NEWS = true;
		LocalConfigManager.getInstance().reduceNewsNum(0);
		let pointTags: boolean[] = LocalConfigManager.getInstance().getNewsTags();
		for (let i=0,count=pointTags.length; i<count; i++){
			const tag = pointTags[i];
			this.m_redPoints[i] && (this.m_redPoints[i].active = tag);
		}

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEWS_REWARD_INFO, (rewardInfo: any)=>{
		// 	// { "reward": 1000000, "receiveFlag": false, "countDown": 48400 }
		// 	this.m_timeNode.active = true;

		// 	this.m_isReceived = rewardInfo['receiveFlag'];
		// 	this.m_rewardNum = rewardInfo['reward'];
		// 	this.m_lblReward.string = CustomTools.bigNumber2Str(this.m_rewardNum);
		// 	this.m_timeCount = rewardInfo['countDown'];
		// 	this.m_lblTime.string = CustomTools.secondFormat(this.m_timeCount);
		// 	this.schedule(this.timeCountdown.bind(this), 1, this.m_timeCount, 1);

		// 	this.m_btnReward.interactable = !this.m_isReceived;

		// 	if(this.m_isReceived){
		// 		let pointTags: boolean[] = LocalConfigManager.getInstance().getNewsTags();
		// 		for (let i = 0, count = pointTags.length; i < count; i++) {
		// 			LocalConfigManager.getInstance().reduceNewsNum(i);
		// 			this.m_redPoints[i] && (this.m_redPoints[i].active = false);
		// 		}
		// 		return;
		// 	}

		// 	if (LocalConfigManager.getInstance().getNewsNum() == 0) {
		// 		this.showCanReward();
		// 	}
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEWS_REWARD, (rewardInfo: any) => {
		// 	if (rewardInfo['result'] != 1){
		// 		UIManager.getInstance().showToast(rewardInfo['msg']);
		// 		return;
		// 	}
		// 	Tween.stopAllByTarget(this.m_btnReward.node);
		// 	this.m_btnReward.interactable = false;
		// 	UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, false, { coin: this.m_rewardNum });
		// 	WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		// }, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BONUS_INFO, this.showDailyBonusView.bind(this), this);

		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_NEWS_REWARD_INFO);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_DAILY_INFO);
	}

	// private timeCountdown(){
	// 	this.m_timeCount--;
	// 	if (this.m_timeCount<0){
	// 		this.resetReward();
	// 		return;
	// 	}
	// 	let pointTags: boolean[] = LocalConfigManager.getInstance().getNewsTags();
	// 	for (let i = 0, count = pointTags.length; i < count; i++) {
	// 		const tag = pointTags[i];
	// 		this.m_redPoints[i] && (this.m_redPoints[i].active = tag);
	// 	}
	// 	this.m_lblTime.string = CustomTools.secondFormat(this.m_timeCount);
	// }

	// private resetReward(){
	// 	this.m_btnReward.interactable = true;
	// 	this.m_timeCount = 60 * 60 * 24;
	// 	this.m_lblTime.string = CustomTools.secondFormat(this.m_timeCount);
	// 	this.schedule(this.timeCountdown.bind(this), 1, this.m_timeCount, 1);
	// 	LocalConfigManager.getInstance().reduceNewsNum(0);
	// }

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.NEWS_VIEW);
	}
    
	// private onClickTimeInfo(){
	// 	if(this.m_timeInfoNode.active){
	// 		Tween.stopAllByTarget(this.m_timeInfoNode);
	// 		this.m_timeInfoNode.active = false;
	// 		this.m_timeInfoNode.scale = v3(0, 0, 1);
	// 		return;
	// 	}
	// 	this.m_timeInfoNode.active = true;
	// 	tween(this.m_timeInfoNode).to(0.1, {scale: v3(1, 1, 1)}).delay(2).to(0.1, {scale: v3(0, 0, 1)}).call(()=>{
	// 		this.m_timeInfoNode.active = false;
	// 	}).start();
	// }

	// private onClickReward() {
	// 	if(LocalConfigManager.getInstance().getNewsNum()!=0){
	// 		if (this.m_rewardInfoNode.active) {
	// 			Tween.stopAllByTarget(this.m_rewardInfoNode);
	// 			this.m_rewardInfoNode.active = false;
	// 			this.m_rewardInfoNode.scale = v3(0, 0, 1);
	// 			return;
	// 		}
	// 		this.m_rewardInfoNode.active = true;
	// 		tween(this.m_rewardInfoNode).to(0.1, { scale: v3(1, 1, 1) }).delay(2).to(0.1, { scale: v3(0, 0, 1) }).call(() => {
	// 			this.m_rewardInfoNode.active = false;
	// 		}).start();
	// 		return;
	// 	}
	// 	WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_NEWS_REWARD);
	// }

	private onSelTab(e: Event, index: number){
		if(index == 0){
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_DAILY_INFO);
		}
		LocalConfigManager.getInstance().reduceNewsNum(index);
		// const pointNode = instantiate(this.m_redPoints[index]);
		// pointNode.parent = this.node;
		// pointNode.worldPosition = this.m_redPoints[index].worldPosition;
		this.m_redPoints[index].active = false;
		// if(pointNode.active){
			// tween(pointNode).by(0.06, {position: v3(0, -20)}).to(0.4, {worldPosition: this.m_btnReward.node.worldPosition}).call(()=>{
			// 	pointNode.active = false;
			// 	tween(this.m_btnReward.node).to(0.1, {scale: v3(1.4, 1.4,1)}).to(0.06, {scale: Vec3.ONE}).call(()=>{
			// 		if(LocalConfigManager.getInstance().getNewsNum() == 0){
			// 			this.showCanReward();
			// 		}
			// 	}).start();
			// }).start();
			// pointNode.active = false;
		// }
		for (let i = 0, count = this.m_newsNodeArr.length; i<count; i++){
			this.m_newsNodeArr[i].active = index==i;
		}
	}

	private showDailyBonusView(dailyBonusInfo: any){
		this.m_dailyBonusLoading.active = false;
		this.m_dailyBonusView.showView(dailyBonusInfo, null);
		this.m_dailyBonusView.node.active = true;
	}

	// private showCanReward(){
	// 	tween(this.m_btnReward.node).repeatForever(tween().to(1, {scale:v3(1.4, 1.4, 1)}).to(1, {scale:Vec3.ONE})).start();
	// }

	private goHome(){
		this.onClickClose();
	}

	private goShop(){
		this.onClickClose();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.shopView);
	}

	private onClickVip(){
		this.onClickClose();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.VIP_INFO_VIEW, this.vipInfoAlertView);
	}

	private onClickPass(){
		this.onClickClose();
		UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.TASK_VIEW, false, 3);
	}

	onDestroy(){
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEWS_REWARD_INFO, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEWS_REWARD, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BONUS_INFO, this);
		SlotCommon.HallConfig.IS_SHOW_NEWS = false;
	}
}
