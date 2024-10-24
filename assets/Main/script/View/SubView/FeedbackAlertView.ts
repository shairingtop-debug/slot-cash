
import { _decorator, Component, Node, EditBox, Sprite, Button, sp, Label, LabelOutline, color } from 'cc';
import { HttpManager } from '../../Controller/network/HttpManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import ConsoleLog from '../../Utils/ConsoleLog';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = FeedbackAlertView
 * DateTime = Tue Apr 12 2022 16:42:34 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = FeedbackAlertView.ts
 * FileBasenameNoExtension = FeedbackAlertView
 * URL = db://assets/Main/script/View/SubView/FeedbackAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('FeedbackAlertView')
export class FeedbackAlertView extends AlertView {
	@property(Button)
	private m_btnSend: Button = null;

	@property(Label)
	private m_lblNum: Label = null;

	private m_feedbackStr: string = "";


	showView(args: any, cb: () => void) {
		
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FEEDBACK_VIEW);
	}

	private setSendBtnEnable(enable: boolean){
		if (this.m_btnSend.interactable == enable){
			return;
		}
		this.m_btnSend.interactable = enable;
		const sp: Sprite = this.m_btnSend.getComponent(Sprite);
		const label: Label = this.m_btnSend.getComponentInChildren(Label);
		const outLine: LabelOutline = this.m_btnSend.getComponentInChildren(LabelOutline);
		if (enable){
			sp.grayscale = false;
			label.color = color(255, 255, 255, 255);
			outLine.color = color(28, 71, 17, 255);
		} else {
			sp.grayscale = true;
			label.color = color(119, 119, 119, 255);
			outLine.color = color(46, 46, 46, 255);
		}
	}

	private onTextChange(text: string, editbox: EditBox){
		this.setSendBtnEnable(text.length != 0);
		this.m_feedbackStr = text;
		this.m_lblNum.string = `${text.length}/500`;
	}

	private onClickSend(){
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		HttpManager.sendFeedback(this.m_feedbackStr, (isSuccess: boolean, msg: string)=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			//toast
			if(isSuccess){
				UIManager.getInstance().showToast(msg);
				this.onClickClose();
				return;
			}
			UIManager.getInstance().showToast(msg, 2);
		});
	}
}
