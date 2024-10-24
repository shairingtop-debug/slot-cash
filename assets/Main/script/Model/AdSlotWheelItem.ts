
import { _decorator, Component, Node, Sprite, SpriteFrame, Animation } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotWheelItem
 * DateTime = Thu Sep 08 2022 17:19:59 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotWheelItem.ts
 * FileBasenameNoExtension = AdSlotWheelItem
 * URL = db://assets/Main/script/Model/AdSlotWheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('AdSlotWheelItem')
export class AdSlotWheelItem extends Component {
	@property(Sprite)
	private m_icon: Sprite = null;

	@property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	@property(Node)
	private m_rectNode: Node = null;

	@property(Animation)
	private m_stopAni: Animation = null;

	private readonly m_iconNames: string[] = ["Blue", "Red", "Purple", "Green", "Yellow", "Rabbit", "Fox", "Elk", "Coin", "Diamond"];

    updateItem(name: string){
		let iconIndex = this.m_iconNames.indexOf(name);
		if (iconIndex<0){
			iconIndex = this.m_iconNames.indexOf(name.substr(1, name.length));
			if (iconIndex < 0) {
				return;
			}
			this.m_rectNode.active = true;
		} else {
			this.m_rectNode.active = false;
		}
		this.m_icon.spriteFrame = this.m_iconFrames[iconIndex];
	}

	stopItem(){
		this.m_stopAni.play();
	}
}
