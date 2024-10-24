
import { _decorator, Component, Node, Sprite, Label, SpriteFrame, v3, tween, Prefab } from 'cc';
import { STAMPS_INFO_CONFIGS } from '../../res/subViews/configs/stamps_info';
import ResourcesManager from '../Controller/ResourcesManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampHistroyItem
 * DateTime = Thu May 05 2022 19:57:17 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampHistroyItem.ts
 * FileBasenameNoExtension = StampHistroyItem
 * URL = db://assets/Main/script/Model/StampHistroyItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
export interface STAMP_HISTROY_INFO {
	id: number,
	star: number,
	time: string,
	source: string			//来源, exchange, guide, level up, purchase, spin
}
 
@ccclass('StampHistroyItem')
export class StampHistroyItem extends Component {
	@property(Sprite)
	private m_icon: Sprite = null;

	@property(Sprite)
	private m_rectImg: Sprite = null;

	@property(Node)
	private m_starNode: Node = null;

	@property(SpriteFrame)
	private m_rectFrames: SpriteFrame[] = [];

	@property(Label)
	private m_lblName: Label = null;

	@property(Label)
	private m_lblTime: Label = null;

	@property(Label)
	private m_lblSource: Label = null;

	async initItem(index: number, info: STAMP_HISTROY_INFO) {
		const stampConfig = STAMPS_INFO_CONFIGS['stamp' + info.id];
		this.m_lblName.string = stampConfig.name;
		this.m_lblTime.string = info.time;
		this.m_lblSource.string = info.source;
		this.m_icon.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/icons/stamp${info.id}/spriteFrame`, SpriteFrame);
		let colorIndex = 0;
		switch (stampConfig.color) {
			case "white":
				colorIndex = 0;
				break;
			case "blue":
				colorIndex = 1;
				break;
			case "purple":
				colorIndex = 2;
				break;
			case "gold":
				colorIndex = 3;
				break;
		}
		this.m_rectImg.spriteFrame = this.m_rectFrames[colorIndex];
		const starNodes = this.m_starNode.children;
		for(let i=0, count=info.star; i<count; i++){
			starNodes[i] && (starNodes[i].active = true);
		}

		this.node.position = v3(-2000, this.node.position.y);
		tween(this.node).delay(index*0.1).by(0.3, {position:v3(2000, 0)}, {easing: "backOut"}).start();
	}
}
