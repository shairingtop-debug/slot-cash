
import { _decorator, Label, Prefab } from 'cc';
import {AlertView} from "./AlertView";
import {ALEERT_VIEW_NAME, UIManager, VIEW_TYPE} from "../../Controller/UIManager";
import WSManager from "../../Controller/network/WSManager";
import {SlotCommon} from "../../Controller/SlotCommon";
import CustomTools from "../../Utils/CustomTools";
import {NotificationCenter} from "../../Controller/NotificationCenter";
import ConsoleLog from "../../Utils/ConsoleLog";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

@ccclass('UserBackAlertView')
export class UserBackAlertView extends AlertView {
    @property(Label)
    private mCoin: Label = null;

    @property(Label)
    private mText: Label = null;

    @property(Prefab)
    private mReward: Prefab = null;

    onLoad() {
        super.onLoad();
        NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS_RESULT, (coins: number)=>{
            ConsoleLog.getInstance().info(this, JSON.stringify(coins));
            let coinsShow = CustomTools.bigNumber2Str(coins/100);
            UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.USER_BACK_ALERT_VIEW);
            UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.mReward, false, { coin: coins });
            WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
        }, this)
    }

    onDestroy() {
        super.onDestroy();
        NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS_RESULT, this);
    }

    showView(args: any, cb: () => void) {
        if (args) {
            let coins = args['coins'] | 0;
            let rate = args['rate'] | 10;
            let coinsShow = CustomTools.bigNumber2Str(coins/100);
            this.mCoin.string = coinsShow;
            if (args['bankruptcyFlag']) {
                HttpManager.uploadEvent("user_bankruptcy");
                this.mText.string = `We will give you ${rate}% of the total recharge amount as compensation for your temporary bad luck`;
            } else {
                HttpManager.uploadEvent("user_return");
                this.mText.string = `Welcome back to the game, the system will give you ${coinsShow} coins as a gift`;
            }
        }
    }

    private getCoins() {
        HttpManager.uploadEvent("user_free_coins");
        WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STORE_FREE_COINS_RECEIVE);
    }
}