
import { _decorator, Component, Node, Sprite, SpriteFrame, v3, Animation } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot3SuperStack
 * DateTime = Thu Dec 30 2021 17:44:33 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot3SuperStack.ts
 * FileBasenameNoExtension = Slot3SuperStack
 * URL = db://assets/Slots/slot3/script/Model/Slot3SuperStack.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot3SuperStack')
export class Slot3SuperStack extends Component {
	@property(Sprite)
	private m_imgList: Sprite[] = [];

	@property(SpriteFrame)
	private m_frameList: SpriteFrame[] = [];

    setAnimation(index: number, isUp:boolean){
		this.node.scale = v3(1, isUp?-1:1, 1);
		this.node.active = true;
		this.node.getComponent(Animation).stop();
		this.node.getComponent(Animation).play();
		for(let i=0, count=this.m_imgList.length; i<count; i++){
			let sprite = this.m_imgList[i];
			sprite.spriteFrame = this.m_frameList[index];
		}
	}

	stopAnimation(){
		this.node.active = false;
	}
}
