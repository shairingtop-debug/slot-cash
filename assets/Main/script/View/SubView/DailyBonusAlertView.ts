
import { _decorator, Component, Node, Label, ProgressBar, Prefab } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { DailyBonusBox } from '../../Model/DailyBonusBox';
import { DailyBonusItem } from '../../Model/DailyBonusItem';
import CustomTools from '../../Utils/CustomTools';
import { AlertView } from './AlertView';
import ConsoleLog from "../../Utils/ConsoleLog";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = DailyBonusAlertView
 * DateTime = Fri Dec 10 2021 11:52:10 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = DailyBonusAlertView.ts
 * FileBasenameNoExtension = DailyBonusAlertView
 * URL = db://assets/Main/script/View/SubView/DailyBonusAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('DailyBonusAlertView')
export class DailyBonusAlertView extends AlertView {
	@property(Prefab)
	private rewardAlertView: Prefab = null;

	@property(Label)
	private m_lblTime: Label = null;

	@property(DailyBonusItem)
	private m_items: DailyBonusItem[] = [];

	// @property(DailyBonusBox)
	// private m_boxList: DailyBonusBox[] = [];

	// @property(ProgressBar)
	// private m_boxProgress: ProgressBar = null;

	private m_countDownTime: number = 0;
	private m_currDay: number = 0;

	showView(dailyBonusInfos: any, cb: () => void) {
		ConsoleLog.getInstance().info(this, `showView ${JSON.stringify(dailyBonusInfos)}`);
		if (!dailyBonusInfos) {
			NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BONUS_INFO, this.showView.bind(this), this);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_DAILY_INFO);
			return;
		}
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_CHECKIN_RESULT, this.onRecvCheckinResult.bind(this), this);
		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BOX_REWARD, this.onRecvBoxReward.bind(this), this);

		// this.m_boxProgress.progress = dailyBonusInfos['totalCount']/30;
		this.m_currDay = dailyBonusInfos['curDay'];

		const currIndex = dailyBonusInfos.curDay;
		const dataList = dailyBonusInfos.checkinList;
		for (let i = 0; i < 7; i++) {
			const data = dataList[i];
			const item = this.m_items[data.dayIndex - 1];
			item.setReward(currIndex == data.dayIndex, currIndex > data.dayIndex, data.awardCoins);
			// if (currIndex-1 == i){
			// 	dailyBonusInfos.todayIsReceived && item.setReceived();
			// }
		}

		// const boxInfoList = dailyBonusInfos.boxList;
		// if (boxInfoList) {
		// 	for (let i = 0; i < 5; i++) {
		// 		this.m_boxList[i].initBox(boxInfoList[i]);
		// 	}
		// }

		this.m_countDownTime = dailyBonusInfos.countDown;

		this.countDownTime();
		HttpManager.uploadEvent(SlotCommon.EVENTS.DAILY_ENTER);
	}

	onEnable(){

	}

	private countDownTime(){
		if (this.m_countDownTime == 0) {
			// this.onClickClose();
			return;
		}
		this.m_countDownTime--;
		this.m_lblTime.string = CustomTools.secondFormat(this.m_countDownTime);
		this.scheduleOnce(this.countDownTime.bind(this), 1);
	}

	private onRecvCheckinResult(data: any){
		HttpManager.uploadEvent(SlotCommon.EVENTS.DAILY_BONUS);
		ConsoleLog.getInstance().info(this, `onRecvCheckinResult ${JSON.stringify(data)}`);
		// { "result": 1, "awardCoins": 1030000, "curDay": 1 }
		// this.node.active = false;
		const item = this.m_items[this.m_currDay-1];
		item.setReceived();
		if (data['result'] && data['result'] == 1){
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.rewardAlertView, false, { coin: Number(data['awardCoins']) });
			// const totalCount = data['totalCheckInCount'];
			// this.m_boxProgress.progress = totalCount / 30;
			// for (let i = 0; i < 5; i++) {
			// 	this.m_boxList[i].updateBox(totalCount);
			// }
		} else {
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DAILY_BONUS_VIEW);
		}
	}

	private onClickClose(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.DAILY_CLOSE);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DAILY_BONUS_VIEW);
	}

	private onClickCheckin(){
		// const itemIndex = this.m_currDay;
		// const item = this.m_items[itemIndex - 1];
		// ConsoleLog.getInstance().info(this, "Day: "+itemIndex);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_CHECKIN);
	}

	private onRecvBoxReward(data: any){
		// { "value": { "result": 1, "stampList": [{ "star": 2, "price": 38, "count": 0, "id": 1039 }], "boxIndex": 0, "coins": 5000000 }, "command": 1000112 }
		if (data['result'] != 1){
			return;
		}
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.rewardAlertView, false, { coin: data['coins'], stamps: data['stampList'] });
		// this.m_boxList[data['boxIndex']].setReceived();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BONUS_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_CHECKIN_RESULT, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BOX_REWARD, this);
	}
}
