
import { _decorator, Component, Node, Sprite, SpriteFrame, UITransform, tween, Tween, Material, dynamicAtlasManager, instantiate, assert } from 'cc';
import ConsoleLog from '../Utils/ConsoleLog';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotWheelItem
 * DateTime = Tue Dec 28 2021 10:04:28 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotWheelItem.ts
 * FileBasenameNoExtension = SlotWheelItem
 * URL = db://assets/Main/script/Model/SlotWheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SlotWheelItem')
export abstract class SlotWheelItem extends Component {
	@property(Sprite)
	protected m_icon: Sprite = null;

	@property(SpriteFrame)
	protected m_iconFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	protected m_iconBlurFrames: SpriteFrame[] = [];

	@property(Material)
	protected m_iconLightMaterial: Material = null;

	setItem(frameName: string, isBlur: boolean = true) {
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
		this.m_icon.customMaterial = null;
	}

	protected findFrameIndexWithName(frameName: string): number {
		for (let i = 0, count = this.m_iconFrames.length; i < count; i++) {
			let frame = this.m_iconFrames[i];
			if (frame.name == frameName) {
				return i;
			}
		}
		assert(false,"SlotWheelItem:findFrameIndexWithName - can not find frameName:" + frameName);
		return 0;
	}

	showLight(){
		if (!this.m_icon.spriteFrame){
			return;
		}
		this.m_icon.customMaterial = this.m_iconLightMaterial;
	}

	closeLight(){
		this.m_icon.customMaterial = null;
	}
}
