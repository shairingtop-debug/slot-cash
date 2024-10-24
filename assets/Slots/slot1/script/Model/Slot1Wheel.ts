
import { _decorator, Component, Node, instantiate, tween } from 'cc';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot1WheelItem } from './Slot1WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot1Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot1Wheel.ts
 * FileBasenameNoExtension = Slot1Wheel
 * URL = db://assets/Slots/slot1/script/Model/Slot1Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot1Wheel')
export class Slot1Wheel extends SlotWheel {
	readonly m_specialNames: string[] = ["100x", "10x", "5x", "2x", "Wild", "7"];

	onLoad() {
		super.onLoad();
	}

	onDestroy() {
		super.onDestroy();
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot1WheelItem).setItem(name, true);
	}

	setResultItems(index: number, isWish: boolean = false) {
		this.setIsWish(isWish);
		this.m_currItem && this.m_currItem.closeLight();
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
			let wheelItem: Slot1WheelItem = parent.getComponentInChildren(Slot1WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot1WheelItem);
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
	}

	protected showSpecialLight() {
		if (this.m_wheelIndex == 2) {
			return;
		}
		super.showSpecialLight();
	}

	showLowLight() {
		super.showLowLight();
		this.m_currItem.showLight();
	}

	showHighLight() {
		super.showHighLight();
		this.m_currItem.showLight();
	}

	closeAllLight() {
		super.closeAllLight();
		this.m_currItem.closeLight();
	}
}
