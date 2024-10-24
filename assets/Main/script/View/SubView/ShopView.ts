
import { _decorator, Component, Node, ScrollView, Prefab, instantiate, Label, Vec3, tween, Sprite, SpriteFrame } from 'cc';
import { LocalConfigManager } from '../../Controller/LocalConfigManager';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { ShopItem } from '../../Model/ShopItem';
import { ShopItemInfoData } from '../../Model/ShopItemInfo';
import CustomTools from '../../Utils/CustomTools';
import { SubView } from './SubView';
import {GAME_DEFINE} from "../../Utils/GameDefine";
import ConsoleLog from "../../Utils/ConsoleLog";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ShopView
 * DateTime = Thu Jan 13 2022 13:57:40 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ShopView.ts
 * FileBasenameNoExtension = ShopView
 * URL = db://assets/Main/script/View/SubView/ShopView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('ShopView')
export class ShopView extends SubView {
	@property({ type: Prefab, displayName:'' })
	private rewardAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private shopCheckInfoAlertView: Prefab = null;

	@property(ScrollView)
	private m_listView: ScrollView = null;

	@property(Prefab)
	private m_shopItemPrefab: Prefab = null;

	// @property(Label)
	// private m_lblFreeCoins: Label = null;

	// @property(Node)
	// private m_btnFreeCoins: Node = null;

	// @property(Node)
	// private m_activityNode: Node = null;

	// @property(Node)
	// private m_bonusTipNode = null;

	@property(Label)
	private m_lblVipBen: Label = null;

	@property(Label)
	private m_lblVipName: Label = null;

	@property(Node)
	private m_vipNode: Node = null;

	@property(Sprite)
	private m_vipIcon: Sprite = null;

	@property(SpriteFrame)
	private m_vipFrames: SpriteFrame[] = [];

	private m_coinsNum: number = 0;

	showView(args: any, cb: () => void) {
		HttpManager.uploadEvent(SlotCommon.EVENTS.SHOP_ENTER);
		const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
		if (!vipInfo) {
			NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this.updateVip.bind(this), this);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_VIP_INFO);
		} else {
			this.updateVip(vipInfo);
		}
	}

	private updateVip(vipInfo: SlotCommon.VIP_INFO){
		const vipLevel = (vipInfo && vipInfo.vipLevel) ? vipInfo.vipLevel : 1;
		if(vipLevel==0){
			return;
		}
		const vipBenefitsShow = SlotCommon.HallConfig.VIP_INFO_DATA.vipBenefitsShow;
		this.m_lblVipName.string = SlotCommon.HallConfig.VIP_NAMES[vipLevel-1];
		this.m_lblVipBen.string = `BENEFITS ${(vipBenefitsShow > 1) ? Math.floor(vipBenefitsShow*100-100) : 0}%`;
		this.m_vipIcon.spriteFrame = this.m_vipFrames[vipLevel-1];
		this.m_vipNode.active = true;
	}

	onLoad(){
		super.onLoad();

		this.initTopCoinNode();

		this.m_coinsNum = SlotCommon.HallConfig.USER_INFO_DATA.coins;

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_INFO, this.initShop.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, (data) => {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.rewardAlertView, false, { coin: data['coins'], stamps: data['stampList'], diamond: data['diamonds']}, ()=>{
				this.showCoinCollect();
				const coinsNum = SlotCommon.HallConfig.USER_INFO_DATA.coins;
				let isShort: boolean = false;
				if (coinsNum.toString().length > 9) {
					isShort = true;
				}
				CustomTools.updateLabelNum(this.m_lblUserCoins, this.m_coinsNum, coinsNum, 3, isShort);
				this.m_coinsNum = coinsNum;

				// if (data['type'] == "Gift") {
				// 	this.m_activityNode.active = false;
				// }
			});
		}, this);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_SHOP_INFO, {'code': GAME_DEFINE.SHOP_CHANNEL_CODE});

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS, (coinsNum: number) => {
		// 	this.m_bonusTipNode.active = coinsNum && coinsNum != 0;
		// 	this.m_lblFreeCoins.string = String(coinsNum || 0);
		// 	if (!LocalConfigManager.getInstance().isGuideFreeCoin()) {
		// 		return;
		// 	}
		// 	this.m_btnFreeCoins.active = coinsNum && coinsNum!=0;
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS_RESULT, (coinsNum: number) => {
		// 	if(coinsNum && coinsNum != 0){
		// 		this.showCoinCollect(this.m_btnFreeCoins.getChildByName("icon_free").worldPosition);
		// 		this.m_btnFreeCoins.active = false;
		// 	}
		// 	WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		// }, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, (coinsNum: number) => {
			let isShort: boolean = false;
			if (coinsNum.toString().length > 9) {
				isShort = true;
			}
			CustomTools.updateLabelNum(this.m_lblUserCoins, this.m_coinsNum, coinsNum, 3, isShort);
			this.m_coinsNum = coinsNum;
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ACTIVITY_INFO, (data: any) => {
			// const time = Number(data['countDown']);
			// this.m_activityNode.scale = Vec3.ZERO;
			// this.m_activityNode.active = time > 0;
			// tween(this.m_activityNode).to(0.2, { scale: Vec3.ONE }, { easing: "backOut" }).start();
		}, this);

		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_ACTIVITY);
		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STORE_FREE_COINS);
	}

	private initShop(infoList: any){
		ConsoleLog.getInstance().info(this, `initShop ${infoList.length}`);
		for (let i = 0, count = infoList.length; i<count; i++){
			const info = infoList[i];
			const infoData: ShopItemInfoData = {
				id: info['goodId'],
				productId: info['productId'],
				item_type: info['type'],
				coins: info['coins']/100,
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
				percent: info['discountIcon'],
				oldCoins: info['oldCoins']
			};
			// Modify By Zack@20230704
			if (infoData.countLimit != -1) {
				continue;
			}
			const item = instantiate(this.m_shopItemPrefab);
			item.getComponent(ShopItem).initItem(infoData);
			item.parent = this.m_listView.content;
		}

		this.m_listView.scrollToRight(0.01, false);
		this.scheduleOnce(() => {
			// Modify By Zack@20230717
			// this.m_listView.scrollToLeft(1.5, true);
			this.m_listView.scrollToPercentHorizontal(0.65, 1.0, true);
		}, 0.1);
	}

	private onClickClose() {
		HttpManager.uploadEvent(SlotCommon.EVENTS.SHOP_CLOSE);
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW);
	}

	private onClickChickIn(){
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SHOP_CHECK_INFO_VIEW, this.shopCheckInfoAlertView);
	}

	// private onClickActivity(){
	// 	UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.ACTIVITY_VIEW);
	// }

	// private onClickFreeCoins(){
	// 	WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STORE_FREE_COINS_RECEIVE);
	// }

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ACTIVITY_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this);
	}
}
