
import { _decorator, Component, Node } from 'cc';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotJackpotInfoAlertView
 * DateTime = Tue Sep 06 2022 15:28:10 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotJackpotInfoAlertView.ts
 * FileBasenameNoExtension = AdSlotJackpotInfoAlertView
 * URL = db://assets/Main/script/View/SubView/AdSlotJackpotInfoAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('AdSlotJackpotInfoAlertView')
export class AdSlotJackpotInfoAlertView extends AlertView {
	showView(args: any, cb: () => void) {

	}
    
	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.AD_SLOT_JACKPOT_INFO_VIEW);
	}
}
