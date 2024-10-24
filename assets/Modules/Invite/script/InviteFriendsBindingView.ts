
import { _decorator, Component, Node, Label, EditBox, log, UI } from 'cc';
import { LocalConfigManager } from '../../../Main/script/Controller/LocalConfigManager';
import { HttpManager } from '../../../Main/script/Controller/network/HttpManager';
import { NotificationCenter } from '../../../Main/script/Controller/NotificationCenter';
import { PlatformManager } from '../../../Main/script/Controller/platform/PlatformManager';
import { SlotCommon } from '../../../Main/script/Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../../Main/script/Controller/UIManager';
import { GAME_DEFINE } from '../../../Main/script/Utils/GameDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = InviteFriendsBindingView
 * DateTime = Fri Dec 23 2022 10:54:33 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = InviteFriendsBindingView.ts
 * FileBasenameNoExtension = InviteFriendsBindingView
 * URL = db://assets/Main/script/View/SubView/InviteFriendsBindingView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('InviteFriendsBindingView')
export class InviteFriendsBindingView extends Component {
	@property(Label)
	private m_lblUrl: Label = null;

	@property(Label)
	private m_lblCode: Label = null;

	@property(EditBox)
	private m_codeEditbox: EditBox = null;

	@property(Label)
	private m_lblBindCode: Label = null;

	@property(Node)
	private m_btnBind: Node = null;

	onLoad(){
		const playerId: string = LocalConfigManager.getInstance().getPlayerId();
		const url: string = GAME_DEFINE.APP_DOWNLOAD_URL+"?invitor="+playerId;
		this.m_lblUrl.string = url;
		this.m_lblCode.string = playerId;

		const invitorId = LocalConfigManager.getInstance().invitorId;
		if(invitorId && invitorId.length>0){
			this.m_lblBindCode.string = invitorId;
			this.m_btnBind.active = false;
			this.m_codeEditbox.node.active = false;
			this.m_lblBindCode.node.active = true;
		}
	}

    private onClickCopyUrl(){
		PlatformManager.getInstance().copyText(this.m_lblUrl.string);
	}

	private onClickCopyCode(){
		PlatformManager.getInstance().copyText(this.m_lblCode.string);
	}

	private onClickBind(){
		const code: string = this.m_codeEditbox.string;
		if(code.length == 0){
			log("请输入正确 id");
			return;
		}
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		HttpManager.bindInvitorCode(code, (status: boolean, msg?: string)=>{
			if(status){
				this.m_lblBindCode.string = code;
				this.m_btnBind.active = false;
				this.m_codeEditbox.node.active = false;
				this.m_lblBindCode.node.active = true;
			} else{

			}
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			UIManager.getInstance().showToast(msg);
		});
	}

	private onClickMore(){
		NotificationCenter.getInstance().emitEvent("invite_friend_change_tab", 1);
	}

	private onClickFb(){
		PlatformManager.getInstance().share2Fb(GAME_DEFINE.APP_DOWNLOAD_URL);
	}
}
