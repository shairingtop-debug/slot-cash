
import { _decorator, Component, Node, SpriteFrame, Label, Sprite } from 'cc';
import { HttpManager } from '../Controller/network/HttpManager';
import { PlatformManager } from '../Controller/platform/PlatformManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import ConsoleLog from '../Utils/ConsoleLog';
import CustomTools from '../Utils/CustomTools';
import { GAME_DEFINE } from '../Utils/GameDefine';
import { ShopItemInfo, ShopItemInfoData } from './ShopItemInfo';
import {SlotCommon} from "../Controller/SlotCommon";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ShopItem
 * DateTime = Wed Mar 09 2022 14:33:25 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ShopItem.ts
 * FileBasenameNoExtension = ShopItem
 * URL = db://assets/Main/script/Model/ShopItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('ShopItem')
export class ShopItem extends Component {
	@property(Sprite)
	private m_logo: Sprite = null;

	@property(SpriteFrame)
	private m_logoFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	private m_diamondFrames: SpriteFrame[] = [];

	@property(Label)
	private m_lblCurrReward: Label = null;

	@property(Label)
	private m_lblOldReward: Label = null;

	// @property(Label)
	// private m_lblCheckNum: Label = null;

	@property(Label)
	private m_lblVipNum: Label = null;

	// @property(Label)
	// private m_lblLpNum: Label = null;

	@property(ShopItemInfo)
	private m_itemInfoView: ShopItemInfo = null;

	@property(Label)
	private m_lblPrice: Label = null;

	@property(Node)
	private m_bestNode: Node = null;

	@property(Node)
	private m_mostNode: Node = null;

	@property(Label)
	private m_lblPercent: Label = null;

	private m_productId: string = null;
	private m_goodId: string = null;
	private m_amount: number = 0;

	initItem(info: ShopItemInfoData){
		this.m_productId = info.productId;
		this.m_goodId = String(info.id);
		this.m_itemInfoView.initView(info);
		this.m_lblPercent.string = (0|info.percent)+"%"
		this.m_amount = info.price;
		let logoIndex = Math.floor(info.id%10)-1;
		logoIndex >= this.m_logoFrames.length && (logoIndex = this.m_logoFrames.length-1);
		if(info.coins != 0){
			this.m_logo.spriteFrame = this.m_logoFrames[logoIndex];
			this.m_lblCurrReward.string = CustomTools.bigNumber2Str(info.coins);
			this.m_lblOldReward.string = CustomTools.bigNumber2Str(0|info.oldCoins/100);
		} else {
			// Delete By Zack@20230613
			// this.m_logo.spriteFrame = this.m_diamondFrames[logoIndex];
			// this.m_lblCurrReward.string = CustomTools.bigNumber2Str(info.diamond);
			// this.m_lblOldReward.string = CustomTools.bigNumber2Str(Math.floor(info.diamond / 2));
		}
		// this.m_lblCheckNum.string = "+"+info.check;
		this.m_lblVipNum.string = "+" + info.vip;
		// this.m_lblLpNum.string = "+" + info.lp;
		this.m_lblPrice.string = "$ "+info.price;
		if(info.tag == 1){
			this.m_bestNode.active = true;
		} else if(info.tag == 2){
			this.m_mostNode.active = true;
		}
	}

	private onClickInfo(){
		this.m_itemInfoView.showView();
	}

    private onClickBuy(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.SHOP_BUY + this.m_amount);
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.STORE_ID_CLICK + this.m_goodId);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// PlatformManager.getInstance().buy(this.m_goodId, this.m_productId, (status: boolean, msg?: string) => {
		// 	UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// });
		HttpManager.pay(this.m_amount, this.m_goodId, this.m_productId, (isSuccess: boolean, msg: string)=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if (!isSuccess) {
				msg && UIManager.getInstance().showToast(msg);
			}
		});
	}

}
