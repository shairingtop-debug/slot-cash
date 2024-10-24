
import { _decorator, Component, Node, Sprite, Label, SpriteFrame } from 'cc';
import { NotificationCenter } from '../Controller/NotificationCenter';
import ResourcesManager from '../Controller/ResourcesManager';
import CustomTools from '../Utils/CustomTools';
import { StampDefine, STAMP_ITEM_INFO } from '../Utils/StampDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampWildExchangeStampItem
 * DateTime = Tue May 24 2022 21:15:20 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampWildExchangeStampItem.ts
 * FileBasenameNoExtension = StampWildExchangeStampItem
 * URL = db://assets/Main/script/Model/StampWildExchangeStampItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampWildExchangeStampItem')
export class StampWildExchangeStampItem extends Component {
	@property(Sprite)
	private m_rectImg: Sprite = null;

	@property(Label)
	private m_lblName: Label = null;

	@property(Sprite)
	private m_icon: Sprite = null;

	@property(Sprite)
	private m_seal: Sprite = null;

	@property(Node)
	private m_starNode: Node = null;

	@property(SpriteFrame)
	private m_rectFrames: SpriteFrame[] = [];

	@property(Node)
	private m_haveCoverNode: Node = null;

	@property(Node)
	private m_selectedCoverNode: Node = null;

	private m_stampId: number = -1;
	private m_count: number = 0;

	onLoad(){
		NotificationCenter.getInstance().onEvent("stamp_wild_exchange_dont_have", (isShowAll: boolean)=>{
			if(this.m_count>0){
				this.m_haveCoverNode.active = isShowAll;
			}
		}, this);
	}

	async initItem(stampInfo: STAMP_ITEM_INFO){
		this.m_stampId = stampInfo.id;
		this.m_count = stampInfo.count;

		this.m_lblName.string = stampInfo.name;

		const starNodes: Node[] = this.m_starNode.children;
		for (let i = 0, count = stampInfo.star; i < count; i++) {
			const starNode = starNodes[i];
			if (starNode) {
				starNode.active = true;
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

		this.m_icon.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/icons/stamp${stampInfo.id}/spriteFrame`, SpriteFrame);
		if (!stampInfo['sealIndex']) {
			stampInfo['sealIndex'] = CustomTools.randomInt(1, 14);
		}
		this.m_seal.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/seals/seal${stampInfo['sealIndex']}/spriteFrame`, SpriteFrame);
		this.m_seal.node.active = true;

		if (this.m_count > 0) {
			this.m_haveCoverNode.active = StampDefine.StampData.IS_SHOW_ALL_STAMPS;
		}
	}

	private onClickItem(){
		if(this.m_haveCoverNode.active){
			return;
		}
		this.showSelected(true);
		NotificationCenter.getInstance().emitEvent("stamp_wild_exchange_selected", this.m_stampId);
	}

	private showSelected(isSelected: boolean){
		this.m_selectedCoverNode.active = isSelected;
	}

	onEnable(){
		if (this.m_count > 0) {
			this.m_haveCoverNode.active = StampDefine.StampData.IS_SHOW_ALL_STAMPS;
		}
		this.showSelected(false);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("stamp_wild_exchange_dont_have", this);
	}
}
