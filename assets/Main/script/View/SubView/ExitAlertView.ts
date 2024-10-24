
import { _decorator, Component, Node } from 'cc';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ExitAlertView
 * DateTime = Wed Mar 09 2022 11:37:17 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ExitAlertView.ts
 * FileBasenameNoExtension = ExitAlertView
 * URL = db://assets/Main/script/View/SubView/ExitAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('ExitAlertView')
export class ExitAlertView extends AlertView {
	showView(args: any, cb: () => void) {

	}

	private onClickLeave() {
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.EXIT_VIEW);
		UIManager.getInstance().closeSubView();
	}

	private onClickStay() {
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.EXIT_VIEW);
	}
}
