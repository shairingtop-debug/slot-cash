
import { _decorator, Component, Node, Sprite, SpriteFrame, Label } from 'cc';
import { STAMPS_INFO_CONFIGS } from '../../res/subViews/configs/stamps_info';
import ResourcesManager from '../Controller/ResourcesManager';
import CustomTools from '../Utils/CustomTools';
import { STAMP_ITEM_INFO } from '../Utils/StampDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = RewardStampItem
 * DateTime = Sun May 22 2022 18:44:37 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = RewardStampItem.ts
 * FileBasenameNoExtension = RewardStampItem
 * URL = db://assets/Main/script/Model/RewardStampItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('RewardStampItem')
export class RewardStampItem extends Component {
	@property(Sprite)
	private m_rectImg: Sprite = null;

	@property(Sprite)
	private m_icon: Sprite = null;

	@property(Sprite)
	private m_seal: Sprite = null;

	@property(Label)
	private m_lblName: Label = null;

	@property(Node)
	private m_starNode: Node = null;

	@property(SpriteFrame)
	private m_rectFrames: SpriteFrame[] = [];

	initItem(stampInfo: STAMP_ITEM_INFO) {
		this.initUI(stampInfo);
	}

	private async initUI(stampInfo: STAMP_ITEM_INFO) {
		this.m_lblName.string = STAMPS_INFO_CONFIGS["stamp"+stampInfo.id].name;

		const stars: Node[] = [];
		const starNodes: Node[] = this.m_starNode.children;
		for (let i = 0, count = stampInfo.star; i < count; i++) {
			const starNode = starNodes[i];
			if (starNode) {
				starNode.active = true;
				stars.push(starNode);
			}
		}

		let colorIndex = 0;
		switch (stampInfo.color) {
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
		this.m_icon.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/icons/stamp${stampInfo.id}/spriteFrame`, SpriteFrame);
		if (!stampInfo['sealIndex']) {
			stampInfo['sealIndex'] = CustomTools.randomInt(1, 14);
		}
		this.m_seal.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/seals/seal${stampInfo['sealIndex']}/spriteFrame`, SpriteFrame);
		this.m_seal.node.active = true;
	}
}
