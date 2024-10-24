
import { _decorator, Component, Node, Label, Sprite, tween, color, v3 } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotToast
 * DateTime = Tue Apr 12 2022 18:02:56 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotToast.ts
 * FileBasenameNoExtension = SlotToast
 * URL = db://assets/Main/script/View/SubView/SlotToast.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SlotToast')
export class SlotToast extends Component {
    @property(Label)
	private m_lblMsg: Label = null;

	@property(Sprite)
	private m_bg: Sprite = null;

	showMsg(msg: string, time: number = 3){
		this.m_lblMsg.string = msg;
		tween(this.m_bg).to(0.2, { color: color(255, 255, 255, 255) }).delay(time).call(()=>{
			tween(this.m_bg.node).by(0.4, {position: v3(0, 300)}).start();
		}).to(0.2, { color: color(255, 255, 255, 0) }).call(()=>{
			this.node.destroy();
		}).start();
	}
}
