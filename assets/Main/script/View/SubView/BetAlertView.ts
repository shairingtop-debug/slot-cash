import {_decorator, Label, Prefab} from 'cc';
import {AlertView} from "./AlertView";
import {ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE} from "../../Controller/UIManager";

const {ccclass, property} = _decorator;

@ccclass('BetAlertView')
export class BetAlertView extends AlertView {
    @property(Label)
    private mText: Label = null;

    @property(Prefab)
    private mShop: Prefab = null;

    private mCount: number = 0;

    showView(args: any, cb: () => void) {
        this.mCount = 5;
        this.unscheduleAllCallbacks();
        this.showTips(this.mCount, args);
        this.schedule(() => {
            if (this.mCount <= 0) {
                this.goShop();
                return;
            }
            this.showTips(this.mCount--, args);
        }, 1, this.mCount, 0);
    }

    private showTips(ms, args) {
        if (ms >= 0) {
            if (args) {
                this.mText.string = `Raising level or become vip can unlock more slots (${ms}s)`;
            } else {
                this.mText.string = `Become VIP to bet more amounts (${ms}s)`;
            }
        }
    }

    private goShop() {
        this.unscheduleAllCallbacks();
        UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.BET_ALERT_VIEW);
        UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.mShop);
    }
}
