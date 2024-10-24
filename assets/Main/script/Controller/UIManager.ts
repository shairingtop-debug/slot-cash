
import { _decorator, Component, Node, find, Prefab, instantiate, Vec3 } from 'cc';
import { UICanvas } from '../View/UICanvas';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = UIManager
 * DateTime = Thu Dec 02 2021 10:04:18 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = UIManager.ts
 * FileBasenameNoExtension = UIManager
 * URL = db://assets/Main/script/Controller/UIManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

export enum VIEW_TYPE{
	SUB_VIEW = 0,
	ALERT_VIEW,
	TOP_VIEW,
	SLOT_VIEW
}

export const ALEERT_VIEW_NAME = {
	DOWNLOAD_VIEW: "DownloadAlertView",
	DEBUG_VIEW: "DebugSlotAlertView",
	SETTING_VIEW: "SettingAlertView",
	DAILY_BONUS_VIEW: "DailyBonusAlertView",
	PLAYER_INFO_VIEW: "PlayerInfoAlertView",
	VIP_INFO_VIEW: "VipInfoAlertView",
	SLOT_INFO_VIEW: "SlotInfoAlertView",
	TASK_REWARD_VIEW: "TaskRewardAlertView",
	BIG_WIN_VIEW: "BigWinView",
	NETWORK_VIEW: "NetworkAlertView",
	EXIT_VIEW: "ExitAlertView",
	SHOP_CHECK_INFO_VIEW: "ShopCheckInfoAlertView",
	ACTIVITY_VIEW: "ActivityAlertView",
	NOTICE_VIEW: "NoticeAlertView",
	EMAIL_VIEW: "EmailAlertView",
	REWARD_VIDEO_VIEW: "RewardVideoAlertView",
	REWARD_VIDEO_LP_VIEW: "RewardVideoLpAlertView",
	PRIVACY_VIEW: "PrivacyAlertView",
	REWARD_VIEW: "RewardAlertView",
	PLAYBILL_VIEW: "PlaybillAlertView",
	FEEDBACK_VIEW: "FeedbackAlertView",
	BUY_RETRY_VIEW: "BuyRetryAlertView",
	STAMPS_LIST_VIEW: "StampsListView",
	NEW_VERSION_VIEW: "NewVersionAlertView",
	DIAMOND_PASS_BUY_VIEW: "DiamondPassBuyAlertView",
	DIAMOND_PASS_UNLOCK_VIEW: "DiamondPassUnlockAlertView",
	MONTHLY_PAYMENT_VIEW: "MonthlyPaymentAlertView",
	AD_SLOT_UPGRADE_VIEW: "AdSlotUpgradeView",
	AD_SLOT_JACKPOT_INFO_VIEW: "AdSlotJackpotInfoAlertView",
	AD_SLOT_SETTLE_VIEW: "AdSlotSettleAlertView",
	OLD_PLAYER_BACK_VIEW: "OldPlayerBackAlertView",
	PHONE_LOGIN_VIEW: "PhoneLoginAlertView",
	PHONE_BIND_VIEW: "PhoneBindAlertView",
	PHONE_REGISTER_VIEW: "PhoneRegisterAlertView",
	PHONE_CHANGE_PWD_VIEW: "PhoneChangePwdAlertView",
	INVITE_FRIENDS_VIEW: "InviteFriendsAlertView",
	SERVICE_VIEW: "ServiceAlertView",
	WITHDRAW_VIEW: "WithdrawAlertView",
	WITHDRAW_BANK_VIEW: "WithdrawBankAlertView",
	WITHDRAW_RECORD_VIEW: "WithdrawRecordAlertView",
	REMOTE_LOGIN_VIEW: "RemoteLoginAlertView",
	FIRST_RECHARGE_VIEW: "FirstRechargeAlertView",
	BET_ALERT_VIEW: "BetAlertView",
	USER_BACK_ALERT_VIEW: "UserBackAlertView",
}

export const SUB_VIEW_NAME = {
	GUIDE_VIEW: "GuideView",
	PIG_BANK_VIEW: "PigBankView",
	SHOP_VIEW: "ShopView",
	TASK_VIEW: "TaskView",
	SLOT_LOADING_VIEW: "SlotLoadingView",
	SLOT_VIEW: "SlotView",
	RECONNECT_VIEW: "Processing",
	STAMP_VIEW: "StampView",
	NEWS_VIEW: "NewsView",
	COLLECT_LOTTERY_VIEW: "CollectLotteryView",
	BIGWIN_LOTTERY_VIEW: "BigwinLotteryView",
	AD_SLOT_VIEW: "AdSlotView"
}

 
@ccclass('UIManager')
export class UIManager{
    private static m_instance: UIManager = null;

	private m_uiCanvas: UICanvas = null;

	private m_slotViewRootView: Node = null;						//机台的父节点
	private m_slotView: Node = null;

	private constructor(){}

	static getInstance(): UIManager{
		if(!this.m_instance){
			this.m_instance = new UIManager();
		}
		return this.m_instance;
	}

	init(slotViewRootView: Node){
		const uiCanvas = find("UICanvas");
		if(uiCanvas){
			this.m_uiCanvas = uiCanvas.getComponent(UICanvas);
			this.m_uiCanvas.closeAllView();
		}
		this.m_slotViewRootView = slotViewRootView;
	}

	addView(viewType: VIEW_TYPE, name: string, isQueue:boolean = true, args?: any, cb?: (args?:any)=>void){
		this.m_uiCanvas && this.m_uiCanvas.showView(viewType, name, isQueue, args, cb);
	}

	addViewByPrefab(viewType: VIEW_TYPE, name: string,prefab : Prefab, isQueue:boolean = true, args?: any, cb?: (args?:any)=>void) {
		if (name && name == SUB_VIEW_NAME.RECONNECT_VIEW) {
			return;
		}
		this.m_uiCanvas && this.m_uiCanvas.showViewByPrefab(viewType,name,prefab,isQueue,args,cb);
	}

	showCoinEffect(startWorldPos: Vec3, endWorldPos?: Vec3, parent?: Node, time?: number){
		this.m_uiCanvas && this.m_uiCanvas.showCoinEffect(startWorldPos, endWorldPos, time);
	}

	addSlotView(prefab: Prefab): Node{
		const view: Node = instantiate(prefab);
		view.parent = this.m_slotViewRootView;
		this.m_slotView = view;
		return view;
	}

	//查找并关闭当前展示的子页面
	closeSubView() {
		this.m_slotView && this.m_slotView.destroy();
		this.m_slotView = null;
	}

	closeAlertView() {
		if (this.m_uiCanvas){
			this.m_uiCanvas.closeAllAlertView();
		}
	}
	
	closeView(name : string);
	closeView(viewType : number , name : string);
	closeView(viewTypeOrName: number | string, name?: string){
		if(viewTypeOrName === VIEW_TYPE.SLOT_VIEW){
			if(this.m_slotView){
				this.m_slotView && this.m_slotView.destroy();
				this.m_slotView = null;
			}
		}
		this.m_uiCanvas && this.m_uiCanvas.closeView(viewTypeOrName as any, name);
	}

	closeAllView(){
		if (this.m_slotView) {
			this.m_slotView && this.m_slotView.destroy();
			this.m_slotView = null;
		}
		this.m_uiCanvas && this.m_uiCanvas.closeAllView();
	}

	showToast(msg: string, time?: number){
		this.m_uiCanvas && this.m_uiCanvas.showToast(msg, time);
	}

	getHasViewInHall(): boolean{
		return this.m_uiCanvas && this.m_uiCanvas.getHasViewInHall();
	}
}
