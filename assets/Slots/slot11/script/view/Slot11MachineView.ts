
import { _decorator, Component, Node, Animation, find, Camera, tween, v3, view, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot11Wheel } from '../Model/Slot11Wheel';
import { Slot11SpecialView } from './Slot11SpecialView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11MachineView.ts
 * FileBasenameNoExtension = Slot11MachineView
 * URL = db://assets/Slots/slot11/script/view/Slot11MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

@ccclass('Slot11MachineView')
export class Slot11MachineView extends SlotMachineView {
	@property(Animation)
	private m_lookupAni: Animation = null;

	@property(Slot11SpecialView)
	private m_gameView: Slot11SpecialView = null;

	@property(AudioClip)
	private m_lookupClip: AudioClip = null;

	@property(AudioClip)
	private m_enterSpecialClip: AudioClip = null;

	readonly m_wishNames: string[] = ["S7", "2x", "5x"];

	onLoad() {
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.055;
		super.onLoad();
		NotificationCenter.getInstance().onEvent("exit_special", (data: any) => {
			SlotCommon.SlotConfig.IS_SPECIAL = false;
			setTimeout(() => {
				this.exitSpecial(data);
			});
		}, this);

		const camera = find("Canvas").getComponentInChildren(Camera);
		const desHeight = view.getDesignResolutionSize().height;
		const offset = desHeight + (1600 - desHeight) * 0.5;
		camera.node.position = v3(camera.node.position.x, camera.node.position.y + offset, camera.node.position.z);
		tween(camera.node).delay(2).by(1, { position: v3(0, -offset) }).start();
	}

	start() {
		super.start();

		this.m_lookupAni.on(Animation.EventType.STOP, () => {
			AudioManager.getInstance().stopMusic(this.m_audioSource);
			const camera = find("Canvas").getComponentInChildren(Camera);
			const desHeight = view.getDesignResolutionSize().height;
			this.m_lookupAni.node.active = false;
			tween(camera.node).by(2, { position: v3(0, (desHeight + (1600 - desHeight) * 0.5)) }).call(() => {
				this.m_gameView.showGame();
			}).start();
		}, this);
	}

	protected startRunSlot() {
		super.startRunSlot();
		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot11Wheel);
			wheel = this.m_wheelContents[i];
			wheel && wheel.startRun();
		}
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		super.onRecvSpinResult(msg);
		const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
		const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
		const wheels = msg.wheels;
		const isWish = this.m_wishNames.indexOf(wheelName1) >= 0 && this.m_wishNames.indexOf(wheelName2) >= 0;
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot11Wheel = this.m_wheelContents[i].getComponent(Slot11Wheel);
			wheel.setResultItems(wheels[i], i == 2 && isWish);
		}
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!msg) {
			return;
		}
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
				const wheel = this.m_wheelContents[i].getComponent(Slot11Wheel);
				wheel.closeAllLight();
				if (isHigh) {
					wheel.showHighLight();
				} else {
					wheel.showLowLight();
				}
			}
		} else {
			for (let i = 0; i < 3; i++) {
				const wheel = this.m_wheelContents[i].getComponent(Slot11Wheel);
				wheel.closeAllLight();
			}
		}
		NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, msg.win_coin);
		if (msg.enter_special) {
			this.m_lookupAni.node.active = true;
			tween(this.node).delay(autoTime + 1).call(()=>{
				AudioManager.getInstance().playMusic(this.m_lookupClip, true, this.m_audioSource);
				AudioManager.getInstance().playSound(this.m_enterSpecialClip);
				this.m_lookupAni.play();
			}).start();
			return;
		}
		this.showBigWin(index, msg.win_coin, autoTime);
	}

	private exitSpecial(data: any) {
		AudioManager.getInstance().playMusic(this.m_bgmClip, true);
		const camera = find("Canvas").getComponentInChildren(Camera);
		const desHeight = view.getDesignResolutionSize().height;
		tween(camera.node).by(2, { position: v3(0, -(desHeight + (1600 - desHeight) * 0.5)) }).call(() => {
			this.m_gameView.resetGame();
			let index = 0;
			if (data.multiple < SlotCommon.MULTIPLE.HUGE_WIN) {
				index = 0;
			} else if (data.multiple < SlotCommon.MULTIPLE.MEGA_WIN) {
				index = 1;
			} else if (data.multiple < SlotCommon.MULTIPLE.MASSIVE_WIN) {
				index = 2;
			} else if (data.multiple < SlotCommon.MULTIPLE.EPIC_WIN) {
				index = 3;
			} else if (data.multiple < SlotCommon.MULTIPLE.AMAZING_WIN) {
				index = 4;
			} else if (data.multiple < SlotCommon.MULTIPLE.LEGENDARY) {
				index = 5;
			} else if (data.multiple < SlotCommon.MULTIPLE.JACKPOT) {
				index = 6;
			} else {
				index = 7;
			}
			CustomTools.updateLabelNum(this.m_lblWin, 0, Number(data.win));
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
			this.m_spinResult.isOpenLottery = data['isOpenLottery'];
			this.m_spinResult.lotteryPrice = data['lotteryPrice'];
			this.showBigWin(index, Number(data.win), 0);
		}).start();
	}

	onDestroy() {
		NotificationCenter.getInstance().offEvent("exit_special", this);
		super.onDestroy();
	}
}
