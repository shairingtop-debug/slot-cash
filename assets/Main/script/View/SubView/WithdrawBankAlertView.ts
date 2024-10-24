
import { _decorator, Component, Node, EditBox } from 'cc';
import { HttpManager } from '../../Controller/network/HttpManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
import CustomTools from "../../Utils/CustomTools";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = WithdrawBankAlertView
 * DateTime = Tue Jan 10 2023 17:59:02 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = WithdrawBankAlertView.ts
 * FileBasenameNoExtension = WithdrawBankAlertView
 * URL = db://assets/Main/script/View/SubView/WithdrawBankAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('WithdrawBankAlertView')
export class WithdrawBankAlertView extends AlertView {
	@property(EditBox)
	private m_editAccount: EditBox = null;

	@property(EditBox)
	private m_editUsername: EditBox = null;

	@property(EditBox)
	private m_editCode: EditBox = null;

	@property(EditBox)
	private m_editBankName: EditBox = null;

	@property(EditBox)
	private m_editPhone: EditBox = null;

	@property(EditBox)
	private m_editEmail: EditBox = null;

	@property(EditBox)
	private m_editPAN: EditBox = null;

	@property(EditBox)
	private m_editAddress: EditBox = null;

	private m_cb: (account: string)=>void;

	showView(args: any, cb: (account: string) => void) {
		this.m_cb = cb;
		if(args){
			args['bankAccountAccountNumber'] && (this.m_editAccount.string = args['bankAccountAccountNumber']);
			args['contactName'] && (this.m_editUsername.string = args['contactName']);
			args['bankAccountIfsc'] && (this.m_editCode.string = args['bankAccountIfsc']);
			args['bankAccountName'] && (this.m_editBankName.string = args['bankAccountName']);
			args['contactMobile'] && (this.m_editPhone.string = args['contactMobile']);
			args['contactEmail'] && (this.m_editEmail.string = args['contactEmail']);
			// args['panNo'] && (this.m_editPAN.string = args['panNo']);
			// args['contactAddress'] && (this.m_editAddress.string = args['contactAddress']);
		}
	}

	private onClickSave(){
		const account = this.m_editAccount.string ? this.m_editAccount.string.trim() : "";
		const username = this.m_editUsername.string ? this.m_editUsername.string.trim() : "";
		const code = this.m_editCode.string ? this.m_editCode.string.trim() : "";
		const bankName = this.m_editBankName.string ? this.m_editBankName.string.trim() : "";
		const phone = this.m_editPhone.string ? this.m_editPhone.string.trim() : "";
		const email = this.m_editEmail.string ? this.m_editEmail.string.trim() : "";
		// const pan = this.m_editPAN.string;
		// const address = this.m_editAddress.string;
		const pan = "";
		const address = "";

		let msg = "";
		if (!account || account == "" || !CustomTools.isAccount(account)) {
			msg = "Please enter valid Account number";
		} else if (!username || username == "") {
			msg = "Please enter User name";
		} else if (!code || code == "") {
			msg = "Please enter IFSC code";
		} else if (!bankName || bankName == "") {
			msg = "Please enter Bank name";
		} else if (!phone || phone == "" || !CustomTools.isPhone(phone)) {
			msg = "Please enter valid Phone number";
		} else if (!email || email == "" || !CustomTools.isEmail(email)) {
			msg = "Please enter valid Email";
		}

		if (msg != "") {
			UIManager.getInstance().showToast(msg);
			return;
		}

		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		HttpManager.savePayInfo(account, code, bankName, address, email, phone, username, pan, (isSuccess: boolean, msg: string)=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			msg && UIManager.getInstance().showToast(msg);
			if(isSuccess){
				this.m_cb && this.m_cb(account);
			}
		});
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.WITHDRAW_BANK_VIEW);
	}
    
}
