
import { _decorator, Component, Node, Label, Button } from 'cc';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = DailyBonusItem
 * DateTime = Wed Jan 19 2022 19:32:00 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = DailyBonusItem.ts
 * FileBasenameNoExtension = DailyBonusItem
 * URL = db://assets/Main/script/Model/DailyBonusItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('DailyBonusItem')
export class DailyBonusItem extends Component {
	@property(Node)
	private m_currBg: Node = null;

	@property(Node)
	private m_normalBg: Node = null;

	@property(Node)
	private m_checkedNode: Node = null;

    @property(Label)
	private m_lblCoin: Label = null;

	setReward(isCurr: boolean, isChecked: boolean, coinNum: number){
		this.m_checkedNode.active = isChecked;
		this.m_currBg.active = isCurr;
		this.m_normalBg.active = !isCurr;
		this.m_lblCoin.string = CustomTools.bigNumber2Short(coinNum);
		if(isCurr){
			this.node.getComponent(Button).interactable = true;
		}
	}

	setReceived(){
		this.node.getComponent(Button).interactable = false;
		this.m_checkedNode.active = true;
		this.m_currBg.active = true;
		this.m_normalBg.active = false;
	}
}