
import { _decorator, Label } from 'cc';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
import {LocalConfigManager} from "../../Controller/LocalConfigManager";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = NoticeAlertView
 * DateTime = Thu Mar 31 2022 15:25:38 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = NoticeAlertView.ts
 * FileBasenameNoExtension = NoticeAlertView
 * URL = db://assets/Main/script/View/SubView/NoticeAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('NoticeAlertView')
export class NoticeAlertView extends AlertView {
	@property(Label)
	private mTitle: Label = null;

	@property(Label)
	private mContent: Label = null;

	showView(args: any, cb: () => void) {
		HttpManager.uploadEvent("user_comeback");
	}

	onLoad(){
		super.onLoad();
	}

	onBtnClick() {
		LocalConfigManager.getInstance().setItem("ShowBackNotice", true);
		HttpManager.uploadEvent("user_back2game");
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.NOTICE_VIEW);
	}
}
