
import { _decorator, Component, Node, Animation, Label, AudioClip, AudioSource } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11SpecialOverView
 * DateTime = Mon Feb 28 2022 11:58:44 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11SpecialOverView.ts
 * FileBasenameNoExtension = Slot11SpecialOverView
 * URL = db://assets/Slots/slot11/script/view/Slot11SpecialOverView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot11SpecialOverView')
export class Slot11SpecialOverView extends Component {
    @property(Animation)
	private m_outAni: Animation = null;

	@property(Animation)
	private m_wonAni: Animation = null;

	@property(Label)
	private m_lblWon: Label = null;

	@property(AudioSource)
	private m_audioSource: AudioSource = null;

	@property(AudioClip)
	private m_audioClips: AudioClip[] = [];

	@property(Node)
	private m_gameFire: Node = null;
	
	private m_multiple: number = 0;
	private m_bonus: number = 0;
	private m_isOpenLottery: boolean = false;
	private m_lotteryPrice: number = 0;

	onLoad(){
		this.m_outAni.on(Animation.EventType.STOP, ()=>{
			AudioManager.getInstance().playSound(this.m_audioClips[1], this.m_audioSource);
			this.m_outAni.node.active = false;
			this.m_wonAni.node.active = true;
			this.m_wonAni.play();
			CustomTools.updateLabelNum(this.m_lblWon, 0, this.m_bonus);
		});

		this.m_wonAni.on(Animation.EventType.STOP, () => {
			this.m_gameFire.active = false;
			NotificationCenter.getInstance().emitEvent("exit_special", { multiple: this.m_multiple, win: this.m_bonus, isOpenLottery: this.m_isOpenLottery, lotteryPrice: this.m_lotteryPrice});
		});
	}

	showView(multiple: number, bonus: number, isOpenLottery: boolean, lotteryPrice: number){
		this.node.active = true;
		this.m_multiple = multiple;
		this.m_bonus = bonus;
		this.m_isOpenLottery = isOpenLottery;
		this.m_lotteryPrice = lotteryPrice;
		AudioManager.getInstance().playSound(this.m_audioClips[0], this.m_audioSource);
		this.m_outAni.node.active = true;
		this.m_outAni.play();
	}

	resetView(){
		this.node.active = false;
		this.m_outAni.node.active = false;
		this.m_lblWon.string = "0";
		this.m_wonAni.node.active = false;
	}
}
