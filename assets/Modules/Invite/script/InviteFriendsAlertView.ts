
import { _decorator, Component, Node, Toggle } from 'cc';
import { NotificationCenter } from '../../../Main/script/Controller/NotificationCenter';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../../Main/script/Controller/UIManager';
import { AlertView } from '../../../Main/script/View/SubView/AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = InviteFriendsAlertView
 * DateTime = Thu Apr 07 2022 14:51:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = InviteFriendsAlertView.ts
 * FileBasenameNoExtension = InviteFriendsAlertView
 * URL = db://assets/Main/script/View/SubView/InviteFriendsAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('InviteFriendsAlertView')
export class InviteFriendsAlertView extends AlertView {
	@property(Toggle)
	private m_tabArr: Toggle[] = [];

	showView(args: any, cb: () => void) {
		
	}

	onLoad(){
		NotificationCenter.getInstance().onEvent("invite_friend_change_tab", (tabIndex: number)=>{
			this.m_tabArr[tabIndex] && (this.m_tabArr[tabIndex].isChecked = true);
		}, this);
	}

	private onClickClose() {
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.INVITE_FRIENDS_VIEW);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("invite_friend_change_tab", this);
	}
}
