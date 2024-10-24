
import { _decorator, Component, Node, UITransform, sp } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11WheelItem
 * DateTime = Fri Dec 17 2021 17:12:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11WheelItem.ts
 * FileBasenameNoExtension = Slot11WheelItem
 * URL = db://assets/Slots/slot11/script/Model/Slot11WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot11WheelItem')
export class Slot11WheelItem extends SlotWheelItem {
	@property(sp.Skeleton)
	private m_bonusSpin: sp.Skeleton = null;

	showBonus() {
		if (this.m_bonusSpin){
			this.m_bonusSpin.node.active = true;
			this.m_icon.node.active = false;
			this.m_bonusSpin.setAnimation(0, "animation1", true);
		}
	}

	closeLight(){
		super.closeLight();
		if (this.m_bonusSpin) {
			this.m_bonusSpin.node.active = false;
			this.m_icon.node.active = true;
		}
	}
}
