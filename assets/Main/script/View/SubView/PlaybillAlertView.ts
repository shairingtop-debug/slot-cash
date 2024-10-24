
import { _decorator, Component, Node, Prefab } from 'cc';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = PlaybillAlertView
 * DateTime = Tue Apr 12 2022 13:52:16 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PlaybillAlertView.ts
 * FileBasenameNoExtension = PlaybillAlertView
 * URL = db://assets/Main/script/View/SubView/PlaybillAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('PlaybillAlertView')
export class PlaybillAlertView extends AlertView {
	@property({ type: Prefab, displayName:'' })
	private shopView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private vipInfoAlertView: Prefab = null;

	@property(Node)
	private m_newsNodes: Node[] = [];

	private m_cb: ()=>void = null;

	showView(args: any, cb: () => void) {
		this.m_newsNodes[args].active = true;

		this.m_cb = cb;
	}

	onLoad(){
		super.onLoad();
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYBILL_VIEW);
	}

	private goVip(){
		this.onClickClose();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.VIP_INFO_VIEW, this.vipInfoAlertView);
	}

	private goDiamondPass(){
		this.onClickClose();
		UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.TASK_VIEW, false, 3);
	}

	private goShop(){
		this.onClickClose();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.shopView);
	}

	private goHome(){
		this.onClickClose();
	}

	onDestroy(){
		this.m_cb && this.m_cb();
	}
}
