
import { _decorator, Component, Node, instantiate, Animation, v3, tween } from 'cc';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot2WheelItem } from './Slot2WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot2Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot2Wheel.ts
 * FileBasenameNoExtension = Slot2Wheel
 * URL = db://assets/Slots/slot2/script/Model/Slot2Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot2Wheel')
export class Slot2Wheel extends SlotWheel {
	@property(Node)
	private m_midWildLightNode: Node = null;

	private m_isLock: boolean = false;

	readonly m_specialNames: string[] = ["Fire7", "3x", "5x", "MidWild", "Wild"];

	onLoad() {
		super.onLoad();
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot2WheelItem).setItem(name, true);
	}

	startRun(isReverse: boolean = false) {
		this.closeAllLight();
		if (this.m_isLock) {
			return;
		}
		super.startRun(isReverse);
	}

	setResultItems(index: number, isLock: boolean = false) {
		if (this.m_isLock) {
			this.m_isLock = isLock;
			this.m_midWildLightNode && (this.m_midWildLightNode.active = true);
			this.m_midWildLightNode.getComponent(Animation).play();
			tween(this.m_midWildLightNode).delay(0.6).call(() => {
				this.m_midWildLightNode && (this.m_midWildLightNode.active = false);
			}).start();
			return;
		}
		this.m_currItem && this.m_currItem.closeLight();
		this.m_currItem = null;
		this.m_isLock = isLock;
		this.m_resultItemContent.position = v3(0, 0, 0);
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
			let wheelItem: Slot2WheelItem = parent.getComponentInChildren(Slot2WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot2WheelItem);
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

	showLowLight() {
		super.showLowLight();
		this.m_currItem && this.m_currItem.showLight();
	}

	showHighLight() {
		super.showHighLight();
		this.m_currItem && this.m_currItem.showLight();
	}

	closeAllLight() {
		super.closeAllLight();
		this.m_midWildLightNode && (this.m_midWildLightNode.active = false);
		this.m_currItem && this.m_currItem.closeLight();
	}
}
