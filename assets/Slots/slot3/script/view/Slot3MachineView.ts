
import { _decorator, Component, Node, tween } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot3Wheel } from '../Model/Slot3Wheel';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot3MachineView
 * DateTime = Mon Dec 27 2021 19:02:42 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot3MachineView.ts
 * FileBasenameNoExtension = Slot3MachineView
 * URL = db://assets/Slots/slot3/script/view/Slot3MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot3MachineView')
export class Slot3MachineView extends SlotMachineView {
	private m_isWish: boolean = false;
	readonly m_wishNames: string[][] = [
		["S7", "2x", "5x", "10x", "20x", "100x", "Wild"],
		["S7", "2x", "5x", "10x", "20x", "100x", "Wild"]
	];
	
	onLoad() {
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.055;
		super.onLoad();
	}

	protected startRunSlot() {
		super.startRunSlot();
		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot3Wheel);
			wheel && wheel.closeAllLight();

			wheel = this.m_wheelContents[i];
			wheel && wheel.startRun();
		}
	}


	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		super.onRecvSpinResult(msg);

		const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
		const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
		const wheelName3: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[2][msg.wheels[2]];
		let isAllSuperStack: boolean = this.m_wishNames[0].indexOf(wheelName1) > 0 && this.m_wishNames[0].indexOf(wheelName2) > 0 && this.m_wishNames[0].indexOf(wheelName3) > 0;
		const wheels = msg.wheels;
		this.m_isWish = !msg.enter_special && (this.m_wishNames[0].indexOf(wheelName1) >= 0 && this.m_wishNames[1].indexOf(wheelName2) >= 0);
		const isWin = msg.multiple > 0;
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot3Wheel = this.m_wheelContents[i].getComponent(Slot3Wheel);
			wheel.setResultItems(wheels[i], isWin);
			wheel.setIsAllSuperStack(isAllSuperStack);
			if (i == 2) {
				wheel.setIsWish(this.m_isWish);
			}
		}
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!msg) {
			return;
		}
		AudioManager.getInstance().closeSound(this.m_audioSource);
		const func = (msg: SlotCommon.SPIN_RESULT_DATA) => {
			super.showResult(msg);
			let autoTime: number = 0;
			let index = -1;
			if (msg.multiple != 0) {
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
					const wheel = this.m_wheelContents[i].getComponent(Slot3Wheel);
					wheel.closeAllLight();
					if (isHigh) {
						wheel.showHighLight();
					} else {
						wheel.showLowLight();
					}
				}
			} else {
				for (let i = 0; i < 3; i++) {
					const wheel = this.m_wheelContents[i].getComponent(Slot3Wheel);
					wheel.closeAllLight();
				}
			}
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, msg.win_coin);

			this.showBigWin(index, msg.win_coin, autoTime);
		}

		NotificationCenter.getInstance().onEvent("all_wheels_move_complete", ()=>{
			NotificationCenter.getInstance().offEvent("all_wheels_move_complete", this);
			func(msg);
		}, this);
		const wheel1 = this.m_wheelContents[0].getComponent(Slot3Wheel);
		tween(this.node).delay(0.4).call(()=>{
			wheel1.doOffset();
		}).start();
	}

	onDestroy() {
		super.onDestroy();
		NotificationCenter.getInstance().offEvent("all_wheels_move_complete", this);
	}
}
