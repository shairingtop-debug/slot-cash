
import { _decorator, Component, Node } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot1Wheel } from '../Model/Slot1Wheel';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot1MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot1MachineView.ts
 * FileBasenameNoExtension = Slot1MachineView
 * URL = db://assets/Slots/slot1/script/view/Slot1MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot1MachineView')
export class Slot1MachineView extends SlotMachineView {
	onLoad(){
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.04;
		super.onLoad();
	}

	protected startRunSlot(){
		super.startRunSlot();
		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot1Wheel);
			wheel && wheel.closeAllLight();

			wheel = this.m_wheelContents[i];
			wheel && wheel.startRun();
		}
	}

	start(){
		super.start();
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		super.onRecvSpinResult(msg);
		const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
		const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
		const wheels = msg.wheels;
		const isWish = wheelName1 == "Wild" && (wheelName2 == "2x" || wheelName2 == "5x" || wheelName2 == "10x" || wheelName2 == "100x");
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot1Wheel = this.m_wheelContents[i].getComponent(Slot1Wheel);
			if (i == 2) {
				wheel.setResultItems(wheels[i]);
				wheel.setIsWish(isWish);
			} else {
				wheel.setResultItems(wheels[i]);
			}
		}
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if(!msg){
			return;
		}
		super.showResult(msg);

		let autoTime: number = 0;
		let index = -1;
		if (msg.multiple != 0) {
			const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
			const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
			const wheelName3: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[2][msg.wheels[2]];
			if (wheelName1 == "Wild" && wheelName3 == "Wild"){
				switch(wheelName2){
					case "100x":
						this.showJackpotFire(0);
						break;
					case "10x":
						this.showJackpotFire(1);
						break;
					case "5x":
						this.showJackpotFire(2);
						break;
					case "2x":
						this.showJackpotFire(3);
						break;
				}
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
				const wheel = this.m_wheelContents[i].getComponent(Slot1Wheel);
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

	onDestroy(){
		super.onDestroy();
	}
}
