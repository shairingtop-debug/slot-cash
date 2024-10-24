
import { _decorator, Node, v3, tween, Label, Button, Sprite, ParticleSystem, AudioClip, Animation } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { SubView } from './SubView';
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = PigBankView
 * DateTime = Tue Dec 07 2021 09:56:32 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PigBankView.ts
 * FileBasenameNoExtension = PigBankView
 * URL = db://assets/Main/script/View/SubView/PigBankView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('PigBankView')
export class PigBankView extends SubView {
	@property(Node)
	private m_infoView: Node = null;

	@property(Node)
	private m_tipsView: Node = null;

	@property(Label)
	private m_lblBreak: Label = null;

	@property(Label)
	private m_lblHammer: Label = null;

	@property(Label)
	private m_lblCoins: Label = null;

	@property(Button)
	private m_btnOpen: Button = null;

	@property(ParticleSystem)
	private m_coinEffect: ParticleSystem = null;

	@property(AudioClip)
	private m_coinClip: AudioClip = null;

	@property(Animation)
	private m_hammerAni: Animation = null;

	@property(Label)
	private m_lblPrice: Label = null;

	@property(Label)
	private m_lblMax: Label = null;

	private m_hammerCount: number = 0;

	private m_pigCoin: number = 0;
	private m_pigMax: number = 0;
	private m_showCoin: number = 0;
	private m_price: number = 0;
	private m_goodId: string = "";
	private m_productId: string = "";

	showView(args: any, cb: () => void) {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.PIGGYBANK_ENTER);
		HttpManager.uploadEvent(SlotCommon.EVENTS.PIGGY_ENTER);
	}

	onLoad(){
		super.onLoad();
		this.initTopCoinNode();
		// Add By Zack@20230802
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, () => {
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PIGGY_INFO);
			this.initButtonStatus();
		}, this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PIGGY_INFO, (data: any) => {
			ConsoleLog.getInstance().info(this, JSON.stringify(data));
			// {"propsItem":{"productId":"1","price":1.99,"num":1,"name":"hammer","goodId":"1"},"coins":1000,"awards":0,"hammers":0},
			const propsItem = data['propsItem'];
			if(propsItem){
				this.m_showCoin = propsItem['coins']/100;
				this.m_price = propsItem['price'];
				this.m_lblPrice.string = `$${this.m_price}`;
				this.m_productId = propsItem["productId"];
				this.m_goodId = propsItem["goodId"];
			}
			const coins = Number(data['coins']);
			const awards = Number(data['awards']);
			const max = Number(data['rebateValue']);

			// Modify By Zack@20230802
			this.m_pigCoin = coins;
			this.m_pigMax = max;
			this.initButtonStatus();
			// const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
			// if (vipInfo.vipLevel > 1) {
			// 	this.m_btnOpen.interactable = coins > 0;
			// 	this.m_btnOpen.getComponent(Sprite).grayscale = coins == 0;
			// 	this.m_btnOpen.getComponentInChildren(Sprite).grayscale = coins == 0;
			// 	this.m_lblMax.string = CustomTools.bigNumber2Str(max);
			// 	this.m_lblCoins.string = CustomTools.bigNumber2Str(coins);
			// } else {
			// 	this.m_btnOpen.interactable = true;
			// 	this.m_btnOpen.getComponent(Sprite).grayscale = false;
			// 	this.m_btnOpen.getComponentInChildren(Sprite).grayscale = false;
			// 	this.m_lblMax.string = CustomTools.bigNumber2Str(this.m_showCoin);
			// 	this.m_lblCoins.string = CustomTools.bigNumber2Str(this.m_showCoin);
			// }

			// this.m_hammerCount = Number(data['hammers']);
			// this.m_lblHammer.string = "x" + this.m_hammerCount;

			if (awards != 0){
				this.showCoinCollect(this.m_lblCoins.node.worldPosition);
				return;
			}

			this.m_lblMax.node.active = true;
			this.m_lblCoins.node.active = true;
			this.m_lblHammer.node.active = true;
			this.m_lblCoins.node.scale = v3(0, 0, 1);
			this.m_lblHammer.node.scale = v3(0, 0, 1);
			tween(this.m_lblCoins.node).delay(0.1).to(0.2, { scale: v3(1, 1, 1) }).start();
			tween(this.m_lblHammer.node).delay(0.1).to(0.2, { scale: v3(1, 1, 1) }).start();
		}, this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PIGGY_OPEN_RESULT, () => {
			
		}, this);

		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PIGGY_INFO);

		this.scheduleOnce(this.showCoinEffect.bind(this), 0.8);
		this.m_hammerAni.on(Animation.EventType.LASTFRAME, ()=>{
			this.scheduleOnce(this.showCoinEffect.bind(this), 0.8);
		}, this)
	}

	private initButtonStatus() {
		const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
		ConsoleLog.getInstance().info(this, JSON.stringify(vipInfo));
		if (vipInfo.vipLevel > 1) {
			this.m_hammerCount = 1;
			this.m_lblBreak.string = "BREAK";
			this.m_lblMax.string = CustomTools.bigNumber2Str(this.m_pigMax);
			this.m_lblCoins.string = CustomTools.bigNumber2Str(this.m_pigCoin);
			this.m_btnOpen.interactable = this.m_pigCoin > 0;
			this.m_btnOpen.getComponent(Sprite).grayscale = this.m_pigCoin == 0;
			this.m_btnOpen.getComponentInChildren(Sprite).grayscale = this.m_pigCoin == 0;
		} else {
			this.m_hammerCount = 0;
			this.m_lblBreak.string = "ACTIVE";
			this.m_lblMax.string = CustomTools.bigNumber2Str(this.m_showCoin);
			this.m_lblCoins.string = CustomTools.bigNumber2Str(this.m_showCoin);
			this.m_btnOpen.interactable = true;
			this.m_btnOpen.getComponent(Sprite).grayscale = false;
			this.m_btnOpen.getComponentInChildren(Sprite).grayscale = false;
		}
	}

	private showCoinEffect(){
		AudioManager.getInstance().playSound(this.m_coinClip);
		this.m_coinEffect.play();
	}

    private onClickClose(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.PIGGY_CLOSE);
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.PIG_BANK_VIEW);
	}

	private onClickInfo(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.PIGGY_HELP);
		const infoView = this.m_infoView.getChildByName("view");
		infoView.scale = v3(0.4, 0.4, 1);
		this.m_infoView.active = true;
		tween(infoView).to(0.2, { scale: v3(1, 1, 1) }, { easing: "backOut" }).start();
	}

	private onClickInfoClose(){
		this.m_infoView.active = false;
	}

	private onClickBreak(){
		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PIGGY_OPEN);
		// PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.PIGGYBANK_BREAK);
		if(this.m_hammerCount>0){
			this.m_btnOpen.interactable = false;
			this.m_btnOpen.getComponent(Sprite).grayscale = true;
			this.m_btnOpen.getComponentInChildren(Sprite).grayscale = true;
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PIGGY_OPEN);
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.PIGGYBANK_BREAK);
			HttpManager.uploadEvent(SlotCommon.EVENTS.PIGGY_BREAK);
			return;
		}
		HttpManager.uploadEvent(SlotCommon.EVENTS.PIGGY_ACTIVE);
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.PIGGYBANK_ACTIVE_ENTER);
		const tipsView = this.m_tipsView.getChildByName("view");
		tipsView.scale = v3(0.4, 0.4, 1);
		this.m_tipsView.active = true;
		tween(tipsView).to(0.2, { scale: v3(1, 1, 1) }, { easing: "backOut" }).start();
	}

	private onClickTipsSure(){
		// PlatformManager.getInstance().buy(this.m_goodId, this.m_productId, (status: boolean, msg?: string) => {
		// 	if (status) {
		// 		ConsoleLog.getInstance().info(this, "购买成功！");
		// 		this.m_hammerCount = 1;
		// 		this.m_tipsView.active = false;
		// 		this.onClickBreak();
		// 	}
		// });
		this.m_tipsView.active = false;
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.PIGGYBANK_ACTIVE_SURE);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		HttpManager.uploadEvent(SlotCommon.EVENTS.PIGGY_ACTIVE_SURE);
		HttpManager.pay(this.m_price, this.m_goodId, this.m_productId, (isSuccess: boolean, msg: string)=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if (!isSuccess) {
				msg && UIManager.getInstance().showToast(msg);
				return;
			}
		});
	}

	private onClickTipsNotNow(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.PIGGY_ACTIVE_BACK);
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.PIGGYBANK_ACTIVE_QUIT);
		this.m_tipsView.active = false;
	}

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PIGGY_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PIGGY_OPEN_RESULT, this);
	}
}
