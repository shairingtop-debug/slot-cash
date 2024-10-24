
import { _decorator, EditBox, Prefab } from 'cc';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { SendSmsButton } from '../../Model/SendSmsButton';
import { AlertView } from './AlertView';
import {HttpManager} from "../../Controller/network/HttpManager";
import {GAME_DEFINE} from "../../Utils/GameDefine";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = PhoneRegisterAlertView
 * DateTime = Wed Dec 21 2022 16:26:08 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PhoneRegisterAlertView.ts
 * FileBasenameNoExtension = PhoneRegisterAlertView
 * URL = db://assets/Main/script/View/SubView/PhoneRegisterAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('PhoneRegisterAlertView')
export class PhoneRegisterAlertView extends AlertView {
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

	@property(Prefab)
	private m_phoneLoginAlertView: Prefab = null;

	showView(args: any, cb: () => void) {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PHONE_ENTER);
	}

	private onClickClose() {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PHONE_CLOSE);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_REGISTER_VIEW);
	}

	private onClickConfirm() {
		const phone = this.m_phoneEdit.string;
		if (phone.length != 10) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PHONE_ERROR + phone);
			UIManager.getInstance().showToast("Please enter valid phone number");
			return;
		}

		const pwd1 = this.m_pwdEdit1.string;
		if (pwd1.length < 6 || pwd1.length > 16) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PWD_ERROR + pwd1);
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}
		if (pwd1.indexOf(" ") >= 0) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PWD_ERROR + pwd1);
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
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_OTP_ERROR + code);
			UIManager.getInstance().showToast("Please enter valid OTP");
			return;
		}

		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		const deviceId = PlatformManager.getInstance().getDeviceId();
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PHONE_CONFIRM);
		HttpManager.phoneRegister(phone, pwd1, code, deviceId, (status: boolean, msg?: string) => {
			if (!status) {
				PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PHONE_FAILED + msg);
				UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
				msg && UIManager.getInstance().showToast(msg);
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_PHONE_SUCCESS);
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_REGISTER_VIEW);
		});
	}
	
	private onClickSendSms(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.OTP_CLICK);
		const phone = this.m_phoneEdit.string;
		this.m_btnSendSms.sendCode(phone);
	}

	private onClickLogin(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_CLICK);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_REGISTER_VIEW);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_LOGIN_VIEW, this.m_phoneLoginAlertView);
	}
}
