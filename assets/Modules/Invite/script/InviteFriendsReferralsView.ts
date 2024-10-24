
import { _decorator, Component, Node, Label, Prefab } from 'cc';
import { HttpManager } from '../../../Main/script/Controller/network/HttpManager';
import { SlotCommon } from '../../../Main/script/Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../../Main/script/Controller/UIManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = InviteFriendsReferralsView
 * DateTime = Mon Jan 16 2023 03:05:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = InviteFriendsReferralsView.ts
 * FileBasenameNoExtension = InviteFriendsReferralsView
 * URL = db://assets/Main/script/View/SubView/InviteFriendsReferralsView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('InviteFriendsReferralsView')
export class InviteFriendsReferralsView extends Component {
	@property(Label)
	private m_lblTotal: Label = null;

	@property(Label)
	private m_lblDeposited: Label = null;

	@property(Label)
	private m_lblInvitedBonus: Label = null;

	@property(Prefab)
	private m_listItemFab: Prefab = null;

	@property(Node)
	private m_listContent: Node = null;

	onEnable() {
		this.m_lblTotal.string = SlotCommon.HallConfig.USER_INFO_DATA.coins.toFixed(2);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		HttpManager.getFriendInvitedRecord(this.updateUI.bind(this));
	}

	private updateUI(isSuccess: boolean, data: any, msg: string) {
		UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// { "list": [], "totalInvitedBonus": 0, "totalDepositedBonus": 0 }
		this.m_listContent.destroyAllChildren();
		if (!isSuccess) {
			this.m_lblInvitedBonus.string = "0.00";
			this.m_lblDeposited.string = "0.00";
			return;
		}
		this.m_lblInvitedBonus.string = Number(data['totalInvitedBonus']).toFixed(2);
		this.m_lblInvitedBonus.string = Number(data['totalDepositedBonus']).toFixed(2);
	}
}
