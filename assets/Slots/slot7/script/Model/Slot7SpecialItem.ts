
import { _decorator, Component, Node, Sprite, AudioClip, Animation, AnimationClip, tween } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot7SpecialItem
 * DateTime = Thu Feb 17 2022 15:07:04 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot7SpecialItem.ts
 * FileBasenameNoExtension = Slot7SpecialItem
 * URL = db://assets/Slots/slot7/script/Model/Slot7SpecialItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot7SpecialItem')
export class Slot7SpecialItem extends Component {
    @property(Sprite)
	private m_bg: Sprite = null;

	@property(Sprite)
	private m_icon: Sprite = null;

	@property(AudioClip)
	private m_audio: AudioClip = null;

	private m_ani: Animation = null; 

	start(){
		this.m_ani = this.node.getComponent(Animation);
	}

	itemLight(time: number = 0, delay: number){
		tween(this.node).delay(time).call(() => {
			AudioManager.getInstance().playSound(this.m_audio);
			this.m_ani.play();
		}).start();

		tween(this.node).delay(delay).call(() => {
			this.m_ani.play("box_breathe");
		}).start();
	}

	itemHide(){
		// const clips = this.m_ani.clips;
		// for(let i=0, count=clips.length; i<count; i++){
		// 	const clip: AnimationClip = clips[i];
		// 	const state = this.m_ani.getState(clip.name);
		// 	if(state){
		// 		state.time = 0;
		// 		state.sample();
		// 	}
		// }
		const defaultClip: AnimationClip =this.m_ani.defaultClip;
		const state = this.m_ani.getState(defaultClip.name);
		if (state) {
			state.time = 0;
			state.sample();
		}
		this.m_ani.stop();
	}
}
