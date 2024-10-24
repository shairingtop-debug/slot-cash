
import { _decorator, Component, Node, EditBox, log, Prefab } from 'cc';
import { HttpManager } from '../../Controller/network/HttpManager';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
import {LocalConfigManager} from "../../Controller/LocalConfigManager";
import {GAME_DEFINE} from "../../Utils/GameDefine";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = PhoneLoginAlertView
 * DateTime = Wed Dec 21 2022 13:30:13 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PhoneLoginAlertView.ts
 * FileBasenameNoExtension = PhoneLoginAlertView
 * URL = db://assets/Main/script/View/SubView/PhoneLoginAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('PhoneLoginAlertView')
export class PhoneLoginAlertView extends AlertView {

	@property({ type: Prefab, displayName:'' })
	private phoneChangePwdAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private phoneRegisterAlertView: Prefab = null;
	
	@property(EditBox)
	private m_phoneEdit: EditBox = null;

	@property(EditBox)
	private m_pwdEdit: EditBox = null;

	showView(args: any, cb: () => void) {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_PHONE_ENTER);
		let lastPhone = LocalConfigManager.getInstance().getLastLoginPhone();
		if (lastPhone) {
			if (lastPhone.length == 12) {
				this.m_phoneEdit.string = lastPhone.substr(2, 10);
			}
		}
	}

	private onClickClose() {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_PHONE_CLOSE);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_LOGIN_VIEW);
	}

	private onClickFind(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIND_CLICK);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_LOGIN_VIEW);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_CHANGE_PWD_VIEW, this.phoneChangePwdAlertView);
	}

	private onClickLogin(){
		const phone = this.m_phoneEdit.string;
		if(phone.length!=10){
			UIManager.getInstance().showToast("Please enter valid phone number");
			return;
		}
		const pwd = this.m_pwdEdit.string;
		if (pwd.length<6 || pwd.length>16) {
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}
		if (pwd.indexOf(" ")>=0) {
			UIManager.getInstance().showToast("Please enter valid password");
			return;
		}
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		const deviceId = PlatformManager.getInstance().getDeviceId();
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_PHONE_CONFIRM);
		HttpManager.phoneLogin(phone, pwd, deviceId, (status: boolean, msg?: string)=>{
			if(!status){
				PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_PHONE_FAILED + msg);
				UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
				msg && UIManager.getInstance().showToast(msg);
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_PHONE_SUCCESS);
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_LOGIN_VIEW);
		});
	}

	private onClickRegister(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_CLICK);
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_LOGIN_VIEW);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_REGISTER_VIEW, this.phoneRegisterAlertView);
	}
}
