
import { _decorator, Component, Node, Label, Tween, tween, Prefab } from 'cc';
import { HttpManager } from '../../Controller/network/HttpManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
import ConsoleLog from "../../Utils/ConsoleLog";
import CustomTools from "../../Utils/CustomTools";
import {PlatformManager} from "../../Controller/platform/PlatformManager";
import {GAME_DEFINE} from "../../Utils/GameDefine";
import {LocalConfigManager} from "../../Controller/LocalConfigManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = WithdrawAlertView
 * DateTime = Tue Jan 10 2023 16:14:44 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = WithdrawAlertView.ts
 * FileBasenameNoExtension = WithdrawAlertView
 * URL = db://assets/Main/script/View/SubView/WithdrawAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('WithdrawAlertView')
export class WithdrawAlertView extends AlertView {
	@property({ type: Prefab, displayName:'' })
	private withdrawRecordAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private withdrawBankAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private phoneBindAlertView: Prefab = null;

	@property(Label)
	private m_lblTotal: Label = null;

	@property(Label)
	private m_lblWithdrawable: Label = null;

	@property(Node)
	private m_withdrawableTipNode: Node = null;

	@property(Label)
	private m_lblAmount: Label = null;

	@property(Node)
	private m_amountSelNode: Node = null;

	@property(Label)
	private m_lblReceive: Label = null;

	@property(Node)
	private m_receiveTipNode: Node = null;

	@property(Label)
	private m_lblAccount: Label = null;

	@property(Label)
	private m_lblRange: Label = null;

	private m_accountInfo: {[key: string]: any} = null;

	showView(args: any, cb: () => void) {
		// UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		HttpManager.getWithdrawInfo((isSuccess: boolean, info: any)=>{
			// UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if(!isSuccess){
				return;
			}
			this.updateUI(info);
			// Add By Zack@20230724
			if (!info || !info.rPayPayOutParam || !info.rPayPayOutParam.bankAccountAccountNumber) {
				this.scheduleOnce(() => {
					this.onClickAccount();
				}, 0.5);
			}
		});
	}

	private updateUI(info: any){
		// {
		// 	"rPayPayOutParam": {
		// 		"amount": 1.00,
		// 		"contactName": "cmc",
		// 		"accountType": "pix",
		// 		"updateTime": "2022-12-30 15:09:58",
		// 		"merchantOrderId": "58db901e4c964e0884252980880bb678",
		// 		"pixType": 4,
		// 		"createTime": "2022-12-30 15:09:58",
		// 		"merchantId": 998,
		// 		"pixNo": "+5581436987",
		// 		"playerId": 10,
		// 		"timestamp": 1672355398153
		// 	},
		// 	"withdrawalCoins": 152.00
		// }
		const coins = SlotCommon.HallConfig.USER_INFO_DATA.coins;
		this.m_lblTotal.string = coins.toFixed(2);

		//Add By Zack@20231101
		let minWithdraw = info['minWithdrawal'];
		if (minWithdraw && minWithdraw > 0) {
			this.m_lblAmount.string = `$${minWithdraw}`;
			this.m_lblReceive.string = minWithdraw;
			this.m_lblRange.string = `Withdrawal amount: ${minWithdraw}-2000`;
			let items = this.m_amountSelNode.children;
			for (const i in items) {
				let item: Node = items[i];
				let amount = item.getChildByName("lblAmount").getComponent(Label);
				if (amount.string.startsWith("$")) {
					let value = amount.string.substr(1, amount.string.length-1);
					if (parseInt(value) < minWithdraw) {
						item.active = false;
					} else {
						item.active = true;
					}
				}
			}
		}

		let withdrawalCoins = CustomTools.toDecimal(info['withdrawalCoins'] / 100, 2);
		ConsoleLog.getInstance().info(this, `userCoins ${coins} withdrawalCoins ${withdrawalCoins}`);

		if (withdrawalCoins > coins) {
			withdrawalCoins = coins;
		}
		this.m_lblWithdrawable.string = withdrawalCoins.toFixed(2);
		// this.m_lblWithdrawable.string = (Number(info['withdrawalCoins'])/100).toFixed(2);

		this.m_accountInfo = info['rPayPayOutParam'];
		if (this.m_accountInfo){
			this.m_lblAccount.string = this.m_accountInfo['bankAccountAccountNumber'];
		}
	}

	private onClickWithdrawableTip(){
		if (this.m_withdrawableTipNode.active){
			Tween.stopAllByTarget(this.m_withdrawableTipNode);
			this.m_withdrawableTipNode.active = false;
		} else {
			this.m_withdrawableTipNode.active = true;
			tween(this.m_withdrawableTipNode).delay(2).call(()=>{
				this.m_withdrawableTipNode.active = false;
			}).start();
		}

	}

	private onClickReceiveTip(){
		if (this.m_receiveTipNode.active) {
			Tween.stopAllByTarget(this.m_receiveTipNode);
			this.m_receiveTipNode.active = false;
		} else {
			this.m_receiveTipNode.active = true;
			tween(this.m_receiveTipNode).delay(2).call(() => {
				this.m_receiveTipNode.active = false;
			}).start();
		}
	}

	private onClickAmount(){
		if(this.m_amountSelNode.active){
			this.m_amountSelNode.active = false;
		} else {
			this.m_amountSelNode.active = true;
		}
	}

	private onSelectedAmount(e, index){
		let amount: number = 100;
		switch(Number(index)){
			case 1:
				amount = 100;
				break;
			case 2:
				amount = 200;
				break;
			case 3:
				amount = 300;
				break;
			case 4:
				amount = 500;
				break;
			case 5:
				amount = 1000;
				break;
			case 6:
				amount = 2000;
				break;
		}
		this.m_amountSelNode.active = false;
		this.m_lblAmount.string = "$"+amount;
		this.m_lblReceive.string = String(amount);
	}

	private onClickAccount(){
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.WITHDRAW_BANK_VIEW, this.withdrawBankAlertView, false, this.m_accountInfo, (account: string)=>{
			this.m_lblAccount.string = account;
		});
	}

	private onClickWithdraw(){
		const phone = LocalConfigManager.getInstance().getLastLoginPhone();
		if (!phone) {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_BIND_VIEW, this.phoneBindAlertView, false);
			return;
		}

		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		HttpManager.withdraw(Number(this.m_lblReceive.string), (isSuccess: boolean, msg: string)=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if (isSuccess) {
				UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.WITHDRAW_VIEW);
			}
			msg && UIManager.getInstance().showToast(msg);
		});
	}

	private onClickRecord(){
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.WITHDRAW_RECORD_VIEW, this.withdrawRecordAlertView, false);
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.WITHDRAW_VIEW);
	}
}