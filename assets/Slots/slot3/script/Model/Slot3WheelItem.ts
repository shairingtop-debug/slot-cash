
import { _decorator, Component, Node, UITransform, Material } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot3WheelItem
 * DateTime = Mon Dec 27 2021 18:54:41 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot3WheelItem.ts
 * FileBasenameNoExtension = Slot3WheelItem
 * URL = db://assets/Slots/slot3/script/Model/Slot3WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot3WheelItem')
export class Slot3WheelItem extends SlotWheelItem {
	@property(Material)
	private m_iconBlickMaterial: Material = null;

	setBlack(){
		this.m_icon.customMaterial = this.m_iconBlickMaterial;
	}

	showLight() {
		super.showLight();
	}

	closeLight() {
		super.closeLight();
	}
}
