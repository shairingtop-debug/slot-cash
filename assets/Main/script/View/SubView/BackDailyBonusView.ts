
import { _decorator, Component, Node, Label } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { BackDailyBonusItem } from '../../Model/BackDailyBonusItem';
import CustomTools from '../../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BackDailyBonusView
 * DateTime = Tue Sep 27 2022 22:09:06 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BackDailyBonusView.ts
 * FileBasenameNoExtension = BackDailyBonusView
 * URL = db://assets/Main/script/View/SubView/BackDailyBonusView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackDailyBonusView')
export class BackDailyBonusView extends Component {
	@property(BackDailyBonusItem)
	private m_items: BackDailyBonusItem[] = [];

	@property(Label)
	private m_lblTime: Label = null;

	private m_time: number = 0;

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_DAILY_BONUS_REWARD, (data: any) => {
			// { "result": 1, "coins": 64500000, "curDay": 2 }
			const currIndex = data['curDay']-1;
			const item = this.m_items[currIndex];
			item && item.setReceived();
		}, this);
	}

	updateView(dailyBonusInfoList: any){
		this.unscheduleAllCallbacks();
		const currDay: number = dailyBonusInfoList['curDay'];
		const todayIsReceived: boolean = dailyBonusInfoList['todayReceived'];

		const dailyInfoList = dailyBonusInfoList['backCheckins'];
		for(let i=0; i<7; i++){
			const data = dailyInfoList[i];
			const item = this.m_items[i];
			if(!data || !item){
				continue;
			}
			item.setReward(i == currDay - 1, data['receivedFlag'], data['reward']);
			if (currDay - 1 == i) {
				todayIsReceived && item.setReceived();
			}
		}

		this.m_time = dailyBonusInfoList['countDown'];
		this.countDownTime();
		this.node.active = true;
	}

	private countDownTime() {
		if (this.m_time == 0) {
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_DAILY_BONUS_INFO);
			return;
		}
		this.m_time--;
		this.m_lblTime.string = "NEXT GIFT IN "+CustomTools.secondFormat(this.m_time);
		this.scheduleOnce(this.countDownTime.bind(this), 1);
	}
}
