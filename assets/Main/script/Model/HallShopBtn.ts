
import { _decorator, Component, Node, Label, Prefab } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { PlatformManager } from '../Controller/platform/PlatformManager';
import { SlotCommon } from '../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import CustomTools from '../Utils/CustomTools';
import { GAME_DEFINE } from '../Utils/GameDefine';
import {HttpManager} from "../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = HallShopBtn
 * DateTime = Wed Apr 06 2022 13:54:37 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HallShopBtn.ts
 * FileBasenameNoExtension = HallShopBtn
 * URL = db://assets/Main/script/Model/HallShopBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('HallShopBtn')
export class HallShopBtn extends Component {
	@property({ type: Prefab, displayName:'' })
	private shopView: Prefab = null;

	// @property(Node)
	// private m_activityNode: Node = null;

	// @property(Label)
	// private m_lblActivityTime: Label = null;

	// @property(Node)
	// private m_freeCoinNode: Node = null;

	// private m_activityTime: number = 0;

	onLoad(){
		// let isFirstHall: boolean = true;
		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ACTIVITY_INFO, (data: any) => {
		// 	this.unscheduleAllCallbacks();
		// 	this.m_activityTime = Number(data['countDown']);
		// 	if (this.m_activityTime<=0){
		// 		this.unscheduleAllCallbacks();
		// 		this.m_activityNode.active = false;
		// 		return;
		// 	}
		// 	this.timeCountDown();
		// 	if(isFirstHall){
		// 		isFirstHall = false;
		// 		if (UIManager.getInstance().getHasViewInHall()) {
		// 			return;
		// 		}
		// 		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.ACTIVITY_VIEW);
		// 	}
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS, (coinsNum: number)=>{
		// 	if (!LocalConfigManager.getInstance().isGuideFreeCoin()) {
		// 		return;
		// 	}
		// 	this.m_freeCoinNode.active = coinsNum && coinsNum != 0;
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS_RESULT, () => {
		// 	this.m_freeCoinNode.active = false;
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW, () => {
		// 	if (this.m_activityNode.active) {
		// 		if (UIManager.getInstance().getHasViewInHall()) {
		// 			return;
		// 		}
		// 		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.ACTIVITY_VIEW);
		// 	}
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, (data) => {
		// 	if(data['type'] == "Gift"){
		// 		this.m_activityTime = 0;
		// 	}
		// }, this);

		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STORE_FREE_COINS);
	}

	// onEnable(){
		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_ACTIVITY);
	// }

	// private timeCountDown(){
	// 	this.m_activityTime--;
	// 	if(this.m_activityTime <= 0){
	// 		this.m_activityNode.active = false;
	// 		return;
	// 	}

	// 	this.m_lblActivityTime.string = CustomTools.secondFormat(this.m_activityTime);
	// 	this.m_activityNode.active = true;
	// 	this.scheduleOnce(this.timeCountDown.bind(this), 1);
	// }

	private onClickBuy() {
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_BUY);
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BUTTON_BUY_CLICK);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.shopView);
	}

	// private onClickActivity(){
	// 	PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BUTTON_DEAL_CLICK);
	// 	UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.ACTIVITY_VIEW);
	// }

	onDestroy(){
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ACTIVITY_INFO, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS_RESULT, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, this);
	}
}
