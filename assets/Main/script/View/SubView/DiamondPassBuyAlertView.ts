
import { _decorator, Component, Node, Label } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = DiamondPassBuyAlertView
 * DateTime = Mon Jan 17 2022 21:16:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = DiamondPassBuyAlertView.ts
 * FileBasenameNoExtension = DiamondPassBuyAlertView
 * URL = db://assets/Main/script/View/SubView/DiamondPassBuyAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('DiamondPassBuyAlertView')
export class DiamondPassBuyAlertView extends AlertView {
	@property(Label)
	private m_lblBase: Label = null;

	@property(Label)
	private m_lblHigh: Label = null;

	showView(args: any, cb: () => void) {
		const config = SlotCommon.HallConfig.DIAMOND_PASS_CONFIG
		this.m_lblBase.string = "$" + config.basePrice;
		this.m_lblHigh.string = "$" + config.highPrice;

		if (config.isBuyBase){
			this.m_lblBase.node.parent.active = false;
		}
	}
	
	private onClickBase(){
		const config = SlotCommon.HallConfig.DIAMOND_PASS_CONFIG;
		PlatformManager.getInstance().buy(config.baseProductId, config.baseProductId, (status: boolean, msg?: string) => {
			if (status){
				this.onClickClose();
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS);
			} else {
				UIManager.getInstance().showToast(msg);
			}
		});
	}

	private onClickHigh(){
		const config = SlotCommon.HallConfig.DIAMOND_PASS_CONFIG;
		PlatformManager.getInstance().buy(config.highProductId, config.highProductId, (status: boolean, msg?: string) => {
			if (status) {
				this.onClickClose();
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS);
			} else {
				UIManager.getInstance().showToast(msg);
			}
		});
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DIAMOND_PASS_BUY_VIEW);
	}
}
