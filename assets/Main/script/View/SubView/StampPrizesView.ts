
import { _decorator, Component, Node, Prefab, instantiate, Label } from 'cc';
import { StampPrizesItem } from '../../Model/StampPrizesItem';
import CustomTools from '../../Utils/CustomTools';
import { StampDefine, STAMP_BOOK_INFO } from '../../Utils/StampDefine';
import { StampSubExtends } from './StampSubExtends';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampPrizesView
 * DateTime = Thu May 05 2022 18:48:42 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampPrizesView.ts
 * FileBasenameNoExtension = StampPrizesView
 * URL = db://assets/Main/script/View/SubView/StampPrizesView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampPrizesView')
export class StampPrizesView extends StampSubExtends {
	@property(Prefab)
	private m_itemPrefab: Prefab = null;

	@property(Node)
	private m_content: Node = null;

	@property(Label)
	private m_lblRewardCoins: Label = null;

	onLoad(){
		let rewardCoins: number = 0;
		for (let key in StampDefine.StampData.STAMP_BOOK_INFO_LIST) {
			const bookInfo: STAMP_BOOK_INFO = StampDefine.StampData.STAMP_BOOK_INFO_LIST[key];
			const itemNode = instantiate(this.m_itemPrefab);
			itemNode.getComponent(StampPrizesItem).initItem(bookInfo.id, bookInfo.rewardCoin, bookInfo.rewardLp);
			itemNode.parent = this.m_content;
			rewardCoins+= bookInfo.rewardCoin;
		}
		this.m_lblRewardCoins.string = CustomTools.bigNumber2Str(rewardCoins);
	}
}
