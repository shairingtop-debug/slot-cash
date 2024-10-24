
import { _decorator, Component, Node, Label, Button } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { SlotCommon } from '../Controller/SlotCommon';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BackDailyBonusItem
 * DateTime = Tue Sep 27 2022 22:24:37 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BackDailyBonusItem.ts
 * FileBasenameNoExtension = BackDailyBonusItem
 * URL = db://assets/Main/script/Model/BackDailyBonusItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackDailyBonusItem')
export class BackDailyBonusItem extends Component {
	@property(Node)
	private m_currRect: Node = null;

	@property(Node)
	private m_checkedNode: Node = null;

	@property(Label)
	private m_lblCoin: Label = null;

	setReward(isCurr: boolean, isChecked: boolean, coinNum: number) {
		this.m_checkedNode.active = isChecked;
		this.m_currRect.active = isCurr;
		this.m_lblCoin.string = CustomTools.bigNumber2Short(coinNum);
		if (isCurr && !isChecked) {
			this.node.getComponent(Button).interactable = true;
		}
	}

	setReceived() {
		this.node.getComponent(Button).interactable = false;
		this.m_checkedNode.active = true;
		this.m_currRect.active = true;
	}

	private onClickCheckin() {
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_DAILY_BONUS_REWARD);
	}
}
