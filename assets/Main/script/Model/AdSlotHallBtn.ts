
import { _decorator, Component, Node, Label } from 'cc';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotHallBtn
 * DateTime = Fri Sep 30 2022 14:07:45 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotHallBtn.ts
 * FileBasenameNoExtension = AdSlotHallBtn
 * URL = db://assets/Main/script/Model/AdSlotHallBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('AdSlotHallBtn')
export class AdSlotHallBtn extends Component {
    // @property(Label)
	// private m_lblTime: Label = null;

	onLoad(){
		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, (countDown: number) => {
		// 	if (countDown > 0) {
		// 		this.m_lblTime.node.parent.active = true;
		// 		this.adSlotTimeCountDown(countDown);
		// 	} else {
		// 		this.m_lblTime.node.parent.active = false;
		// 	}
		// }, this);
		// const adSlotTime = SlotCommon.HallConfig.USER_INFO_DATA.adSlotTime;
		// if (adSlotTime > 0) {
		// 	this.m_lblTime.node.parent.active = true;
		// 	this.adSlotTimeCountDown(adSlotTime);
		// } else {
		// 	this.m_lblTime.node.parent.active = false;
		// }
	}

	// private adSlotTimeCountDown(countDown: number) {
	// 	this.unscheduleAllCallbacks();
	// 	this.m_lblTime.string = CustomTools.secondFormat(countDown);
	// 	this.schedule(() => {
	// 		countDown--;
	// 		if (countDown <= 0) {
	// 			this.m_lblTime.node.parent.active = false;
	// 			this.unscheduleAllCallbacks();
	// 			return;
	// 		}
	// 		this.m_lblTime.string = CustomTools.secondFormat(countDown);
	// 	}, 1, countDown, 1);
	// }

	onDestroy(){
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, this);
	}
}