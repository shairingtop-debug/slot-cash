
import { _decorator, Component, Node, director, game } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = NetworkAlertView
 * DateTime = Tue Jan 25 2022 13:36:19 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = NetworkAlertView.ts
 * FileBasenameNoExtension = NetworkAlertView
 * URL = db://assets/Main/script/View/SubView/NetworkAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('NetworkAlertView')
export class NetworkAlertView extends AlertView {
	@property(Node)
	private m_btnClose: Node = null;

	private m_cb: ()=>void = null;

	showView(args: any, cb: () => void) {
		this.m_cb = cb;
	}

	onLoad(){
		super.onLoad();
		const sceneName = director.getScene().name;
		this.m_btnClose.active = sceneName != "LoginScene";
	}

	private onClickReconnect(){
		if (this.m_cb){
			UIManager.getInstance().closeAllView();
			this.m_cb();
			return;
		}
		const hallIsConnected = WSManager.getInstance().getHallIsConnected();
		const sceneName = director.getScene().name;
		if (sceneName == "LoginScene") {
			if (!hallIsConnected) {
				UIManager.getInstance().closeAllView();
				WSManager.getInstance().initHall();
			}
		} else {
			if (hallIsConnected) {
				const slotIsConnected = WSManager.getInstance().getSlotIsConnected();
				if (!slotIsConnected) {
					UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW);
					UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
					WSManager.getInstance().reconnectSlot();
				}
			} else {
				UIManager.getInstance().closeAllView();
				WSManager.getInstance().initHall();
			}
		}
	}

	private onClickClose(){
		const hallIsConnected = WSManager.getInstance().getHallIsConnected();
		if (hallIsConnected) {
			const slotIsConnected = WSManager.getInstance().getSlotIsConnected();
			if (!slotIsConnected) {
				UIManager.getInstance().closeAllView();
			}
		} else {
			UIManager.getInstance().closeAllView();
			director.loadScene("LoginScene");
		}
	}
}
