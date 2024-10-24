
import { _decorator, Component, Node, SpriteFrame, Label, Sprite } from 'cc';
import { PlatformManager } from '../Controller/platform/PlatformManager';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import CustomTools from '../Utils/CustomTools';
import { GAME_DEFINE } from '../Utils/GameDefine';
import { ShopItemInfo, ShopItemInfoData } from './ShopItemInfo';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BackShopItem
 * DateTime = Wed Mar 09 2022 14:33:25 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BackShopItem.ts
 * FileBasenameNoExtension = BackShopItem
 * URL = db://assets/Main/script/Model/BackShopItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackShopItem')
export class BackShopItem extends Component {
	@property(Label)
	private m_lblCoins: Label = null;

	@property(Label)
	private m_lblScore: Label = null;

	@property(Label)
	private m_lblVipNum: Label = null;

	@property(ShopItemInfo)
	private m_itemInfoView: ShopItemInfo = null;

	@property(Label)
	private m_lblPrice: Label = null;

	private m_productId: string = null;
	private m_goodId: string = null;

	initItem(info: ShopItemInfoData){
		this.m_productId = info.productId;
		this.m_goodId = String(info.id);
		this.m_itemInfoView.initView(info);
		this.m_lblCoins.string = CustomTools.bigNumber2Str(info.coins);
		this.m_lblScore.string = CustomTools.bigNumber2Str(info.backScore);
		this.m_lblVipNum.string = "+" + info.vip;
		this.m_lblPrice.string = "$ "+info.price;
	}

	private onClickInfo(){
		this.m_itemInfoView.showView();
	}

    private onClickBuy(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.STORE_ID_CLICK + this.m_goodId);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		PlatformManager.getInstance().buy(this.m_goodId, this.m_productId, (status: boolean, msg?: string) => {
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		});
	}

}
