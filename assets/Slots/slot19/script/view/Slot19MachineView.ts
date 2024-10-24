
import { _decorator, Component, Node, AudioClip, find, Camera, view, tween, v3, Animation, Material, Sprite } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot19Wheel } from '../Model/Slot19Wheel';
import { Slot19SpecialView } from './Slot19SpecialView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot19MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot19MachineView.ts
 * FileBasenameNoExtension = Slot19MachineView
 * URL = db://assets/Slots/slot19/script/view/Slot19MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot19MachineView')
export class Slot19MachineView extends SlotMachineView {
	@property(Node)
	private m_lookupNode: Node = null;

	@property(Slot19SpecialView)
	private m_gameView: Slot19SpecialView = null;

	@property(AudioClip)
	private m_enterSpecialClip: AudioClip = null;

	@property(Sprite)
	private m_wheelsRect: Sprite = null;

	@property(Animation)
	private m_wheelsLightAni: Animation = null;

	@property(Material)
	private m_rectMaterials: Material[] = [];

	readonly m_wishNames: string[] = ["2x", "3x"];

	onLoad() {
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.06;
		super.onLoad();
		NotificationCenter.getInstance().onEvent("exit_special", (data: any) => {
			SlotCommon.SlotConfig.IS_SPECIAL = false;
			setTimeout(() => {
				this.exitSpecial(data);
			});
		}, this);
	}

	start() {
		super.start();
	}

	protected startRunSlot() {
		this.m_wheelsLightAni.play("wheel_light_normal");
		super.startRunSlot();

		this.m_wheelsRect.customMaterial = this.m_rectMaterials[0];

		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot19Wheel);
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
			const wheel: Slot19Wheel = this.m_wheelContents[i].getComponent(Slot19Wheel);
			wheel.setResultItems(wheels[i], i == 2 && isWish);
			if(i ==2 && isWish){
				this.m_wheelsLightAni.play("wheel_light_wish");
			}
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
			this.m_wheelsRect.customMaterial = this.m_rectMaterials[1];
			this.m_wheelsLightAni.play("wheel_light_win");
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
				const wheel = this.m_wheelContents[i].getComponent(Slot19Wheel);
				wheel.closeAllLight();
				if (isHigh) {
					wheel.showHighLight();
				} else {
					wheel.showLowLight();
				}
			}
		} else {
			for (let i = 0; i < 3; i++) {
				const wheel = this.m_wheelContents[i].getComponent(Slot19Wheel);
				wheel.closeAllLight();
			}
		}
		NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, msg.win_coin);
		if (msg.enter_special) {
			AudioManager.getInstance().playMusic(this.m_enterSpecialClip, false, this.m_audioSource);
			tween(this.node).delay(autoTime + 2).call(this.enterSpecial.bind(this)).start();
			return;
		}
		this.showBigWin(index, msg.win_coin, autoTime);
	}

	private enterSpecial() {
		this.m_lookupNode.active = true;
		const ani = this.m_lookupNode.getComponent(Animation);
		ani.on(Animation.EventType.STOP, () => {
			ani.targetOff(Animation.EventType.STOP);
			const camera = find("Canvas").getComponentInChildren(Camera);
			const desHeight = view.getDesignResolutionSize().height;
			this.m_lookupNode.active = false;
			tween(camera.node).by(1, { position: v3(0, (desHeight + (1600 - desHeight) * 0.5)) }).call(() => {
				this.m_gameView.showGame(this.m_spinResult.special_info);
			}).start();
		}, this);
		ani.play();
	}

	private exitSpecial(data: any) {
		const camera = find("Canvas").getComponentInChildren(Camera);
		const desHeight = view.getDesignResolutionSize().height;
		tween(camera.node).by(1, { position: v3(0, -(desHeight + (1600 - desHeight) * 0.5)) }).call(() => {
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
