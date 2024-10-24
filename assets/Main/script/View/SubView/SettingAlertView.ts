
import { _decorator, Component, Node, Toggle, Label, director, sys } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import { LocalConfigManager } from '../../Controller/LocalConfigManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SettingAlertView
 * DateTime = Mon Dec 06 2021 11:01:50 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SettingAlertView.ts
 * FileBasenameNoExtension = SettingAlertView
 * URL = db://assets/Main/script/View/SubView/SettingAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('SettingAlertView')
export class SettingAlertView extends AlertView {
	@property(Toggle)
	private m_btnMusicSwitch: Toggle = null;

	@property(Toggle)
	private m_btnSoundSwitch: Toggle = null;

	@property(Node)
	private m_btnFacebook: Node = null;

	@property(Node)
	private m_btnLogout: Node = null;

	@property(Label)
	private m_lblResVer: Label = null;

	@property(Label)
	private m_lblId: Label = null;

	@property(Label)
	private m_lblVersion: Label = null;

	@property(Node)
	private m_urlNode: Node = null;

	showView() {
		this.m_lblResVer.string = "Res: v"+SlotCommon.HallConfig.GAME_RES_VERSION;
		const playerInfo = LocalConfigManager.getInstance().getPlayerInfo();
		this.m_lblId.string = "Player ID:" + playerInfo.playerId;
		this.m_lblVersion.string = "Version: v"+PlatformManager.getInstance().getAppVersion();
		if(playerInfo.facebookId && playerInfo.facebookId.length>0){
			this.m_btnLogout.active = true;
			this.m_btnFacebook.active = false;
		} else {
			this.m_btnLogout.active = true;
			this.m_btnFacebook.active = false;
		}
	}

	private onClickClose() {
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SETTING_VIEW);
	}

	onLoad(){
		super.onLoad();
		this.m_btnMusicSwitch.isChecked = AudioManager.getInstance().getSetting(true);
		this.m_btnSoundSwitch.isChecked = AudioManager.getInstance().getSetting(false);
		// Modify By Zack@20230524
		this.m_urlNode.active = false;//!SlotCommon.HallConfig.IS_B;
	}

	private onClickMusic(){
		AudioManager.getInstance().updateSetting(true);
		this.m_btnMusicSwitch.isChecked = AudioManager.getInstance().getSetting(true);
	}

	private onClickSound() {
		AudioManager.getInstance().updateSetting(false);
		this.m_btnSoundSwitch.isChecked = AudioManager.getInstance().getSetting(false);
	}

	private onClickFb(){
		// UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// PlatformManager.getInstance().bindFacebook((isSuccess: boolean, msg?: string) => {
		// 	UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// 	if (isSuccess) {
		// 		this.m_btnLogout.active = true;
		// 		this.m_btnFacebook.active = false;
		// 	}
		// });
	}

	private onClickLogout(){
		PlatformManager.getInstance().logout();
		UIManager.getInstance().closeAllView();
		NotificationCenter.getInstance().offAllEvent();
		director.loadScene("LoginScene");
	}

	private onClickHome(){
		sys.openURL("https://spins.vip");
	}

	private onClickTerms() {
		sys.openURL("https://spins.vip/#/TermsOfService");
	}

	private onClickPrivacy() {
		sys.openURL("https://spins.vip/#/PrivacyPolicy");
	}
}
