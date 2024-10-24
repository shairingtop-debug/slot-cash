
import { times } from 'async';
import { _decorator, Component, Node, Vec3, tween, v3, UIOpacity, Tween, Label, ParticleSystem, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot13SpecialExitView
 * DateTime = Thu Jun 30 2022 13:45:33 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot13SpecialExitView.ts
 * FileBasenameNoExtension = Slot13SpecialExitView
 * URL = db://assets/Slots/slot13/script/view/Slot13SpecialExitView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot13SpecialExitView')
export class Slot13SpecialExitView extends Component {
    @property(Node)
	private m_view: Node = null;

	@property(Label)
	private m_lblReward: Label = null;

	@property(Label)
	private m_lblTimes: Label = null;

	@property(ParticleSystem)
	private m_coinParticle: ParticleSystem = null;

	@property(AudioClip)
	private m_exitClip: AudioClip = null;

	onLoad(){
		this.m_view.scale = Vec3.ZERO;
		tween(this.m_view).to(0.5, { scale: Vec3.ONE }, { easing: "backOut" }).call(()=>{
			this.m_coinParticle.play();
		}).delay(0.2).call(()=>{
			tween(this.m_view).repeatForever(tween().to(0.6, { scale: v3(1.04, 1.04, 1) }).to(0.6, { scale: Vec3.ONE }).union()).start();
		}).start();

		AudioManager.getInstance().playSound(this.m_exitClip);
	}

	initView(reward: number, times: number){
		this.m_lblTimes.string = String(times);
		const isShort = String(reward).length>11?true:false;
		CustomTools.updateLabelNum(this.m_lblReward, 0, reward, 2, isShort, "$");
	}

	private onClickGreat(){
		Tween.stopAllByTarget(this.m_view);
		tween(this.m_view).to(0.5, { scale: v3(2, 2, 1)}, {easing: "backIn"}).start();
		tween(this.m_view.getComponent(UIOpacity)).to(0.5, { opacity: 0 }).call(() => {
			this.node.destroy();
			NotificationCenter.getInstance().emitEvent("exit_special");
		}).start();
	}
}
