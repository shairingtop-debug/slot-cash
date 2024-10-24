
import { _decorator, Component, Node, Label, v3, tween, UIOpacity } from 'cc';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = MonthlyPaymentAlertView
 * DateTime = Tue Aug 30 2022 13:39:42 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = MonthlyPaymentAlertView.ts
 * FileBasenameNoExtension = MonthlyPaymentAlertView
 * URL = db://assets/Main/script/View/SubView/MonthlyPaymentAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('MonthlyPaymentAlertView')
export class MonthlyPaymentAlertView extends AlertView {
	@property(Label)
	private m_lblPrice: Label = null;

	@property(Label)
	private m_lblBtnPrice: Label = null;

	@property(Node)
	private m_dateNode: Node = null;

	showView(args: any, cb: () => void) {
		
	}

	onLoad(){
		super.onLoad();
		this.m_dateNode.scale = v3(0.8, 0, 1);

		tween(this.m_dateNode).to(0.2, { scale: v3(0.8, 0.8, 1) }).call(() => {
			const dateIcons: UIOpacity[] = this.m_dateNode.getComponentsInChildren(UIOpacity);
			for (let i = 0, count = dateIcons.length; i < count; i++) {
				const dateIcon = dateIcons[i];
				dateIcon.opacity = 0;
				dateIcon.node.position = v3(dateIcon.node.position.x, dateIcon.node.position.y + 40);
				tween(dateIcon).delay(i * 0.5).call(() => { dateIcon.node.active = true; }).to(0.5, { opacity: 255 }).start();
				tween(dateIcon.node).delay(i * 0.5).to(0.5, { position: v3(dateIcon.node.position.x, dateIcon.node.position.y - 40) }).start();
			}
		}).start();
	}

	private onClickBuy(){
		PlatformManager.getInstance().buy("2", "2", (status: boolean, msg?: string) => {
			if (!status){
				UIManager.getInstance().showToast(msg);
				return;
			}
			this.onClickClose();
		});
	}

	private onClickClose() {
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.MONTHLY_PAYMENT_VIEW);
	}
    
}