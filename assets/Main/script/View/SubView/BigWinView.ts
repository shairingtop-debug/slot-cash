import { _decorator, Component, Node, Label, Animation, AnimationState, v3, tween, color, Sprite, AudioSource, SpriteFrame, ParticleSystem2D, AudioClip, UIOpacity, Prefab } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { AlertView } from './AlertView';
import ConsoleLog from "../../Utils/ConsoleLog";
import {NotificationCenter} from "../../Controller/NotificationCenter";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BigWinView
 * DateTime = Thu Dec 23 2021 17:57:10 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BigWinView.ts
 * FileBasenameNoExtension = BigWinView
 * URL = db://assets/Main/script/View/SubView/BigWinView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BigWinView')
export class BigWinView extends AlertView {
	@property({ type: Prefab, displayName:'' })
	private bigwinLotteryView: Prefab = null;

	@property(Label)
	private m_lblReward: Label = null;

	@property(Node)
	private m_logoNodes: Node[] = [];

	@property(Node)
	private m_coinEffect1: Node = null;

	@property(Node)
	private m_coinEffect2: Node = null;

	@property(Node)
	private m_coinEffect3: Node = null;

	@property(AudioSource)
	private m_audioCoin: AudioSource = null;

	@property(AudioSource)
	private m_audioVoice: AudioSource = null;

	@property(AudioClip)
	private m_bgmClips: AudioClip[] = [];

	@property(AudioClip)
	private m_voiceClips: AudioClip[] = [];

	@property(AudioClip)
	private m_coinAudioClips: AudioClip[] = [];

	@property(Sprite)
	private m_numberBg: Sprite = null;

	@property(SpriteFrame)
	private m_bgFrame: SpriteFrame = null;

	@property(ParticleSystem2D)
	private m_numberEffect: ParticleSystem2D = null;

	private m_targetNum: number = 0;
	private m_cb: ()=>void = null;
	private m_audioIndex: number = 0;
	private m_isOpenLottery: boolean = false;
	private m_price: number = 0;
	private m_winIndex: number = 0;

	onLoad(){
		
	}

	private closeView(){
		ConsoleLog.getInstance().info(this, `closeView`);
		const time = 0.2;
		tween(this.node.getChildByName("view")).to(time, { scale: v3(1.5, 1.5, 1) }).start();
		tween(this.node.getComponent(UIOpacity)).to(time, { opacity: 0 }).call(() => {
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, ALEERT_VIEW_NAME.BIG_WIN_VIEW);
		}).start();
	}

	showView(args: any, cb: () => void) {
		this.m_winIndex = args.index;
		this.m_targetNum = CustomTools.toDecimal(args.num, 2);
		this.m_isOpenLottery = args.isOpenLottery;
		this.m_price = args.price;
		this.m_cb = cb;
		ConsoleLog.getInstance().info(this, `showView ${JSON.stringify(args)}`);
		this.m_audioIndex = Math.floor(Math.random() * 3 + 1);
		const targetStr = CustomTools.bigNumber2Str(this.m_targetNum);
		let isOver: boolean = false;
		this.scheduleOnce(() => {
			isOver = true;
		}, this.m_isOpenLottery?2:3);
		this.node.on(Node.EventType.TOUCH_START, () => {
			ConsoleLog.getInstance().info(this, `onTouch ${isOver} ${this.m_isOpenLottery}`);
			if (!isOver) {
				return;
			}
			this.unscheduleAllCallbacks();
			const currStr = this.m_lblReward.string;
			ConsoleLog.getInstance().info(this, `onTouch ${currStr} ${targetStr}`);
			if (currStr != targetStr) {
				CustomTools.updateLabelNum(this.m_lblReward, this.m_targetNum, this.m_targetNum, this.m_isOpenLottery ? SlotCommon.SlotConfig.BIG_WIN_TIME / 2 : SlotCommon.SlotConfig.BIG_WIN_TIME);
				AudioManager.getInstance().stopMusic(this.m_audioCoin);
				this.scheduleOnce(this.closeView.bind(this), this.m_isOpenLottery ? 7 : 15);
			} else {
				this.closeView();
			}
		}, this);

		CustomTools.updateLabelNum(this.m_lblReward, 0, this.m_targetNum, this.m_isOpenLottery ? SlotCommon.SlotConfig.BIG_WIN_TIME / 2 : SlotCommon.SlotConfig.BIG_WIN_TIME);
		this.scheduleOnce(this.closeView.bind(this), this.m_isOpenLottery ? SlotCommon.SlotConfig.BIG_WIN_TIME / 2+2 : SlotCommon.SlotConfig.BIG_WIN_TIME+5);

		const index = args.index;
		const logoNode = this.m_logoNodes[index];
		if(!logoNode){
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, ALEERT_VIEW_NAME.BIG_WIN_VIEW);
			return;
		}

		if(index == 7){
			this.m_numberBg.spriteFrame = this.m_bgFrame;
			this.m_numberEffect.startColor = color(188, 21, 42, 255);
			this.m_numberEffect.endColor = color(188, 21, 42, 255);
		}
		AudioManager.getInstance().playMusic(this.m_bgmClips[this.m_audioIndex], true);
		AudioManager.getInstance().playMusic(this.m_voiceClips[index], false, this.m_audioVoice);

		const logoNodeAni = logoNode.getComponent(Animation);
		logoNodeAni.on(Animation.EventType.STOP, (e:Animation.EventType, state: AnimationState)=>{
			if(state.name == "bigwin_logo_show"){
				if(index == 0){
					this.m_coinEffect1.active = true;
					this.m_coinEffect2.destroy();
					this.m_coinEffect3.destroy();
				} else if(index == 7){
					this.m_coinEffect3.active = true;
					this.m_coinEffect1.destroy();
					this.m_coinEffect2.destroy();
				} else {
					this.m_coinEffect2.active = true;
					this.m_coinEffect1.destroy();
					this.m_coinEffect3.destroy();
				}
				const ani = logoNodeAni.getState("bigwin_logo_keep");
				ani && ani.play();
				AudioManager.getInstance().playMusic(this.m_coinAudioClips[this.m_audioIndex], false, this.m_audioCoin);
			}
		}, this);
		logoNode.active = true;
	}

	onDestroy(){
		this.node.targetOff(this);
		if(this.m_isOpenLottery){
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.BIGWIN_LOTTERY_VIEW, this.bigwinLotteryView, false, { reward: this.m_targetNum, price: this.m_price}, this.m_cb);
		} else {
			this.m_cb && this.m_cb();
			// Add By Zack@20230801
			if (this.m_winIndex > 0) {
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_FIRST_RECHARGE);
			}
		}
		AudioManager.getInstance().stopMusic(this.m_audioCoin);
		AudioManager.getInstance().stopMusic(this.m_audioVoice);
	}
}
