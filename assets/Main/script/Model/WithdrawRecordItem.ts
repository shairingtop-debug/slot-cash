
import { _decorator, Component, Node, Label } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = WithdrawRecordItem
 * DateTime = Wed Jan 11 2023 10:39:51 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = WithdrawRecordItem.ts
 * FileBasenameNoExtension = WithdrawRecordItem
 * URL = db://assets/Main/script/Model/WithdrawRecordItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('WithdrawRecordItem')
export class WithdrawRecordItem extends Component {
	@property(Label)
	private m_lblDate: Label = null;

	@property(Label)
	private m_lblType: Label = null;

	@property(Label)
	private m_lblAmount: Label = null;

	@property(Label)
	private m_lblDetails: Label = null;

	initItem(date: string, accountType: string, amount: number, details: string){
		this.m_lblDate.string = date;
		this.m_lblType.string = accountType;
		this.m_lblAmount.string = "$"+amount.toFixed(2);
		this.m_lblDetails.string = details;
	}
}
