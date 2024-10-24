
import { _decorator, Component, Node, instantiate, tween, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot11WheelItem } from './Slot11WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11Wheel.ts
 * FileBasenameNoExtension = Slot11Wheel
 * URL = db://assets/Slots/slot11/script/Model/Slot11Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot11Wheel')
export class Slot11Wheel extends SlotWheel {
	@property(AudioClip)
	private m_bonusClip: AudioClip = null;

	readonly m_specialNames: string[] = ["S7", "2x", "5x"];

    onLoad(){
		super.onLoad();
	}

	startRun(isReverse: boolean = false) {
		this.closeAllLight();
		super.startRun(isReverse);
	}

	onDestroy(){
		super.onDestroy();
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot11WheelItem).setItem(name, true);
	}

	setResultItems(index: number, isWish: boolean) {
		this.setIsWish(isWish);
		const targetName = this.m_nameList[index];
		this.m_name = targetName;

		const count = this.m_nameList.length;
		const resultNodes = this.m_resultItemContent.children;
		for (let i = index - 2, j = 0; i < index + 3; i++, j++) {
			let tempIndex = i;
			if (tempIndex < 0) {
				tempIndex = count + tempIndex;
			} else if (tempIndex >= count) {
				tempIndex -= count;
			}
			const name = this.m_nameList[tempIndex];
			const parent = resultNodes[j];
			let wheelItem: Slot11WheelItem = parent.getComponentInChildren(Slot11WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot11WheelItem);
				item.parent = parent;
			}
			wheelItem.setItem(name, false);
			if (i == index) {
				this.m_currItem = wheelItem;
			}
		}
		if (!this.m_isInit) {
			if (this.m_wheelIndex == 0) {
				tween(this.node).delay(SlotCommon.SlotConfig.AUTO_STOP_TIME).call(this.stopWheelRun.bind(this)).start();
			}
		}
		this.m_isInit = false;
	}

	protected stopWheelRun() {
		if (!this.m_isRunning) {
			return;
		}
		super.stopWheelRun();
		if (this.m_specialNames.indexOf(this.m_name) >= 0) {
			this.showSpecialLight();
		}
		if (this.m_name == "RoyalDice") {
			AudioManager.getInstance().playSound(this.m_bonusClip, this.m_audioSource);
			this.m_currItem.showBonus();
		}
	}

	showLowLight(){
		super.showLowLight();
		this.m_currItem && this.m_currItem.showLight();
	}

	showHighLight(){
		super.showHighLight();
		this.m_currItem && this.m_currItem.showLight();
	}

	closeAllLight(){
		super.closeAllLight();
		this.m_currItem && this.m_currItem.closeLight();
	}
}
