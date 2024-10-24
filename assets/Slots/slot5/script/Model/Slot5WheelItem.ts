
import { _decorator, Component, Node, UITransform } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot5WheelItem
 * DateTime = Mon Dec 27 2021 18:54:41 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot5WheelItem.ts
 * FileBasenameNoExtension = Slot5WheelItem
 * URL = db://assets/Slots/slot5/script/Model/Slot5WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
const WILD_NAMES: {[name:string]: number} = {
	"2x": 1,
	"5x": 2,
	"10x": 3,
	"100x": 4,
	"Wild": 5
}
 
@ccclass('Slot5WheelItem')
export class Slot5WheelItem extends SlotWheelItem {
	@property(Node)
	private m_wildAniNode: Node = null;

	@property(Node)
	private m_wildAniNodes: Node[] = [];

	@property(Node)
	private m_wildAniLightNodes: Node[] = [];

	private m_aniNode: Node = null;
	private m_aniLightNode: Node = null;

	setItem(frameName: string, isBlur: boolean = true) {
		super.setItem(frameName, isBlur);
		if (!isBlur) {
			if (WILD_NAMES[frameName]) {
				if (this.m_aniNode) this.m_aniNode.active = false;
				if (this.m_aniLightNode) this.m_aniLightNode.active = false;
				const aniIndex = WILD_NAMES[frameName] - 1;
				this.m_aniNode = this.m_wildAniNodes[aniIndex];
				this.m_aniLightNode = this.m_wildAniLightNodes[aniIndex];
				this.m_aniNode.active = true;
			}
		}
	}

	wildAni(isShow: boolean){
		this.m_wildAniNode.active = isShow;
	}

	showLight() {
		super.showLight();
		this.m_aniNode && (this.m_aniNode.active = false);
		this.m_aniLightNode && (this.m_aniLightNode.active = true);
	}

	closeLight() {
		super.closeLight();
		this.m_aniNode && (this.m_aniNode.active = true);
		this.m_aniLightNode && (this.m_aniLightNode.active = false);
	}
}
