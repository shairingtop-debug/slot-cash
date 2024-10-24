
import { _decorator, Component, Node, instantiate, tween } from 'cc';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot19WheelItem } from './Slot19WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot19Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot19Wheel.ts
 * FileBasenameNoExtension = Slot19Wheel
 * URL = db://assets/Slots/slot19/script/Model/Slot19Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot19Wheel')
export class Slot19Wheel extends SlotWheel {
	readonly m_specialNames: string[] = ["2x", "3x"];

	onLoad() {
		super.onLoad();
	}

	startRun(isReverse: boolean = false) {
		this.closeAllLight();
		super.startRun(isReverse);
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot19WheelItem).setItem(name, true);
	}

	setResultItems(index: number, isWish: boolean = false) {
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
			let wheelItem: Slot19WheelItem = parent.getComponentInChildren(Slot19WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot19WheelItem);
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
		if (this.m_name == "Bonus") {
			this.m_currItem.showLight();
		}
	}

	showLowLight() {
		super.showLowLight();
		this.m_currItem && this.m_currItem.showLight();
	}

	showHighLight() {
		super.showHighLight();
		this.m_currItem && this.m_currItem.showLight();
	}

	showSpecialLight() {
		if (this.m_wheelIndex == 2) {
			return;
		}
		super.showSpecialLight();
	}

	closeAllLight() {
		super.closeAllLight();
		this.m_currItem && this.m_currItem.closeLight();
	}

	onDestroy() {
		super.onDestroy();
	}
}
