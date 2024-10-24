import { _decorator, Component, Node, Animation, v3, tween, Label, instantiate, Sprite, color, Camera, find, view, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot9Wheel } from '../Model/Slot9Wheel';
import ConsoleLog from "../../../../Main/script/Utils/ConsoleLog";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot9MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot9MachineView.ts
 * FileBasenameNoExtension = Slot9MachineView
 * URL = db://assets/Slots/slot9/script/view/Slot9MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot9MachineView')
export class Slot9MachineView extends SlotMachineView {
	@property(Animation)
	private m_wheelLightAni: Animation = null;

	@property(Animation)
	private m_specialThemeAni: Animation = null;

	@property(Animation)
	private m_lockAni: Animation = null;

	@property(Animation)
	private m_respinAni: Animation = null;

	@property(Animation)
	private m_specialAni: Animation = null;

	@property(Label)
	private m_lblBonus: Label = null;

	@property(Node)
	private m_specialNodes: Node[] = [];

	@property(Node)
	private m_jackpotLightNodes: Node[] = [];

	@property(AudioClip)
	private m_specialClips: AudioClip[] = [];

	@property(AudioClip)
	private m_freeSpinClip: AudioClip = null;

	@property(AudioClip)
	private m_specialBigWin: AudioClip = null;

	@property(AudioClip)
	private m_specialIcon: AudioClip = null;

	@property(AudioClip)
	private m_specialBgm: AudioClip = null;

	@property(AudioClip)
	private m_respinClip: AudioClip = null;

	readonly m_wishNames: string[] = ["S7", "Wild", "2x", "5x"];
	private m_winCount: number = 0;
	private m_winMultiple: number = 0;

	onLoad() {
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.08;
		super.onLoad();
		this.m_respinAni.on(Animation.EventType.STOP, ()=>{
			this.m_respinAni.node.active = false;
			AudioManager.getInstance().playSound(this.m_specialClips[0], this.m_audioSource);
			ConsoleLog.getInstance().info(this, `callAutoSpin3`);
			this.autoSpin(1.5, true);
		});
	}

	protected autoSpin(time: number, isAuto:boolean = false){
		ConsoleLog.getInstance().info(this, `autoSpin ${time} ${isAuto}`);
		ConsoleLog.getInstance().info(this, `autoSpin ${SlotCommon.SlotConfig.SLOT_IS_RUNNING} ${SlotCommon.SlotConfig.IS_AUTO_SPIN}`);
		SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
		if (SlotCommon.SlotConfig.IS_AUTO_SPIN || isAuto) {
			tween(this.node).delay(time + 0.5).call(()=>{
				ConsoleLog.getInstance().info(this, `autoSpin send show_spin_result_complete`);
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE);
				// Modify By Zack@20230718
				ConsoleLog.getInstance().info(this, `autoSpin ${SlotCommon.SlotConfig.IS_SPECIAL} ${time}`);
				if (SlotCommon.SlotConfig.IS_SPECIAL) {
					ConsoleLog.getInstance().info(this, `autoSpin send start_slot4`);
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
					ConsoleLog.getInstance().info(this, `send cs_machine_spin4`);
					WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
				}
			}).start();
		}
	}

	protected startRunSlot() {
		super.startRunSlot();
		if (this.m_isFree) {
			AudioManager.getInstance().playMusic(this.m_freeSpinClip, false, this.m_audioSource);
		} else {
			const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
			AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		}
		for(let i=0; i<3; i++){
			this.m_jackpotLightNodes[i].active = false;
		}
		this.m_wheelLightAni && this.m_wheelLightAni.stop();
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot9Wheel);
			wheel && wheel.startRun();
		}
	}

	start() {
		super.start();
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!this.m_spinResult || !this.m_spinResult.enter_special) {
			super.onRecvSpinResult(msg);
		} else {
			this.m_spinResult = msg;
		}
		const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
		const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
		const wheels = msg.wheels;
		const isWish = this.m_wishNames.indexOf(wheelName1)>=0 && this.m_wishNames.indexOf(wheelName2)>=0;
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot9Wheel = this.m_wheelContents[i].getComponent(Slot9Wheel);
			if (i == 2) {
				wheel.setResultItems(wheels[i]);
				wheel.setIsWish(isWish);
			} else {
				wheel.setResultItems(wheels[i]);
			}
		}
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!msg) {
			return;
		}
		if(this.m_winCount != 0){
			if (this.m_spinResult.multiple > 0) {
				AudioManager.getInstance().playSound(this.m_winClip);
			}
			AudioManager.getInstance().closeSound(this.m_audioSource);
			this.m_audioSource.clip = null;
		} else {
			super.showResult(msg);
		}

		let autoTime: number = 0;
		let index = -1;
		let multiple = msg.multiple;
		let winCoin = msg.win_coin;
		this.m_winMultiple += multiple;
		this.m_winCount += winCoin;
		if (this.m_winMultiple != 0) {
			const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
			const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
			const wheelName3: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[2][msg.wheels[2]];
			if (wheelName1 == "5x" && wheelName2 == "5x" && wheelName3 == "5x") {
				this.showJackpotFire(0);
			} else if (wheelName1 == "2x" && wheelName2 == "2x" && wheelName3 == "2x") {
				this.showJackpotFire(1);
			} else if (wheelName1 == "Wild" && wheelName2 == "Wild" && wheelName3 == "Wild") {
				this.showJackpotFire(2);
			}
			let isHigh: boolean = false;
			if (this.m_winMultiple >= SlotCommon.MULTIPLE.BIG_WIN) {
				isHigh = true;
				if (this.m_winMultiple < SlotCommon.MULTIPLE.HUGE_WIN) {
					index = 0;
				} else if (this.m_winMultiple < SlotCommon.MULTIPLE.MEGA_WIN) {
					index = 1;
				} else if (this.m_winMultiple < SlotCommon.MULTIPLE.MASSIVE_WIN) {
					index = 2;
				} else if (this.m_winMultiple < SlotCommon.MULTIPLE.EPIC_WIN) {
					index = 3;
				} else if (this.m_winMultiple < SlotCommon.MULTIPLE.AMAZING_WIN) {
					index = 4;
				} else if (this.m_winMultiple < SlotCommon.MULTIPLE.LEGENDARY) {
					index = 5;
				} else if (this.m_winMultiple < SlotCommon.MULTIPLE.JACKPOT) {
					index = 6;
				} else {
					index = 7;
				}
			} else {
				autoTime = 2;
			}
			for (let i = 0; i < 3; i++) {
				const wheel = this.m_wheelContents[i].getComponent(Slot9Wheel);
				wheel.closeAllLight();
				if (msg.multiple != 0) {
					if (isHigh) {
						wheel.showHighLight();
					} else {
						wheel.showLowLight();
					}
				}
			}
			if (msg.enter_special) {
				if (!this.m_lockAni.node.active) {
					tween(this.node).delay(2).call(()=>{
						this.showLock(winCoin);
					}).start();
				} else {
					this.showLock(winCoin);
				}
				return;
			}
			this.m_wheelLightAni && this.m_wheelLightAni.play("wheel_light_win");
		}

		// NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, winCoin);
		this.hideLock(index, autoTime);
	}

	protected showJackpotFire(index: number){
		super.showJackpotFire(index);
		this.m_jackpotLightNodes[index].active = true;
	}

	private showLock(num: number) {
		this.m_isFree = true;
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = false;
		const oldCount = this.m_winCount-num;
		if (this.m_lockAni.node.active) {
			const times = this.m_spinResult.special_info[0]-1;
			let winNum = num/times;

			this.m_wheelLightAni && this.m_wheelLightAni.play("wheel_light_special_win");
			
			CustomTools.updateLabelNum(this.m_lblBonus, 0, winNum, 2, true);
			this.m_lblBonus.node.active = true;
			const targetPos = this.m_lblWin.node.parent.parent.worldPosition;
			const currPos = this.m_lblBonus.node.worldPosition;
			const startY = this.m_lblBonus.node.position.y;

			tween(this.m_lblBonus.node).to(0.1, {scale: v3(1, 1, 1)}).delay(2).call(()=>{
				const func = (time: number)=>{
					if(this.m_spinResult.multiple>=10){
						AudioManager.getInstance().playSound(this.m_specialBigWin, this.m_audioSource);

						const canvas = find("Canvas");
						const camera = canvas.getComponentInChildren(Camera);
						const wheelsY = this.m_wheelContents[0].node.worldPosition.y - view.getDesignResolutionSize().height * 0.5;
						tween(camera.node).repeat(12, tween().by(0.02, { position: v3(10, 10) }).by(0.04, { position: v3(-20, -20) }).by(0.02, { position: v3(10, 10) })).call(() => {
							tween(camera.node).by(0.4, { position: v3(0, wheelsY) }).delay(1).by(0.4, { position: v3(0, -wheelsY) }).start();
							tween(camera).to(0.4, { orthoHeight: 480 }).delay(1).to(0.4, { orthoHeight: 540 }).start();
						}).start();
					}
					tween(this.m_lblBonus.node).delay(time).by(0.2, { position: v3(0, targetPos.y - currPos.y), scale: v3(-1, -1) }).call(()=>{
						this.m_lblBonus.node.scale = v3(0, 0);
						this.m_lblBonus.node.position = v3(0, startY);
						this.m_lblBonus.node.active = false;
						CustomTools.updateLabelNum(this.m_lblWin, oldCount, this.m_winCount);
						const audioIndex = times>4?4:times;
						tween(this.node).delay(1).call(()=>{
							AudioManager.getInstance().playSound(this.m_specialClips[audioIndex], this.m_audioSource);
						}).start();
						const aniIndex = this.m_spinResult.special_info[0];
						const aniName = `special_${aniIndex > 5 ? 5 : aniIndex}x`;
						this.m_specialAni.play(aniName);
						if(aniIndex>5){
							this.m_specialAni.getState(aniName).setTime(0.85);
						}
						ConsoleLog.getInstance().info(this, `callAutoSpin4`);
						this.autoSpin(2, true);
					}).start();
				}
				if(times>1){
					const effIndex = times - 2 > 3 ? 3 : times-2;
					const effNode = instantiate(this.m_specialNodes[effIndex]);
					effNode.scale = v3(1.7, 1.7, 1);
					effNode.parent = this.m_lblBonus.node.parent;
					effNode.worldPosition = this.m_specialNodes[effIndex].worldPosition;
					const offsetX = this.m_lblBonus.node.worldPosition.x-effNode.worldPosition.x;
					const offsetY = this.m_lblBonus.node.worldPosition.y - effNode.worldPosition.y;
					tween(effNode).by(0.1, {position: v3(30, 30)}).delay(0.1).by(0.3, { position: v3(offsetX, offsetY)}).to(0.2, {scale:v3(5, 5, 1)}).call(()=>{
						effNode.destroy();
						AudioManager.getInstance().playSound(this.m_specialIcon, this.m_audioSource);
						CustomTools.updateLabelNum(this.m_lblBonus, winNum, num, 2, true);
						func(2.5);
					}).start();
					tween(effNode.getComponent(Sprite)).delay(0.6).to(0.2, {color: color(255, 255, 255, 0)}).start();
				} else {
					func(0.5);
				}
			}).start();
			return;
		}

		AudioManager.getInstance().playMusic(this.m_specialBgm, true);
		AudioManager.getInstance().playSound(this.m_respinClip);
		this.m_specialAni.play(`special_${this.m_spinResult.special_info[0]}x`);
		this.m_specialThemeAni.play();
		const lockPosX = this.m_lockAni.node.position.x;
		this.m_lockAni.node.position = v3(lockPosX, -500);
		this.m_lockAni.node.active = true;
		tween(this.m_lockAni.node).to(0.8, { position: v3(lockPosX, 62) }).call(()=>{
			this.m_lockAni.play();
		}).start();

		this.m_respinAni.node.position = v3(20000, 30);
		this.m_respinAni.node.active = true;
		this.m_respinAni.play();
	}

	private hideLock(index: number, autoTime: number) {
		this.m_isFree = false;
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
		if (!this.m_lockAni.node.active) {
			this.showBigWin(index, this.m_winCount, autoTime);
			this.m_winCount = 0;
			this.m_winMultiple = 0;
			return;
		}
		AudioManager.getInstance().playMusic(this.m_bgmClip, true);
		tween(this.node).delay(1).call(()=>{
			this.m_specialThemeAni.play("normal_theme");
			this.m_specialAni.play("special_close");
			const lockPosX = this.m_lockAni.node.position.x;
			tween(this.m_lockAni.node).to(0.2, { position: v3(lockPosX, -500) }).call(() => {
				this.m_lockAni.node.active = false;
				tween(this.node).delay(0.2).call(() => {
					this.showBigWin(index, this.m_winCount, autoTime);
					this.m_winCount = 0;
					this.m_winMultiple = 0;
				}).start();
			}).start();
		}).start();
	}

	onDestroy() {
		super.onDestroy();
	}
}
