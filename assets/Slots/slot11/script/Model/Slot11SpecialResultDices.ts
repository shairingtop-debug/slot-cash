
import { _decorator, Component, Node, Sprite, SpriteFrame } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11SpecialResultDices
 * DateTime = Thu Feb 24 2022 18:39:59 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11SpecialResultDices.ts
 * FileBasenameNoExtension = Slot11SpecialResultDices
 * URL = db://assets/Slots/slot11/script/Model/Slot11SpecialResultDices.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot11SpecialResultDices')
export class Slot11SpecialResultDices extends Component {
	@property(Sprite)
	private m_dice1: Sprite = null;

	@property(Sprite)
	private m_dice2: Sprite = null;

	showResult(frame1: SpriteFrame, frame2: SpriteFrame){
		this.m_dice1.spriteFrame = frame1;
		this.m_dice2.spriteFrame = frame2;
		this.m_dice1.node.active = true;
		this.m_dice2.node.active = true;
	}
}
