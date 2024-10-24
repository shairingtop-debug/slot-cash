
import { _decorator, Component, Node, Sprite, tween, color, Animation } from 'cc';
import { close } from 'fs';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11SpecialRewardItem
 * DateTime = Mon Feb 28 2022 09:48:24 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11SpecialRewardItem.ts
 * FileBasenameNoExtension = Slot11SpecialRewardItem
 * URL = db://assets/Slots/slot11/script/Model/Slot11SpecialRewardItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot11SpecialRewardItem')
export class Slot11SpecialRewardItem extends Component {
	@property(Sprite)
	private m_light:Sprite = null;

	@property(Animation)
	private m_bombAni: Animation = null;

	onLoad(){
		this.m_bombAni.on(Animation.EventType.STOP, ()=>{
			this.m_bombAni.node.active = false;
		});
	}

	showLight(){
		tween(this.m_light).to(0.1, { color: color(255, 88, 248, 255) }).start();
		this.m_bombAni.node.active = true;
		this.m_bombAni.play();
	}

	closeLight(){
		tween(this.m_light).to(0.1, { color: color(255, 88, 248, 0) }).start();
	}
}