
import { _decorator, Component, Node, EditBox, log } from 'cc';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { SendSmsButton } from '../../Model/SendSmsButton';
import { AlertView } from './AlertView';
import {HttpManager} from "../../Controller/network/HttpManager";
import {LocalConfigManager} from "../../Controller/LocalConfigManager";
import {GAME_DEFINE} from "../../Utils/GameDefine";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = PhoneChangePwdAlertView
 * DateTime = Wed Dec 21 2022 16:26:08 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PhoneChangePwdAlertView.ts
 * FileBasenameNoExtension = PhoneChangePwdAlertView
 * URL = db://assets/Main/script/View/SubView/PhoneChangePwdAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('PhoneChangePwdAlertView')
export class PhoneChangePwdAlertView extends AlertView {
	@property(EditBox)
	private m_phoneEdit: EditBox = null;

	@property(EditBox)
	private m_pwdEdit1: EditBox = null;

	@property(EditBox)
	private m_pwdEdit2: EditBox = null;

	@property(EditBox)
	private m_codeEdit: EditBox = null;

	@property(SendSmsButton)
	private m_btnSendSms: SendSmsButton = null;

	showView(args: any, cb: () => void) {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PHONE_ENTER);
		let lastPhone = LocalConfigManager.getInstance().getLastLoginPhone();
		if (lastPhone) {
			if (lastPhone.length == 12) {
				this.m_phoneEdit.string = lastPhone.substr(2, 10);
			}
		}
	}

	private onClickClose() {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PHONE_CLOSE);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_CHANGE_PWD_VIEW);
	}

	private onClickConfirm() {
		const phone = this.m_phoneEdit.string;
		if (phone.length != 10) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PHONE_ERROR + phone);
			UIManager.getInstance().showToast("Please enter valid phone number");
			return;
		}

		const pwd1 = this.m_pwdEdit1.string;
		if (pwd1.length < 6 || pwd1.length > 16) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PWD_ERROR + pwd1);
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}
		if (pwd1.indexOf(" ") >= 0) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PWD_ERROR + pwd1);
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}

		// const pwd2 = this.m_pwdEdit2.string;
		// if (pwd2 != pwd1) {
		// 	UIManager.getInstance().showToast("Inconsistent passwords.");
		// 	return;
		// }
	
		const code = this.m_codeEdit.string;
		if(code.length == 0){
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_OTP_ERROR + code);
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}

		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		const deviceId = PlatformManager.getInstance().getDeviceId();
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PHONE_CONFIRM);
		HttpManager.phoneChangePwd(phone, pwd1, code, deviceId, (status: boolean, msg?: string) => {
			if (!status) {
				PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PHONE_FAILED + msg);
				UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
				UIManager.getInstance().showToast(msg);
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_PHONE_SUCCESS);
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_CHANGE_PWD_VIEW);
		});
	}

	private onClickSendSms() {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.OTP_CLICK);
		const phone = this.m_phoneEdit.string;
		this.m_btnSendSms.sendCode(phone);
	}
}
