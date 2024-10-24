
import { _decorator, Component, Node, sp } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot13WheelItem
 * DateTime = Fri Dec 17 2021 17:12:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot13WheelItem.ts
 * FileBasenameNoExtension = Slot13WheelItem
 * URL = db://assets/Slots/slot13/script/Model/Slot13WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot13WheelItem')
export class Slot13WheelItem extends SlotWheelItem {
	@property(sp.Skeleton)
	private m_bonusAni: sp.Skeleton = null;
	setItem(frameName: string, isBlur: boolean = true){
		super.setItem(frameName, isBlur);
	}

	showLight() {
		super.showLight();
	}

	closeLight() {
		super.closeLight();
		this.m_icon.node.active = true;
		this.m_bonusAni.clearTracks();
		this.m_bonusAni.node.active = false;
	}

	playBonusAni(){
		this.m_icon.node.active = false;
		this.m_bonusAni.node.active = true;
		this.m_bonusAni.setAnimation(0, "chufa", true);
		// this.m_bonusAni.addAnimation(0, "duang", false);
		// this.m_bonusAni.addAnimation(0, "daiji", true);
	}
}
