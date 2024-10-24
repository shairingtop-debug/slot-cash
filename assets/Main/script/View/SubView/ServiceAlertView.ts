
import { _decorator, Component, Node, Prefab } from 'cc';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
import {GAME_DEFINE} from "../../Utils/GameDefine";
import {SlotCommon} from "../../Controller/SlotCommon";
import {LocalConfigManager} from "../../Controller/LocalConfigManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ServiceAlertView
 * DateTime = Tue Dec 27 2022 16:49:44 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ServiceAlertView.ts
 * FileBasenameNoExtension = ServiceAlertView
 * URL = db://assets/Main/script/View/SubView/ServiceAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('ServiceAlertView')
export class ServiceAlertView extends AlertView {
	@property({ type: Prefab, displayName:'' })
	private feedbackAlertView: Prefab = null;

	showView(args: any, cb: () => void) {
		
	}

	private formatContent() {
		const playerInfo = LocalConfigManager.getInstance().getPlayerInfo();
		let content = "UID: " + playerInfo.playerId + "\n";
		content += "APK: v" + PlatformManager.getInstance().getAppVersion() + "\n";
		content += "RES: v" + SlotCommon.HallConfig.GAME_RES_VERSION + "\n";
		return content;
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SERVICE_VIEW);
	}

	private onClickWhatsApp(){
		PlatformManager.getInstance().openService(1);
	}

	private onClickTelegram(){
		PlatformManager.getInstance().openService(2);
	}

	private onCopyWhatsApp(){
		PlatformManager.getInstance().copyText(GAME_DEFINE.SERVICE_WHATSAPP);
	}

	private onCopyEmail(){
		PlatformManager.getInstance().copyText(GAME_DEFINE.SERVICE_EMAIL);
	}

	private onClickWhatsAppContact(){
		PlatformManager.getInstance().contactWhatsApp(GAME_DEFINE.SERVICE_WHATSAPP, this.formatContent());
	}

	private onClickEmailSend(){
		PlatformManager.getInstance().sendEmail(GAME_DEFINE.SERVICE_EMAIL, this.formatContent());
	}

	private onClickFeedback(){
		this.onClickClose();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FEEDBACK_VIEW, this.feedbackAlertView);
	}
}
