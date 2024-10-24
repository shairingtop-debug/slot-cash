
import { _decorator, Component, Node, Label, Sprite, SpriteFrame } from 'cc';
import ResourcesManager from '../Controller/ResourcesManager';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampPrizesItem
 * DateTime = Thu May 05 2022 15:28:20 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampPrizesItem.ts
 * FileBasenameNoExtension = StampPrizesItem
 * URL = db://assets/Main/script/Model/StampPrizesItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampPrizesItem')
export class StampPrizesItem extends Component {
    @property(Label)
	private m_lblCoin: Label = null;

	@property(Sprite)
	private m_bg: Sprite = null;

	@property(Sprite)
	private m_logoImg: Sprite = null;

	@property(SpriteFrame)
	private m_bgFrames: SpriteFrame[] = [];

	async initItem(id: number, coinNum: number, lpNum: number) {
		this.m_lblCoin.string = CustomTools.bigNumber2Short(coinNum);

		this.m_bg.spriteFrame = this.m_bgFrames[id % 7];
		this.m_logoImg.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/logos/logo${id}/spriteFrame`, SpriteFrame);
	}
}
