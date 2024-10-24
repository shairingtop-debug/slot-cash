
import { _decorator, Component, Node, Sprite, SpriteFrame, Label } from 'cc';
import { LocalConfigManager } from '../Controller/LocalConfigManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import ResourcesManager from '../Controller/ResourcesManager';
import CustomTools from '../Utils/CustomTools';
import { STAMP_ITEM_INFO } from '../Utils/StampDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampBookPageItem
 * DateTime = Wed May 11 2022 10:32:07 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampBookPageItem.ts
 * FileBasenameNoExtension = StampBookPageItem
 * URL = db://assets/Main/script/Model/StampBookPageItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampBookPageItem')
export class StampBookPageItem extends Component {
	@property(Sprite)
	private m_rectImg: Sprite = null;

	@property(Label)
	private m_lblName: Label = null;

	@property(Sprite)
	private m_icon: Sprite = null;

	@property(Node)
	private m_tagNew: Node = null;

	@property(Sprite)
	private m_seal: Sprite = null;

	@property(Node)
	private m_starNode: Node = null;

	@property(SpriteFrame)
	private m_rectFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	private m_starFrame: SpriteFrame = null;

	@property(Label)
	private m_lblTagNum: Label = null;

	private m_bookId: number = 0;
	private m_stampInfo: STAMP_ITEM_INFO = null;

    initItem(bookId: number, stampInfo: STAMP_ITEM_INFO){
		this.initUI(bookId, stampInfo);
	}

	private async initUI(bookId: number, stampInfo: STAMP_ITEM_INFO){
		this.m_bookId = bookId;
		this.m_stampInfo = stampInfo;

		this.m_lblName.string = stampInfo.name;

		const stars: Node[] = [];
		const starNodes: Node[] = this.m_starNode.children;
		for (let i = 0, count = stampInfo.star; i < count; i++) {
			const starNode = starNodes[i];
			if (starNode) {
				starNode.active = true;
				stars.push(starNode);
			}
		}

		if (stampInfo.count == 0) {
			this.m_icon.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/logos/logo${bookId}_gray/spriteFrame`, SpriteFrame);
			if (stampInfo.color == "gold") {
				this.m_rectImg.spriteFrame = this.m_rectFrames[3];
			}
			return;
		}

		if (this.m_lblTagNum){
			this.m_lblTagNum.node.parent.active = false;
			if (stampInfo.count > 1) {
				this.m_lblTagNum.string = "+" + stampInfo.count;
				this.m_lblTagNum.node.active = true;
				this.m_lblTagNum.node.parent.active = true;
			}
		}

		this.m_lblName.node.parent.getComponent(Sprite).grayscale = false;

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
		for (let i = 0, count = stars.length; i < count; i++) {
			stars[i].getComponent(Sprite).spriteFrame = this.m_starFrame;
		}

		this.m_icon.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/icons/stamp${stampInfo.id}/spriteFrame`, SpriteFrame);
		if (LocalConfigManager.getInstance().getStampIsNewById(stampInfo.id)){
			this.m_tagNew.active = true;
			this.m_tagNew.parent.active = this.m_tagNew.active;
		}
		if (!stampInfo['sealIndex']){
			stampInfo['sealIndex'] = CustomTools.randomInt(1, 14);
		}
		this.m_seal.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/seals/seal${stampInfo['sealIndex']}/spriteFrame`, SpriteFrame);
		this.m_seal.node.active = true;
	}

	private onClick(){
		NotificationCenter.getInstance().emitEvent("show_stamp_info", {bookId:this.m_bookId, stampInfo: this.m_stampInfo});
	}
}
