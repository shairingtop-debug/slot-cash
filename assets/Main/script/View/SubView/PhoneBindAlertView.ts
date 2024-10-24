
import { _decorator, Component, Node, EditBox, log } from 'cc';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { SendSmsButton } from '../../Model/SendSmsButton';
import { AlertView } from './AlertView';
import {HttpManager} from "../../Controller/network/HttpManager";
import {GAME_DEFINE} from "../../Utils/GameDefine";
import {LocalConfigManager} from "../../Controller/LocalConfigManager";
import {NotificationCenter} from "../../Controller/NotificationCenter";
import {SlotCommon} from "../../Controller/SlotCommon";
const { ccclass, property } = _decorator;

@ccclass('PhoneBindAlertView')
export class PhoneBindAlertView extends AlertView {
	@property(EditBox)
	private m_phoneEdit: EditBox = null;

	@property(EditBox)
	private m_pwdEdit: EditBox = null;

	@property(EditBox)
	private m_codeEdit: EditBox = null;

	@property(SendSmsButton)
	private m_btnSendSms: SendSmsButton = null;

	showView(args: any, cb: () => void) {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PHONE_ENTER);
	}

	private onClickClose() {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PHONE_CLOSE);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_BIND_VIEW);
	}

	private onClickConfirm() {
		const phone = this.m_phoneEdit.string;
		if (phone.length != 10) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PHONE_ERROR + phone);
			UIManager.getInstance().showToast("Please enter valid phone number");
			return;
		}

		const pwd = this.m_pwdEdit.string;
		if (pwd.length < 6 || pwd.length > 16) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PWD_ERROR + pwd);
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}
		if (pwd.indexOf(" ") >= 0) {
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PWD_ERROR + pwd);
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}

		const code = this.m_codeEdit.string;
		if(code.length == 0){
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_OTP_ERROR + code);
			UIManager.getInstance().showToast("Please enter valid OTP");
			return;
		}

		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PHONE_CONFIRM);
		HttpManager.phoneBind(phone, pwd, code, playerId, (status: boolean, msg?: string) => {
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if (!status) {
				PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PHONE_FAILED + msg);
				UIManager.getInstance().showToast(msg);
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.BIND_PHONE_SUCCESS);
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_BIND_VIEW);
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PHONE_BIND);
		});
	}
	
	private onClickSendSms(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.OTP_CLICK);
		const phone = this.m_phoneEdit.string;
		this.m_btnSendSms.sendCode(phone);
	}
}
