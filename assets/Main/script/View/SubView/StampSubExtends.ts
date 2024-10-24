
import { _decorator, Component, Node, tween, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampSubExtends
 * DateTime = Thu May 05 2022 18:50:27 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampSubExtends.ts
 * FileBasenameNoExtension = StampSubExtends
 * URL = db://assets/Main/script/View/SubView/StampSubExtends.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampSubExtends')
export class StampSubExtends extends Component {
	protected m_preView: Node = null;

	showView(preView: Node) {
		this.m_preView = preView;
		this.m_preView.active = false;
		this.node.active = true;
		this.node.scale = Vec3.ZERO;
		tween(this.node).to(0.4, { scale: Vec3.ONE }, { easing: "backOut" }).start();
	}

	hideView() {
		tween(this.node).to(0.4, { scale: Vec3.ZERO }, { easing: "backIn" }).call(() => {
			this.m_preView && (this.m_preView.active = true);
			this.node.active = false;
		}).start();
	}

	protected onClickClose(){
		this.hideView();
	}
}
