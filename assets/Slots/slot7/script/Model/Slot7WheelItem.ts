
import { _decorator, Component, Node, UITransform, sp } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot7WheelItem
 * DateTime = Fri Dec 17 2021 17:12:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot7WheelItem.ts
 * FileBasenameNoExtension = Slot7WheelItem
 * URL = db://assets/Slots/slot7/script/Model/Slot7WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot7WheelItem')
export class Slot7WheelItem extends SlotWheelItem {
	@property(sp.SkeletonData)
	private m_spDataArr: sp.SkeletonData[] = [];

	@property(sp.Skeleton)
	private m_blinkIcon: sp.Skeleton = null;

	readonly m_specialNames: string[] = ["2x", "3x", "Bonus"];
	private m_name: string = "";

	setItem(frameName: string, isBlur: boolean = true) {
		this.m_name = frameName;
		super.setItem(frameName, isBlur);
	}

	showLight() {
		super.showLight();
		if (this.m_specialNames.indexOf(this.m_name) < 0) {
			return;
		}
		this.m_blinkIcon.node.active = true;
		switch (this.m_name) {
			case "2x":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[0];
				break;
			case "3x":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[1];
				break;
			case "Bonus":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[2];
				break;
		}
		setTimeout(() => {
			this.m_blinkIcon.setAnimation(0, "animation", true);
		});
	}

	closeLight() {
		super.closeLight();
		this.m_blinkIcon.node.active = false;
	}
}
