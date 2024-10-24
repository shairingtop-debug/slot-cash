
import { _decorator, Component, Node, WebView, sys } from 'cc';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import ConsoleLog from '../../Utils/ConsoleLog';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = PrivacyAlertView
 * DateTime = Sat Apr 02 2022 15:16:14 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PrivacyAlertView.ts
 * FileBasenameNoExtension = PrivacyAlertView
 * URL = db://assets/Main/script/View/SubView/PrivacyAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('PrivacyAlertView')
export class PrivacyAlertView extends AlertView {
	private m_cb: ()=>void = null;

	showView(args: any, cb: () => void) {
		this.m_cb = cb;
	}

	private onClickTerms(){
		sys.openURL("https://spins.vip/#/TermsOfService");
	}

	private onClickPrivacy(){
		sys.openURL("https://spins.vip/#/PrivacyPolicy");
	}

	private onClickOK(){
		this.m_cb && this.m_cb();
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PRIVACY_VIEW);
	}
}
