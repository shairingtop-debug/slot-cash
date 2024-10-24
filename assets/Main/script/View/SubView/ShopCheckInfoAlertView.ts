
import { _decorator, Component, Node, Label } from 'cc';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ShopCheckInfoAlertView
 * DateTime = Mon Mar 21 2022 10:47:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ShopCheckInfoAlertView.ts
 * FileBasenameNoExtension = ShopCheckInfoAlertView
 * URL = db://assets/Main/script/View/SubView/ShopCheckInfoAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('ShopCheckInfoAlertView')
export class ShopCheckInfoAlertView extends AlertView {
	@property(Label)
	private m_lblCoins: Label = null;

	showView(args: any, cb: () => void) {
		if(!args){
			args = 0;
		}
		this.m_lblCoins.string = CustomTools.bigNumber2Str(args);
	}

	onLoad(){
		super.onLoad();
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SHOP_CHECK_INFO_VIEW);
	}
}
