
import { _decorator, Component, Node, UITransform } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot1WheelItem
 * DateTime = Fri Dec 17 2021 17:12:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot1WheelItem.ts
 * FileBasenameNoExtension = Slot1WheelItem
 * URL = db://assets/Slots/slot1/script/Model/Slot1WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot1WheelItem')
export class Slot1WheelItem extends SlotWheelItem {
	showLight(){
		super.showLight();
	}

	closeLight(){
		super.closeLight();
	}
}
