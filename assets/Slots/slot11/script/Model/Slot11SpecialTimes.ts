import { _decorator, Component, Node, Label, Sprite, SpriteFrame, Animation, AnimationState } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11SpecialTimes
 * DateTime = Thu Feb 24 2022 15:16:01 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11SpecialTimes.ts
 * FileBasenameNoExtension = Slot11SpecialTimes
 * URL = db://assets/Slots/slot11/script/Model/Slot11SpecialTimes.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot11SpecialTimes')
export class Slot11SpecialTimes extends Component {
    @property(Label)
	private m_lblTimes: Label = null;

	@property(Sprite)
	private m_timesSp: Sprite = null;

	@property(SpriteFrame)
	private m_timesFrames: SpriteFrame[] = [];

	private m_ani: Animation = null;

	onLoad(){
		this.m_ani = this.node.getComponent(Animation);
		this.m_ani.on(Animation.EventType.STOP, (event: Animation.EventType, state: AnimationState) => {
			if (state.name == "special_times_close"){
				this.node.active = false;
			}
		}, this);
	}

	showTimes(times: number){
		this.m_lblTimes.string = String(times);
		switch(times){
			case 1:
				this.m_timesSp.spriteFrame = this.m_timesFrames[0];
				break;
			case 2:
				this.m_timesSp.spriteFrame = this.m_timesFrames[1];
				break;
			case 3:
				this.m_timesSp.spriteFrame = this.m_timesFrames[2];
				break;
			default:
				this.m_timesSp.spriteFrame = this.m_timesFrames[3];
				break;
		}
		this.node.active = true;
		this.m_ani.play("special_times_show");
	}

	closeTimes(){
		this.m_ani.play("special_times_close");
	}
}
