
import { _decorator, Component, Node, Sprite, color, tween, TweenSystem, Tween, director, Prefab } from 'cc';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import {GAME_DEFINE} from "../../Utils/GameDefine";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = TopOthersPanel
 * DateTime = Tue Mar 08 2022 16:07:56 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = TopOthersPanel.ts
 * FileBasenameNoExtension = TopOthersPanel
 * URL = db://assets/Main/script/View/SubNode/TopOthersPanel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('TopOthersPanel')
export class TopOthersPanel extends Component {

	@property({ type: Prefab, displayName:'' })
	private inviteFriendsAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private settingAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private feedbackAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private serviceAlertView: Prefab = null;

	@property(Sprite)
	private m_otherPanel: Sprite = null;

	@property(Node)
	private m_inviteNode: Node = null;

	@property(Node)
	private m_logoutNode: Node = null;

    onLoad(){
		this.node.on(Node.EventType.TOUCH_END, this.onClickCloseOther.bind(this), this);
		//Modify By Zack@20230610
		this.m_inviteNode.active = false;//SlotCommon.HallConfig.IS_B;
		this.m_logoutNode.active = SlotCommon.HallConfig.IS_B;
	}

	showPanel(){
		Tween.stopAllByTarget(this.m_otherPanel);
		this.node.active = true;
		tween(this.m_otherPanel).to(0.1, { color: color(255, 255, 255, 255) }).start();
		this.m_logoutNode.active = !SlotCommon.HallConfig.SLOT_IS_LOADING;
	}

	private onClickCloseOther() {
		Tween.stopAllByTarget(this.m_otherPanel);
		this.m_otherPanel.color = color(255, 255, 255, 0);
		this.node.active = false;
	}

	private onClickSetting() {
		this.onClickCloseOther();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SETTING_VIEW, this.settingAlertView);
	}

	private onClickFriends() {
		this.onClickCloseOther();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.INVITE_FRIENDS_VIEW, this.inviteFriendsAlertView);
	}

	private onClickFeedback() {
		this.onClickCloseOther();
		// Modify By Zack@20230525
		if(SlotCommon.HallConfig.IS_B){
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SERVICE_VIEW, this.serviceAlertView);
		} else {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FEEDBACK_VIEW, this.feedbackAlertView);
		}
	}

	private onClickLogout(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_LOGOUT);
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGOUT_CLICK);
		PlatformManager.getInstance().logout();
		UIManager.getInstance().closeAllView();
		NotificationCenter.getInstance().offAllEvent();
		director.loadScene("LoginScene");
	}

}
