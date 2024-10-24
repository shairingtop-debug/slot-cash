
import { _decorator, Component, Node, Animation, find, Camera, tween, v3, view, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot7Wheel } from '../Model/Slot7Wheel';
import { Slot7SpecialView } from './Slot7SpecialView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot7MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot7MachineView.ts
 * FileBasenameNoExtension = Slot7MachineView
 * URL = db://assets/Slots/slot7/script/view/Slot7MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot7MachineView')
export class Slot7MachineView extends SlotMachineView {
	@property(Node)
	private m_runLight: Node = null;

	@property(Node)
	private m_lookupNode: Node = null;

	@property(Slot7SpecialView)
	private m_gameView: Slot7SpecialView = null;

	@property(AudioClip)
	private m_enterSpecialClip: AudioClip = null;

	@property(AudioClip)
	private m_lookupClip: AudioClip = null;

	readonly m_wishNames: string[] = ["S7", "2x", "3x"];

	onLoad(){
		SlotCommon.SlotConfig.WHEEL_SPEED = 0.06;
		super.onLoad();
		NotificationCenter.getInstance().onEvent("exit_special", (data: any)=>{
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

	start(){
		super.start();
	}

	protected startRunSlot(){
		super.startRunSlot();
		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		this.m_runLight.active = true;
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot7Wheel);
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
			const wheel: Slot7Wheel = this.m_wheelContents[i].getComponent(Slot7Wheel);
			wheel.setResultItems(wheels[i], i==2 && isWish);
		}
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!msg) {
			return;
		}
		super.showResult(msg);
		this.m_runLight.active = false;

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
				const wheel = this.m_wheelContents[i].getComponent(Slot7Wheel);
				wheel.closeAllLight();
				if (isHigh) {
					wheel.showHighLight();
				} else {
					wheel.showLowLight();
				}
			}
		} else {
			for (let i = 0; i < 3; i++) {
				const wheel = this.m_wheelContents[i].getComponent(Slot7Wheel);
				wheel.closeAllLight();
			}
		}
		NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, msg.win_coin);
		if(msg.enter_special){
			AudioManager.getInstance().playMusic(this.m_enterSpecialClip, false, this.m_audioSource);
			tween(this.node).delay(autoTime + 2).call(this.enterSpecial.bind(this)).start();
			return;
		}
		this.showBigWin(index, msg.win_coin, autoTime);
	}

	private enterSpecial(){
		AudioManager.getInstance().playSound(this.m_lookupClip);
		this.m_lookupNode.active = true;
		const ani = this.m_lookupNode.getComponent(Animation);
		ani.on(Animation.EventType.STOP, ()=>{
			ani.targetOff(Animation.EventType.STOP);
			const camera = find("Canvas").getComponentInChildren(Camera);
			const desHeight = view.getDesignResolutionSize().height;
			this.m_lookupNode.active = false;
			AudioManager.getInstance().stopMusic(this.m_audioSource);
			tween(camera.node).by(1, { position: v3(0, (desHeight + (1600 - desHeight) * 0.5)) }).call(()=>{
				this.m_gameView.showGame(this.m_spinResult.special_info);
			}).start();
		}, this);
		ani.play();
	}

	private exitSpecial(data: any){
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
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
			CustomTools.updateLabelNum(this.m_lblWin, 0, Number(data.win));
			this.m_spinResult.isOpenLottery = data['isOpenLottery'];
			this.m_spinResult.lotteryPrice = data['lotteryPrice'];
			this.showBigWin(index, Number(data.win), 0); 
		}).start();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("exit_special", this);
		super.onDestroy();
	}
}
