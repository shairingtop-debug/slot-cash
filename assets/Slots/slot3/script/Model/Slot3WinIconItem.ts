
import { _decorator, Component, Node, Sprite, SpriteFrame } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot3WinIconItem
 * DateTime = Fri May 27 2022 17:58:50 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot3WinIconItem.ts
 * FileBasenameNoExtension = Slot3WinIconItem
 * URL = db://assets/Slots/slot3/script/Model/Slot3WinIconItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot3WinIconItem')
export class Slot3WinIconItem extends Component {
    @property(Sprite)
	private m_icon: Sprite = null;

	@property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	showItem(name: string){
		const frameIndex = this.findFrameIndexWithName(name);
		this.m_icon.spriteFrame = this.m_iconFrames[frameIndex];
		this.node.active = true;
	}

	protected findFrameIndexWithName(frameName: string): number {
		for (let i = 0, count = this.m_iconFrames.length; i < count; i++) {
			let frame = this.m_iconFrames[i];
			if (frame.name == frameName) {
				return i;
			}
		}
		return 0;
	}

	hideItem(){
		this.node.active = false;
	}
}
