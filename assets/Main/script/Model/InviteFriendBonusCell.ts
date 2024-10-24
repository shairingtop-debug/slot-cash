
import { _decorator, Component, Node, Label } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = InviteFriendBonusCell
 * DateTime = Mon Jan 16 2023 02:43:05 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = InviteFriendBonusCell.ts
 * FileBasenameNoExtension = InviteFriendBonusCell
 * URL = db://assets/Main/script/Model/InviteFriendBonusCell.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('InviteFriendBonusCell')
export class InviteFriendBonusCell extends Component {
    @property(Label)
	private m_lblTime: Label = null;

	@property(Label)
	private m_lblBonus: Label = null;

	@property(Label)
	private m_lblInvited: Label = null;

	@property(Label)
	private m_lblDeposited: Label = null;

	initCell(time: string, bonus: string, invited: string, dep: string){
		this.m_lblTime.string = time;
		this.m_lblBonus.string = bonus;
		this.m_lblInvited.string = invited;
		this.m_lblDeposited.string = dep;
	}
}