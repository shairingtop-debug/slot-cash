import { _decorator, Label, Prefab } from 'cc';
import {AlertView} from "./AlertView";
import WSManager from "../../Controller/network/WSManager";
import {SlotCommon} from "../../Controller/SlotCommon";
import {GAME_DEFINE} from "../../Utils/GameDefine";
import {NotificationCenter} from "../../Controller/NotificationCenter";
import ConsoleLog from "../../Utils/ConsoleLog";
import {ShopItemInfoData} from "../../Model/ShopItemInfo";
import {ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE} from "../../Controller/UIManager";
import CustomTools from "../../Utils/CustomTools";
import {PlatformManager} from "../../Controller/platform/PlatformManager";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

@ccclass('FirstRechargeAlertView')
export class FirstRechargeAlertView extends AlertView {
	@property({ type: Label})
	private txt: Label = null;

	@property({ type: Label})
	private txt_4: Label = null;

	@property({ type: Label})
	private txt_3: Label = null;

	@property({ type: Label})
	private txt_2: Label = null;

	@property({ type: Label})
	private txt_1: Label = null;

	@property({type: Prefab})
    private rewardAlertView: Prefab = null;

    private mShopItem: ShopItemInfoData = null;

    showView(args: any, cb: () => void) {
        HttpManager.uploadEvent(SlotCommon.EVENTS.FIRST_RECHARGE_ENTER);
        PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIRST_RECHARGE_ENTER);
        NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_INFO, this.initProductInfo.bind(this), this);
        WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_SHOP_INFO, {'code': GAME_DEFINE.SHOP_CHANNEL_CODE});
        NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, (data) => {
            PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIRST_RECHARGE_CLOSE);
            UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FIRST_RECHARGE_VIEW);
            UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.rewardAlertView, false, { coin: data['coins']});
        }, this);
    }

    private initProductInfo(productList: any){
        ConsoleLog.getInstance().info(this, `initProduct ${productList.length}`);
        for (let i = 0, count = productList.length; i<count; i++){
            const itemInfo = productList[i];
            const infoData: ShopItemInfoData = {
                id: itemInfo['goodId'],
                productId: itemInfo['productId'],
                item_type: itemInfo['type'],
                coins: itemInfo['coins']/100,
                diamond: itemInfo['diamond'],
                stamps: itemInfo['stampCount'],
                stampsMin: itemInfo['stampCountMin'],
                stampsStar: itemInfo['stampStarMin'],
                check: itemInfo['checkWin'],
                vip: itemInfo['vipPoints'],
                lp: itemInfo['lp'],
                clupPoints: null,
                price: itemInfo['price'],
                countLimit: itemInfo['countLimit'],
                timeLimit: itemInfo['timeLimit'],
                tag: itemInfo['bestSelling'],
                percent: itemInfo['discountIcon'],
                oldCoins: itemInfo['oldCoins']/100
            };

            // Modify By Zack@20230801
            const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
            let targetItem = (vipInfo.vipLevel == 1) ? 1 : 2;
            if (infoData.countLimit == targetItem) {
                this.mShopItem = infoData;
                this.initProductView();
                break;
            }
        }
    }

    private initProductView() {
        ConsoleLog.getInstance().info(this, `initProductView ${JSON.stringify(this.mShopItem)}`);
        if (this.mShopItem) {
            this.txt && (this.txt.string = `$${this.mShopItem.price}`);
            this.txt_1 && (this.txt_1.string = `Only ₹${this.mShopItem.price}`);
            this.txt_2 && (this.txt_2.string = `$${CustomTools.bigNumber2Str(this.mShopItem.coins)}`);
            this.txt_4 && (this.txt_4.string = `Total ₹${CustomTools.bigNumber2Str(this.mShopItem.coins)}`);
            this.txt_4 && (this.txt_4.string += ` = Cash ₹${CustomTools.bigNumber2Str(0|this.mShopItem.oldCoins)}`);
            this.txt_4 && (this.txt_4.string += ` + Extra Cash ₹${CustomTools.bigNumber2Str(this.mShopItem.coins - this.mShopItem.oldCoins)}`);
            // Add By Zack@20230801
            const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
            ConsoleLog.getInstance().info(this, `initProductView ${JSON.stringify(vipInfo)}`);
            if (this.mShopItem.vip >= (vipInfo.totalStars - vipInfo.currentStars)) {
                this.txt_3 && (this.txt_3.string = `+VIP${vipInfo.vipLevel}`);
            } else {
                this.txt_3 && (this.txt_3.string = `+VIP${vipInfo.vipLevel-1}`);
            }
        }
    }

    private onClickClose() {
        HttpManager.uploadEvent(SlotCommon.EVENTS.FIRST_RECHARGE_CLOSE);
        PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIRST_RECHARGE_CLOSE);
        UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.FIRST_RECHARGE_VIEW);
    }

    private onClickBuy() {
        if (!this.mShopItem) {
            PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIRST_RECHARGE_ERROR);
            return;
        }

        HttpManager.uploadEvent(SlotCommon.EVENTS.FIRST_RECHARGE_BUY);
        PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.FIRST_RECHARGE_BUY);
        UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
        HttpManager.pay(this.mShopItem.price, String(this.mShopItem.id), this.mShopItem.productId, (isSuccess: boolean, msg: string)=>{
            UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
            if (!isSuccess) {
                msg && UIManager.getInstance().showToast(msg);
                return;
            }
        });
    }

    onDestroy() {
        super.onDestroy();
        NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_INFO, this);
        NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, this);
    }
}