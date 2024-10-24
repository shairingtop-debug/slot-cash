
import { _decorator, Component, Node, UI } from 'cc';
import { UIManager, VIEW_TYPE } from '../../Controller/UIManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ComingSoonViewe
 * DateTime = Thu Mar 31 2022 14:58:29 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ComingSoonViewe.ts
 * FileBasenameNoExtension = ComingSoonViewe
 * URL = db://assets/Main/script/View/SubView/ComingSoonViewe.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('ComingSoonViewe')
export class ComingSoonViewe extends Component {
    onLoad(){
		this.node.on(Node.EventType.TOUCH_END, () => {
			const name = this.node.parent.name;
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, name);
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, name);
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, name);
		}, this);
	}
}
