
import { _decorator, Component, Node, instantiate, Prefab, ScrollView } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { BackShopItem } from '../../Model/BackShopItem';
import { ShopItemInfoData } from '../../Model/ShopItemInfo';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BackShopView
 * DateTime = Wed Sep 28 2022 22:54:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BackShopView.ts
 * FileBasenameNoExtension = BackShopView
 * URL = db://assets/Main/script/View/SubView/BackShopView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackShopView')
export class BackShopView extends Component {
	@property(Prefab)
	private m_itemPrefab: Prefab = null;

	@property(ScrollView)
	private m_listView: ScrollView = null;

	updateView(infoList: any) {
		this.m_listView.content.destroyAllChildren();
		for (let i = 0, count = infoList.length; i < count; i++) {
			const info = infoList[i];
			const infoData: ShopItemInfoData = {
				id: info['goodId'],
				productId: info['productId'],
				item_type: info['type'],
				coins: info['coins'],
				diamond: info['diamond'],
				stamps: info['stampCount'],
				stampsMin: info['stampCountMin'],
				stampsStar: info['stampStarMin'],
				check: info['checkWin'],
				vip: info['vipPoints'],
				lp: info['lp'],
				clupPoints: null,
				price: info['price'],
				countLimit: info['countLimit'],
				timeLimit: info['timeLimit'],
				tag: info['bestSelling'],
				backScore: info['backPassPts']
			};
			const item = instantiate(this.m_itemPrefab);
			item.getComponent(BackShopItem).initItem(infoData);
			item.parent = this.m_listView.content;
		}

		this.m_listView.scrollToRight(0.01, false);
		this.scheduleOnce(() => {
			this.m_listView.scrollToLeft(1.5, true);
		}, 0.1);
	}
}
