
import { _decorator, Component, Node, sp } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot6WheelItem
 * DateTime = Mon Dec 27 2021 18:54:41 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot6WheelItem.ts
 * FileBasenameNoExtension = Slot6WheelItem
 * URL = db://assets/Slots/slot6/script/Model/Slot6WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot6WheelItem')
export class Slot6WheelItem extends SlotWheelItem {
	@property(sp.SkeletonData)
	private m_spDataArr: sp.SkeletonData[] = [];

	@property(sp.Skeleton)
	private m_blinkIcon: sp.Skeleton = null;

	readonly m_specialNames: string[] = ["MidWild", "1x", "3x", "5x"];
	private m_name: string = "";

	setItem(frameName: string, isBlur: boolean = true) {
		this.m_name = frameName;
		super.setItem(frameName, isBlur);
	}

	showLight(){
		if (this.m_specialNames.indexOf(this.m_name)<0){
			super.showLight();
			return;
		}
		this.m_blinkIcon.node.active = true;
		switch (this.m_name){
			case "MidWild":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[0];
				break;
			case "1x":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[1];
				break;
			case "3x":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[2];
				break;
			case "5x":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[3];
				break;
		}
		setTimeout(() => {
			this.m_blinkIcon.setAnimation(0, "animation", true);
		});
	}

	closeLight(){
		super.closeLight();
		this.m_blinkIcon.node.active = false;
	}
}
