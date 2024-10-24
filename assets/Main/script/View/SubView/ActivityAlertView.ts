
import { _decorator, Component, Node, Label, tween, v3, AudioClip, Button } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ActivityAlertView
 * DateTime = Tue Mar 22 2022 11:03:32 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ActivityAlertView.ts
 * FileBasenameNoExtension = ActivityAlertView
 * URL = db://assets/Main/script/View/SubView/ActivityAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('ActivityAlertView')
export class ActivityAlertView extends AlertView {
	@property(Label)
	private m_lblActivityTime: Label = null;

	@property(Label)
	private m_lblCoins: Label = null;

	@property(Label)
	private m_lblPrice: Label = null;

	@property(Label)
	private m_lblOldReward: Label = null;

	@property(AudioClip)
	private m_bigShowClip: AudioClip = null;

	@property(Button)
	private m_btnBuy: Button = null;

	private m_productId: string = null;
	private m_goodId: string = null;
	private m_activityTime: number = 0;

	showView(args: any, cb: () => void) {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.GIFT_SHOW);
	}

	start(){
		AudioManager.getInstance().playSound(this.m_bigShowClip);
	}

	onLoad(){
		super.onLoad();

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ACTIVITY_INFO, (data: any) => {
			// { "productId": "1001", "coins": 2500000, "price": 1.99, "discount": 900, "goodId": "1001", "countDown": 10743 }
			this.unscheduleAllCallbacks();
			this.m_activityTime = Number(data['countDown']);
			this.m_goodId = data['goodId'];
			this.m_productId = data['productId'];

			const coins = Number(data['coins']);
			const price = data['price'];
			const discount = Number(data['discount']) / 100 + 1;
			this.m_lblCoins.string = CustomTools.bigNumber2Str(coins);
			this.m_lblPrice.string = String(price);
			this.m_lblOldReward.string = CustomTools.bigNumber2Str(Math.floor(coins/discount));
			if (this.m_activityTime <= 0) {
				return;
			}
			this.timeCountDown();

			this.m_lblCoins.node.parent.scale = v3(0, 0, 1);
			this.m_lblPrice.node.parent.scale = v3(0, 0, 1);
			this.m_lblOldReward.node.parent.scale = v3(0.5, 0.5, 1);
			this.m_lblCoins.node.parent.active = true;
			tween(this.m_lblCoins.node.parent).delay(0.1).to(0.2, { scale: v3(1, 1, 1) }).start();
			tween(this.m_lblOldReward.node.parent).delay(0.3).call(()=>{
				this.m_lblOldReward.node.parent.active = true;
			}).to(0.2, { scale: v3(1, 1, 1) }).start();
			tween(this.m_lblPrice.node.parent).delay(0.5).call(() => {
				this.m_lblPrice.node.parent.active = true;
			}).to(0.2, { scale: v3(1, 1, 1) }).start();
			tween(this.m_lblActivityTime.node.parent).delay(0.6).to(0.2, {scale: v3(1, 1, 1)}).start();

			this.m_btnBuy.interactable = true;
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, (data)=>{
			UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, false, { coin: data['coins'],  stamps: data['stampList']});
		}, this);

		this.scheduleOnce(()=>{
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_ACTIVITY);
		}, 0.35);
	}

	private timeCountDown() {
		this.m_activityTime--;
		if (this.m_activityTime <= 0) {
			this.onClickClose();
			return;
		}
		this.m_lblActivityTime.string = CustomTools.secondFormat(this.m_activityTime);
		this.scheduleOnce(this.timeCountDown.bind(this), 1);
	}

	private onClickBuy(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.GIFT_CLICK);
		PlatformManager.getInstance().buy(this.m_goodId, this.m_productId, (status: boolean, msg?: string) => {
			this.onClickClose();
		});
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.ACTIVITY_VIEW);
	}
   
	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ACTIVITY_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, this);
	}
}
