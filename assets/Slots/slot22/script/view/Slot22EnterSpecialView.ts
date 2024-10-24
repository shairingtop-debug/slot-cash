
import { _decorator, Component, Node, Animation, tween, v3, Vec3, Tween, UIOpacity } from 'cc';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot22EnterSpecialView
 * DateTime = Tue Oct 18 2022 18:30:26 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot22EnterSpecialView.ts
 * FileBasenameNoExtension = Slot22EnterSpecialView
 * URL = db://assets/Slots/slot22/script/view/Slot22EnterSpecialView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot22EnterSpecialView')
export class Slot22EnterSpecialView extends Component {
    @property(Animation)
	private m_showAni: Animation = null;

	@property(Animation)
	private m_closeAni: Animation = null;

	onLoad(){
		this.m_showAni.once(Animation.EventType.FINISHED, ()=>{
			tween(this.m_showAni.node).repeatForever(tween().to(0.8, {scale: v3(1.1, 1.1, 1)}).to(0.8, {scale: Vec3.ONE})).start();
		}, this);
	}

	private onClickStart(){
		Tween.stopAllByTarget(this.m_showAni.node);
		tween(this.m_showAni.node).to(0.1, {scale: v3(1.2, 1.2, 1.2)}).to(0.2, {scale: Vec3.ZERO}).call(()=>{
			this.m_closeAni.node.active = true;
			this.m_closeAni.once(Animation.EventType.FINISHED, () => {
				NotificationCenter.getInstance().emitEvent("start_special");
				this.node.destroy();
			}, this);
			this.m_closeAni.play("special_start_close");
		}).start();
		tween(this.m_showAni.node.getComponent(UIOpacity)).delay(0.1).to(0.2, {opacity: 0}).start();
	}
}
