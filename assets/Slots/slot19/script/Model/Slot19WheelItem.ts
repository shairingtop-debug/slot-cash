
import { _decorator, Component, Node, sp, UITransform } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot19WheelItem
 * DateTime = Fri Dec 17 2021 17:12:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot19WheelItem.ts
 * FileBasenameNoExtension = Slot19WheelItem
 * URL = db://assets/Slots/slot19/script/Model/Slot19WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot19WheelItem')
export class Slot19WheelItem extends SlotWheelItem {
	@property(sp.SkeletonData)
	private m_spDataArr: sp.SkeletonData[] = [];

	@property(sp.Skeleton)
	private m_blinkIcon: sp.Skeleton = null;

	private m_name: string = "";

	setItem(frameName: string, isBlur: boolean = true) {
		this.m_name = frameName;
		this.m_blinkIcon.skeletonData = null;
		if (frameName == "Blank") {
			this.m_icon.spriteFrame = null;
			this.m_icon.node.getComponent(UITransform).height = 40;
			return;
		}
		const frameIndex = this.findFrameIndexWithName(frameName);
		if (isBlur) {
			this.m_icon.spriteFrame = this.m_iconBlurFrames[frameIndex];
		} else {
			this.m_icon.spriteFrame = this.m_iconFrames[frameIndex];
		}
	}

	showLight() {
		this.m_blinkIcon.node.active = true;
		let name = "animation";
		switch (this.m_name) {
			case "2x":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[0];
				break;
			case "3x":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[1];
				break;
			case "Bar7":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[2];
				break;
			case "Bonus":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[3];
				name = "animation1";
				break;
			case "Cherry":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[4];
				break;
			case "DB":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[5];
				break;
			case "S7":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[6];
				break;
			case "SB":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[7];
				break;
			case "TB":
				this.m_blinkIcon.skeletonData = this.m_spDataArr[8];
				break;
		}
		setTimeout(() => {
			this.m_blinkIcon.setAnimation(0, name, true);
		});
	}

	closeLight() {
		this.m_blinkIcon.node.active = false;
		this.m_blinkIcon.skeletonData = null;
	}
}
