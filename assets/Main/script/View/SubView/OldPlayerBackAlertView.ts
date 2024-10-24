
import { _decorator, Component, Node, Label, Toggle } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
import { BackDailyBonusView } from './BackDailyBonusView';
import { BackPassView } from './BackPassView';
import { BackShopView } from './BackShopView';
import { BackTaskView } from './BackTaskView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = OldPlayerBackAlertView
 * DateTime = Tue Sep 27 2022 16:09:15 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = OldPlayerBackAlertView.ts
 * FileBasenameNoExtension = OldPlayerBackAlertView
 * URL = db://assets/Main/script/View/SubView/OldPlayerBackAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('OldPlayerBackAlertView')
export class OldPlayerBackAlertView extends AlertView {
	@property(Label)
	private m_lblDay: Label = null;

	@property(BackDailyBonusView)
	private m_dailyBonusView: BackDailyBonusView = null;

	@property(BackTaskView)
	private m_taskView: BackTaskView = null;

	@property(BackPassView)
	private m_passView: BackPassView = null;

	@property(BackShopView)
	private m_shopView: BackShopView = null;

	@property(Toggle)
	private m_tabToggles: Toggle[] = [];

	@property(Node)
	private m_loadNode: Node = null;

	showView(args: any, cb: () => void) {
		this.m_lblDay.string = String(args);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_TASK_INFO, this.updateTaskInfo.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_DAILY_BONUS_INFO, this.updateDailyBonusInfo.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_DAILY_BONUS_REWARD, (data: any)=>{
			UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, false, { "coin": data['coins']});
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_PASS_INFO, this.updatePassInfo.bind(this), this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_SHOP_INFO, this.updateShopInfo.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, (data) => {
			UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, false, { coin: data['coins'], stamps: data['stampList'] });
		}, this);

		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_DAILY_BONUS_INFO);
	}

	private onClickTab(toggle: Toggle, index: number){
		for (let i = 0; i < this.m_tabToggles.length; i++) {
			this.m_tabToggles[i].interactable = index != i;
		}
		this.m_loadNode.active = true;
		switch (Number(index)){
			case 0:
				this.m_dailyBonusView.node.active = false;
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_DAILY_BONUS_INFO);
				break;
			case 1:
				this.m_taskView.node.active = false;
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_TASK);
				break;
			case 2:
				this.m_passView.node.active = false;
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_PASS_INFO);
				break;
			case 3:
				this.m_passView.node.active = false;
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_SHOP_INFO);
				break;
		}
	}

	private updateDailyBonusInfo(infoData: any) {
		if (this.m_dailyBonusView.node.parent.active){
			this.m_loadNode.active = false;
			this.m_dailyBonusView.updateView(infoData);
		}
	}

	private updateTaskInfo(infoData: any){
		if (this.m_taskView.node.parent.active) {
			this.m_loadNode.active = false;
			this.m_taskView.updateView(infoData);
		}
	}

	private updatePassInfo(infoData: any){
		if (this.m_passView.node.parent.active) {
			this.m_loadNode.active = false;
			this.m_passView.updateView(infoData);
		}
	}

	private updateShopInfo(infoData: any){
		if (this.m_shopView.node.parent.active) {
			this.m_loadNode.active = false;
			this.m_shopView.updateView(infoData);
		}
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.OLD_PLAYER_BACK_VIEW);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_TASK_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_DAILY_BONUS_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_DAILY_BONUS_REWARD, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_PASS_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_SHOP_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, this);
	}
}