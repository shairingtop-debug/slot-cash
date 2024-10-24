
import { _decorator, Component, Node, director } from 'cc';
import { LocalConfigManager } from '../../Controller/LocalConfigManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { UIManager } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = RemoteLoginAlertView
 * DateTime = Thu Jan 12 2023 16:47:13 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = RemoteLoginAlertView.ts
 * FileBasenameNoExtension = RemoteLoginAlertView
 * URL = db://assets/Main/script/View/SubView/RemoteLoginAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('RemoteLoginAlertView')
export class RemoteLoginAlertView extends AlertView {
	showView(args: any, cb: () => void) {
		
	}

	private onClickOk(){
		LocalConfigManager.getInstance().clear();
		PlatformManager.getInstance().logout();
		UIManager.getInstance().closeAllView();
		NotificationCenter.getInstance().offAllEvent();
		director.loadScene("LoginScene");
	}
}