import { _decorator, Component, Node} from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot5Wheel } from '../Model/Slot5Wheel';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot5MachineView
 * DateTime = Mon Dec 27 2021 19:02:42 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot5MachineView.ts
 * FileBasenameNoExtension = Slot5MachineView
 * URL = db://assets/Slots/slot5/script/view/Slot5MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot5MachineView')
export class Slot5MachineView extends SlotMachineView {
	@property(Node)
	private m_lockNode: Node = null;

	private m_isWish: boolean = false;
	private m_isJackpot: boolean = false;

	onLoad() {
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.07;
		super.onLoad();
	}

	start() {
		super.start();
	}

	protected startRunSlot() {
		super.startRunSlot();

		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel = this.m_wheelContents[i].getComponent(Slot5Wheel);
			wheel && wheel.startRun();
		}
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		super.onRecvSpinResult(msg);
		const wheels = msg.wheels;
		this.m_isWish = false;

		this.m_lockNode.active = msg.enter_special?true:false;

		let wheel: Slot5Wheel = null;
		this.m_isJackpot = true;
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			wheel = this.m_wheelContents[i].getComponent(Slot5Wheel);
			const isSpecial: boolean = msg.special_info ? msg.special_info[i] >= 0 : false;
			wheel.setResultItems(wheels[i], isSpecial);
			wheel.setIsWish(false);
			const iconName = SlotCommon.SlotConfig.WHEEL_CONFIGS[i][msg.wheels[i]];
			if(iconName != "100x"){
				this.m_isJackpot = false;
			}
		}

		const wheel1 = this.m_wheelContents[0].getComponent(Slot5Wheel);
		const wheel2 = this.m_wheelContents[1].getComponent(Slot5Wheel);
		const wheel3 = this.m_wheelContents[2].getComponent(Slot5Wheel);
		if (wheel1.getIsLocked() && wheel2.getIsLocked()) {
			wheel3.setIsWish(true);
			this.m_isWish = true;
		} else if (wheel1.getIsLocked() && wheel3.getIsLocked()) {
			wheel2.setIsWish(true);
			this.m_isWish = true;
		} else if (wheel2.getIsLocked() && wheel3.getIsLocked()) {
			wheel1.setIsWish(true);
			this.m_isWish = true;
		} else {
			if (wheel1.getIsWildType() && wheel2.getIsWildType()) {
				wheel3.setIsWish(true);
				this.m_isWish = true;
			} else if (wheel1.getIsWildType() && wheel3.getIsLocked()) {
				wheel2.setIsWish(true);
				this.m_isWish = true;
			}
		}
		this.m_wheelContents[0].getComponent(Slot5Wheel).stopFrist();
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!msg) {
			return;
		}
		super.showResult(msg);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel = this.m_wheelContents[i].getComponent(Slot5Wheel);
			if (!this.m_spinResult.enter_special) {
				wheel && wheel.closeEffect();
			}
		}
		let autoTime: number = 0;
		let index = -1;
		if (msg.multiple != 0) {
			if(this.m_isJackpot){
				this.showJackpotFire(0);
			}
			let isHigh: boolean = false;
			if (msg.multiple >= SlotCommon.MULTIPLE.BIG_WIN) {
				isHigh = true;
				if (msg.multiple < SlotCommon.MULTIPLE.HUGE_WIN) {
					index = 0;
				} else if (msg.multiple < SlotCommon.MULTIPLE.MEGA_WIN) {
					index = 1;
				} else if (msg.multiple < SlotCommon.MULTIPLE.MASSIVE_WIN) {
					index = 2;
				} else if (msg.multiple < SlotCommon.MULTIPLE.EPIC_WIN) {
					index = 3;
				} else if (msg.multiple < SlotCommon.MULTIPLE.AMAZING_WIN) {
					index = 4;
				} else if (msg.multiple < SlotCommon.MULTIPLE.LEGENDARY) {
					index = 5;
				} else if (msg.multiple < SlotCommon.MULTIPLE.JACKPOT) {
					index = 6;
				} else {
					index = 7;
				}
			} else {
				autoTime = 2;
			}
			for (let i = 0; i < 3; i++) {
				const wheel = this.m_wheelContents[i].getComponent(Slot5Wheel);
				wheel.closeAllLight();
				if (isHigh) {
					wheel.showHighLight();
				} else {
					wheel.showLowLight();
				}
			}
		}
		this.showBigWin(index, msg.win_coin, autoTime);
	}

	protected onStopWheel(){
		super.onStopWheel();
		let index = 2;
		if (this.m_wheelStopCount>0){
			index = this.m_wheelStopCount-1;
		}
		let wheel: any = this.m_wheelContents[index];
		wheel = wheel.getComponent(Slot5Wheel);
		wheel && wheel.showIceEffect();
		if (this.m_wheelStopCount==2 && this.m_isWish){
			wheel && wheel.showSnowEffect();
		}
	}

	onDestroy() {
		super.onDestroy();
	}
}
