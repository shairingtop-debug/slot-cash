
import { _decorator, Component, Node, Vec3, tween, v3, UIOpacity, Tween } from 'cc';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot13SpecialEnterView
 * DateTime = Thu Jun 30 2022 13:45:33 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot13SpecialEnterView.ts
 * FileBasenameNoExtension = Slot13SpecialEnterView
 * URL = db://assets/Slots/slot13/script/view/Slot13SpecialEnterView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot13SpecialEnterView')
export class Slot13SpecialEnterView extends Component {
    @property(Node)
	private m_view: Node = null;

	onLoad(){
		this.m_view.scale = Vec3.ZERO;
		tween(this.m_view).to(0.5, { scale: Vec3.ONE }, { easing: "backOut" }).delay(0.2).call(()=>{
			tween(this.m_view).repeatForever(tween().to(0.6, { scale: v3(1.04, 1.04, 1) }).to(0.6, { scale: Vec3.ONE }).union()).start();
		}).start();
	}

	private onClickStart(){
		Tween.stopAllByTarget(this.m_view);
		tween(this.m_view).to(0.5, { scale: v3(2, 2, 1)}, {easing: "backIn"}).start();
		tween(this.m_view.getComponent(UIOpacity)).to(0.5, { opacity: 0 }).call(() => {
			this.node.destroy();
			NotificationCenter.getInstance().emitEvent("enter_special");
		}).start();
	}
}
