
import { _decorator, Component, Node, Prefab, instantiate } from 'cc';
import { HttpManager } from '../../Controller/network/HttpManager';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { WithdrawRecordItem } from '../../Model/WithdrawRecordItem';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = WithdrawRecordAlertView
 * DateTime = Tue Jan 10 2023 18:30:52 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = WithdrawRecordAlertView.ts
 * FileBasenameNoExtension = WithdrawRecordAlertView
 * URL = db://assets/Main/script/View/SubView/WithdrawRecordAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('WithdrawRecordAlertView')
export class WithdrawRecordAlertView extends AlertView {
	@property(Prefab)
	private m_itemFab: Prefab = null;

	@property(Node)
	private m_listContent: Node = null;

	showView(args: any, cb: () => void) {
		HttpManager.getWithoutRecord((isSuccess: boolean, list: any)=>{
			if(!isSuccess){
				return;
			}
			this.updateList(list);
		});
	}

	private updateList(list: any){
		//  [{ "merchantPayoutId": "58db901e4c964e0884252980880bb678", "payoutId": 1000, "payoutAccountType": "Withdrawal", "status": 1, "msg": "Withdraw", "amount": 2.00, "fee": null, "tax": null, "createTime": "2023-01-10 16:47:48", "payoutTime": null, "utr": null, "updateTime": "2023-01-10 08:47:52", "playerId": 10 }]
		for(let data of list){
			// createTime  amount payoutAccountType   msg 
			const date = data['createTime'];
			const accountType = data['payoutAccountType'];
			const amount = data['amount'];
			const details = data['msg'];
			const orderState = data['status'];
			let orderId = data['merchantPayoutId'];
			if (orderId && orderId.length > 8) {
				orderId = orderId.substr(0, 4) + "****" + orderId.substr(orderId.length-4, 4);
			}
			let status = "Processing";
			if (orderState == 1) {
				status = "Success";
			} else if (orderState == 4) {
				status = "Refunded";
			}
			const item = instantiate(this.m_itemFab);
			item.getComponent(WithdrawRecordItem).initItem(date, orderId, amount, status);
			item.parent = this.m_listContent;
		}
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.WITHDRAW_RECORD_VIEW);
	}
}
