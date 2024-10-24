
import { _decorator, Component, Node } from 'cc';
import { PlatformManager } from '../../../Main/script/Controller/platform/PlatformManager';
import { GAME_DEFINE } from '../../../Main/script/Utils/GameDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = InviteFriendsRuleView
 * DateTime = Fri Dec 23 2022 13:56:21 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = InviteFriendsRuleView.ts
 * FileBasenameNoExtension = InviteFriendsRuleView
 * URL = db://assets/Main/script/View/SubView/InviteFriendsRuleView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('InviteFriendsRuleView')
export class InviteFriendsRuleView extends Component {
	private onClickCopy(){
		PlatformManager.getInstance().copyText(GAME_DEFINE.APP_DOWNLOAD_URL);
	}

	private onClickOthers(){
		PlatformManager.getInstance().share2System(GAME_DEFINE.APP_DOWNLOAD_URL);
	}

	private onClickFb(){
		PlatformManager.getInstance().share2Fb(GAME_DEFINE.APP_DOWNLOAD_URL);
	}

	private onClickWhatsapp(){
		PlatformManager.getInstance().share2WhatsApp(GAME_DEFINE.APP_DOWNLOAD_URL);
	}
}
