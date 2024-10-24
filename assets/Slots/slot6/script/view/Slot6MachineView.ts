import { _decorator, Component, Node, v3, view, tween, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot6Wheel } from '../Model/Slot6Wheel';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot6MachineView
 * DateTime = Mon Dec 27 2021 19:02:42 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot6MachineView.ts
 * FileBasenameNoExtension = Slot6MachineView
 * URL = db://assets/Slots/slot6/script/view/Slot6MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot6MachineView')
export class Slot6MachineView extends SlotMachineView {
	@property(Node)
	private m_lockNode: Node = null;

	@property(Node)
	private m_freeSpinNode: Node = null;

	@property(Node)
	private m_specialBg: Node = null;

	@property(AudioClip)
	private m_freeSpinClip: AudioClip = null;

	@property(AudioClip)
	private m_respinClip: AudioClip = null;

	private m_winCount: number = 0;
	private m_winMultiple: number = 0;

	private m_isWish: boolean = false;
	readonly m_wishNames: string[][] = [
		["S7", "1x", "2x", "5x"],
		["S7", "MidWild"]
	];
	onLoad() {
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.055;
		super.onLoad();
	}

	start() {
		super.start();
	}

	protected startRunSlot() {
		if(this.m_spinResult && !this.m_spinResult.enter_special){
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM);
		}
		super.startRunSlot();
		if(this.m_isFree){
			AudioManager.getInstance().playMusic(this.m_freeSpinClip, true, this.m_audioSource);
		} else {
			const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
			AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		}
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel = this.m_wheelContents[i].getComponent(Slot6Wheel);
			wheel && wheel.startRun();
		}
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if(!this.m_spinResult || !this.m_spinResult.enter_special){
			super.onRecvSpinResult(msg);
		} else {
			this.m_spinResult = msg;
		}
		const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
		const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
		const wheels = msg.wheels;
		this.m_isWish = !msg.enter_special && (this.m_wishNames[0].indexOf(wheelName1) >= 0 && this.m_wishNames[1].indexOf(wheelName2) >= 0);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot6Wheel = this.m_wheelContents[i].getComponent(Slot6Wheel);
			if (i == 2) {
				wheel.setResultItems(wheels[i]);
				wheel.setIsWish(this.m_isWish);
			} else {
				wheel.setResultItems(wheels[i], i==1&&msg.enter_special);
			}
		}
	}

	private showLock(time: number){
		this.m_isFree = true;
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = false;
		if(this.m_lockNode.active){
			this.autoSpin(time);
			tween(this.node).delay(time + 0.4).call(() => {
				SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
				WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
			}).start();
			return;
		}

		AudioManager.getInstance().playSound(this.m_respinClip);

		const winSize = view.getVisibleSizeInPixel();

		const lockPosX = this.m_lockNode.position.x;
		const lockPosY = this.m_lockNode.position.y;
		this.m_lockNode.position = v3(lockPosX, lockPosY - winSize.height*0.5);
		this.m_lockNode.active = true;
		tween(this.m_lockNode).to(0.5, { position: v3(lockPosX, lockPosY)}).start();

		const logoPosX = this.m_freeSpinNode.position.x;
		const logoPosY = this.m_freeSpinNode.position.y;
		this.m_freeSpinNode.position = v3(logoPosX + winSize.width*0.5, logoPosY);
		this.m_freeSpinNode.active = true;
		tween(this.m_freeSpinNode).to(0.5, { position: v3(logoPosX, logoPosY) }, { easing: "elasticOut" }).delay(0.65).to(0.15, { position: v3(logoPosX - winSize.width, logoPosY)}).call(() => {
			this.m_freeSpinNode.active = false;
			this.m_freeSpinNode.position = v3(logoPosX, logoPosY);
			tween(this.node).delay(0.5).call(() => {
				SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
				WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
			}).start();
		}).start();
	}

	private hideLock(){
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
		if (!this.m_lockNode.active) {
			return;
		}
		const winSize = view.getVisibleSizeInPixel();

		const lockPosX = this.m_lockNode.position.x;
		const lockPosY = this.m_lockNode.position.y;
		tween(this.m_lockNode).to(0.5, { position: v3(lockPosX, lockPosY-winSize.height*0.5) }).call(()=>{
			this.m_lockNode.active = false;
			this.m_lockNode.position = v3(lockPosX, lockPosY);
		}).start();
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!msg) {
			return;
		}
		AudioManager.getInstance().closeSound(this.m_audioSource);
		const func = ()=>{
			if(this.m_winCount == 0){
				super.showResult(msg);	
			} else {
				if (this.m_spinResult.multiple > 0) {
					AudioManager.getInstance().playSound(this.m_winClip);
				}
				AudioManager.getInstance().closeSound(this.m_audioSource);
				this.m_audioSource.clip = null;
			}

			this.m_winCount += msg.win_coin;
			this.m_winMultiple += msg.multiple;

			let autoTime: number = 0;
			let index = -1;
			if (this.m_winMultiple != 0) {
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
					const wheel = this.m_wheelContents[i].getComponent(Slot6Wheel);
					wheel.closeAllLight();
					if (msg.multiple > 0) {
						if (isHigh) {
							wheel.showHighLight();
						} else {
							wheel.showLowLight();
						}
					}
				}
			} else {
				for (let i = 0; i < 3; i++) {
					const wheel = this.m_wheelContents[i].getComponent(Slot6Wheel);
					wheel.closeAllLight();
				}
			}

			if (msg.enter_special) {
				this.m_specialBg.active = true;
				this.m_wheelContents[1].getComponent(Slot6Wheel).showMidWildLight();
				CustomTools.updateLabelNum(this.m_lblWin, this.m_winCount - msg.win_coin, this.m_winCount);
				this.showLock(autoTime);
				return;
			} else {
				this.m_specialBg.active = false;
			}

			this.hideLock();

			this.showBigWin(index, this.m_winCount, autoTime);
			this.m_winCount = 0;
			this.m_winMultiple = 0;

			this.m_isFree = false;
		}

		let isOffset: boolean = false;
		for (let i = 0; i < 3; i++) {
			const wheel = this.m_wheelContents[i].getComponent(Slot6Wheel);
			const offset: boolean = wheel.doOffset();
			if (!isOffset) {
				isOffset = offset;
			}
		}
		if (isOffset) {
			tween(this.node).delay(1.2).call(() => {
				func();
			}).start();
		} else {
			func();
		}
	}

	onDestroy() {
		super.onDestroy();
	}
}
