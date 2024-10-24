
import { _decorator, Component, Node, instantiate, Animation, tween } from 'cc';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot9WheelItem } from './Slot9WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot9Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot9Wheel.ts
 * FileBasenameNoExtension = Slot9Wheel
 * URL = db://assets/Slots/slot9/script/Model/Slot9Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot9Wheel')
export class Slot9Wheel extends SlotWheel {
	@property(Animation)
	private m_wishLight: Animation = null;

	@property(Animation)
	private m_iconAni: Animation = null;


	readonly m_specialNames: string[] = ["S7", "Wild", "2x", "5x"];

	onLoad() {
		super.onLoad();
	}

	onDestroy() {
		super.onDestroy();
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot9WheelItem).setItem(name, true);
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
			let wheelItem: Slot9WheelItem = parent.getComponentInChildren(Slot9WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot9WheelItem);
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
		this.closeAllLight();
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

	protected showWish(){
		super.showWish();
		this.m_wishLight && this.m_wishLight.play("wheel_light_wish");
	}

	showHighLight(){
		super.showHighLight();
		this.m_currItem && this.m_currItem.showLight();
		if (this.m_specialNames.indexOf(this.m_name) > 0) {
			if (this.m_iconAni){
				this.m_iconAni.node.active = true;
				this.m_iconAni.play("animation_" + this.m_name);
				this.m_iconAni.node.setSiblingIndex(10);
			}
		}
	}

	showLowLight(){
		super.showLowLight();
		this.m_currItem && this.m_currItem.showLight();
		if (this.m_specialNames.indexOf(this.m_name) > 0) {
			if (this.m_iconAni) {
				this.m_iconAni.node.active = true;
				this.m_iconAni.play("animation_" + this.m_name);
				this.m_iconAni.node.setSiblingIndex(10);
			}
		}
	}

	closeAllLight(){
		super.closeAllLight();
		this.m_currItem && this.m_currItem.closeLight();
		if(this.m_iconAni){
			this.m_iconAni.node.active = false
			this.m_iconAni.node.setSiblingIndex(0);
		}
		this.m_wishLight && this.m_wishLight.stop();
	}
}
