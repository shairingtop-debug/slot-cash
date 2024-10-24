
import { _decorator, Component, Node, Prefab } from 'cc';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BuyRetryAlertView
 * DateTime = Fri Apr 15 2022 19:43:46 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BuyRetryAlertView.ts
 * FileBasenameNoExtension = BuyRetryAlertView
 * URL = db://assets/Main/script/View/SubView/BuyRetryAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BuyRetryAlertView')
export class BuyRetryAlertView extends AlertView {
	@property({ type: Prefab, displayName:'' })
	private feedbackAlertView: Prefab = null;

	@property(Node)
	private m_btnRetry: Node = null;

	@property(Node)
	private m_btnContact: Node = null;

	private m_cb: ()=>void = null;

	showView(args: any, cb: () => void) {
		if(args == "retry"){
			this.m_btnRetry.active = true;
		} else {
			this.m_btnContact.active = true;
		}
		this.m_cb = cb;
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.BUY_RETRY_VIEW);
	}

	private onClickRetry(){
		this.onClickClose();
		this.m_cb && this.m_cb();
	}

	private onClickContact(){
		this.onClickClose();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FEEDBACK_VIEW, this.feedbackAlertView);
	}
    
}
