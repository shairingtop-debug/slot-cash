
import { _decorator, Component, Node, Vec3, tween, easing } from 'cc';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AlertView
 * DateTime = Thu Dec 02 2021 10:44:32 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AlertView.ts
 * FileBasenameNoExtension = AlertView
 * URL = db://assets/Main/script/View/SubView/AlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
@ccclass('AlertView')
export abstract class AlertView extends Component {
    onLoad(){
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_ALERT_VIEW, true);
    }
    abstract showView(args: any, cb:()=>void);

	onEnable(){
		const view: Node = this.node.getChildByName("view");
		if (view) {
			view.scale = new Vec3(0.4, 0.4, 1);
			tween(view).to(0.2, { scale: new Vec3(1, 1, 1) }, { easing: "backOut" }).start();
		}
	}

	onDestroy() {
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_ALERT_VIEW, false);
	};
}
