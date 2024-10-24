import { _decorator, Component, Node, Animation, tween, v3, Vec3, Tween, Label, UIOpacity, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot22ExitSpecialView
 * DateTime = Tue Oct 18 2022 18:30:26 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot22ExitSpecialView.ts
 * FileBasenameNoExtension = Slot22ExitSpecialView
 * URL = db://assets/Slots/slot22/script/view/Slot22ExitSpecialView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot22ExitSpecialView')
export class Slot22ExitSpecialView extends Component {
    @property(Animation)
	private m_showAni: Animation = null;

	@property(Node)
	private m_rewardNode: Node = null;

	@property(Label)
	private m_lblReward: Label = null;

	@property(Label)
	private m_lblTimes: Label = null;

	@property(AudioClip)
	private m_resultClip: AudioClip = null;

	onLoad(){
		AudioManager.getInstance().playSound(this.m_resultClip);
		this.m_showAni.once(Animation.EventType.FINISHED, ()=>{
			tween(this.m_rewardNode).repeatForever(tween().to(0.8, { scale: v3(0.55, 0.55, 1) }).to(0.8, { scale: v3(0.5, 0.5, 1)})).start();
		}, this);
	}

	initView(reward: number, times: number){
		this.m_lblTimes.string = String(times);
		CustomTools.updateLabelNum(this.m_lblReward, 0, reward, 10, false, "$");
	}

	private onClickCollect(){
		Tween.stopAllByTarget(this.m_showAni.node);
		tween(this.m_showAni.node).by(0.2, {scale: v3(0.1, 0.1, 1)}).to(0.3, {scale: Vec3.ZERO}).call(()=>{
			NotificationCenter.getInstance().emitEvent("exit_special");
			this.node.destroy();
			SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
		}).start();
		tween(this.m_showAni.getComponent(UIOpacity)).delay(0.2).to(0.3, {opacity: 0}).start();
	}
}
