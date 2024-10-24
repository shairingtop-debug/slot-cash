
import { _decorator, Component, Node, Label } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import ConsoleLog from '../Utils/ConsoleLog';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = MissionBtn
 * DateTime = Tue Aug 23 2022 14:43:13 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = MissionBtn.ts
 * FileBasenameNoExtension = MissionBtn
 * URL = db://assets/Main/script/Model/MissionBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('MissionBtn')
export class MissionBtn extends Component {
	@property(Node)
	private m_redPointNode: Node = null;

	@property(Label)
	private m_lblNum: Label = null;

	onLoad() {
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS, this.updateNum.bind(this), this);

		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS);
	}

	private updateNum() {
		this.m_redPointNode.active = false;
		let num: number = 0;
		for (let rewardData of SlotCommon.HallConfig.DIAMOND_PASS_CONFIG.rewardList) {
			if (!rewardData.isLock) {
				if (!rewardData.isReceiveFree && rewardData.freeType!=-1){
					num++;
				}
				if ((rewardData.isBuyBase || rewardData.isBuyHigh) && !rewardData.isReceivePay) {
					num++;
				}
			}
		}
		if(num>0){
			this.m_redPointNode.active = true;
		}
		this.m_lblNum.string = String(num);
	}

	onDestroy() {
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS, this);
	}
}
