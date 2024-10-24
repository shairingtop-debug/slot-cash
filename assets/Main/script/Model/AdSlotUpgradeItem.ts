import { _decorator, Component, Node, Label, Toggle, Sprite, SpriteFrame } from 'cc';
import { NotificationCenter } from '../Controller/NotificationCenter';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotUpgradeItem
 * DateTime = Mon Sep 05 2022 16:51:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotUpgradeItem.ts
 * FileBasenameNoExtension = AdSlotUpgradeItem
 * URL = db://assets/Main/script/Model/AdSlotUpgradeItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
export interface SEL_ITEM_INFO{
	index: number,
	level: number,
	icon: SpriteFrame,
	name: SpriteFrame
}
 
@ccclass('AdSlotUpgradeItem')
export class AdSlotUpgradeItem extends Toggle {
    @property(Label)
	private m_lblLevel: Label = null;

	@property(Label)
	private m_lblNeed: Label = null;

	@property(Sprite)
	private m_icon: Sprite = null;

	@property(SpriteFrame)
	private m_nameFrame: SpriteFrame = null;

	private m_index: number = 0;
	private m_level: number = 1;

	initItem(index: number, level: number){
		this.m_index = index;
		this.m_level = level;
		this.m_lblLevel.string = String(level);
		this.m_lblNeed.string = String(level);
	}

	get isChecked(): boolean{
		return super.isChecked;
	}

	set isChecked(value: boolean){
		super.isChecked = value;
		const itemInfo: SEL_ITEM_INFO = {
			index: this.m_index,
			level: this.m_level,
			icon: this.m_icon.spriteFrame,
			name: this.m_nameFrame
		}
		if(value){
			NotificationCenter.getInstance().emitEvent("sel_adslot_upgrade_item", itemInfo);
		}
	}
}

/**
 * [1] Class member could be defined like this.
 * [2] Use `property` decorator if your want the member to be serializable.
 * [3] Your initialization goes here.
 * [4] Your update function goes here.
 *
 * Learn more about scripting: https://docs.cocos.com/creator/3.4/manual/zh/scripting/
 * Learn more about CCClass: https://docs.cocos.com/creator/3.4/manual/zh/scripting/decorator.html
 * Learn more about life-cycle callbacks: https://docs.cocos.com/creator/3.4/manual/zh/scripting/life-cycle-callbacks.html
 */
