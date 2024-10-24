let _host_update_url = "https://spin8.shop/remote/";
if(globalThis.CC_PREVIEW) {
	_host_update_url = null;
}

export module GAME_DEFINE{
	export const RES_BUILD_TEST = true;
	export const RES_SERVER_TEST = false;
	export const RES_OFFLINE_FLAG = false;
	export const RES_COUNTRY_CODE = "91";
	export const RES_CHANNEL_CODE = "200006";
	export const RES_CHANNEL_2000 = "200000";
	export const RES_CHANNEL_2001 = "200001";
	export const RES_CHANNEL_2002 = "200002";
	export const RES_CHANNEL_2003 = "200003";
	export const RES_CHANNEL_2004 = "200004";
	export const RES_CHANNEL_2005 = "200005";
	export const RES_CHANNEL_2006 = "200006";
	export const RES_CHANNEL_2007 = "200007";
	export const RES_CHANNEL_2008 = "200008";
	export const RES_CHANNEL_2009 = "200009";
	export const RES_CHANNEL_2010 = "200010";
	export const SHOP_CHANNEL_CODE = "walletcoinpay";

	export const SERVICE_EMAIL = "guotina8@gmail.com";
	export const SERVICE_WHATSAPP = "919560626733";

	// Modify By Zack@20230515
	// export const HOT_UPDATE_URL_ROOT = _host_update_url + RES_CHANNEL_CODE + (RES_BUILD_TEST ? "Test/" : "/");
	export const HOT_UPDATE_URL_ROOT = _host_update_url;

	// Modify By Zack@20230510
	export const HALL_WS_TEST = "ws://192.168.1.7:9004";
	export const HALL_WS_DIST = "ws://spin8.shop/socket2/";
	export const HTTP_MAIN_TEST = "http://192.168.1.7:9600/api/slot/";
	export const HTTP_MAIN_DIST = "https://spin8.shop/server/api/slot/";
	export const HTTP_MAIN_URL = RES_SERVER_TEST ? HTTP_MAIN_TEST : HTTP_MAIN_DIST;
	export const HTTP_PATHS: {[name: string]: string} = {
		CHECK_VERSION: "player/check/channel/version",
		CHECK_DEVICE: "player/deviceCheck",
		LOGIN: "player/login",
		BIND_FB: "player/bindFb",
		CREATE_BUY_ORDER: "Pay/createOrder",
		VERIFY_GOOGLE_ORDER: "Pay/verifyOrder",
		FEEDBACK: "feedback/report",
		AD_SLOT_CONFIG: "ad/config",
		AD_SLOT_UNLOCK: "ad/diamond/unlock",
		AD_SLOT_REDUCE_TIME: "ad/countdown",
		AD_SLOT_SPIN: "ad/first/spin",
		AD_SLOT_SETTLE: "ad/spin/settle",
		AD_SLOT_SYMBOL_UPGRADE: "ad/game/symbol/up/level",
		PHONE_LOGIN: "player/phone/login",
		PHONE_CHANGE_PWD: "player/password/update",
		PHONE_SEND_CODE: "player/phone/code",
		PHONE_REGISTER: "player/phone/register",
		PHONE_BIND: "player/phone/change",
		BIND_INVITOR: "player/bind/invite/code",			//绑定邀请人id
		WITHDRAW_RECORD: "OutPay/getOutPaylistByPlayerId",		//提现记录
		WITHDRAW_INFO: "player/getWithdrawalCoins",				//获取提现信息
		WITHDRAW: "Pay/createOutPay",				//提现
		SAVE_PAY_INFO: "Pay/savePaymentInformation",		//保存提现信息
		PAY: "Pay/createOrderByrPay",					//支付
		PAY_UPDATE_ORDER: "Pay/updateOrder",					//更新订单状态
		FRIEND_BONUS: "player/getCoinsDepositedList",			//好友邀请界面bonus信息
		FRIEND_INVITED: "player/getCoinsInvitationList",			//好友邀请界面邀请信息
		REFERRER_URL: "referrer/add", //上传ReferrerUrl
		EVENT_ADD: "event/add",  //上传用户事件
	}

	export const APP_DOWNLOAD_URL: string = "https://play.google.com/store/apps/details?id=com.nouna.lotsaslots";

	export const WS_SERVER: {
		HALL_URL: string,
		HALL_PORT: string,
	} = {
		// Modify By Zack@20230510
		HALL_URL: RES_SERVER_TEST ? HALL_WS_TEST : HALL_WS_DIST,
		// Modify By Zack@20230510
		// HALL_PORT: "9000",
		HALL_PORT: "9003",
	}

	export enum POST_EVENT_NAME {
		EVENT_RECHARGE = "recharge",
		EVENT_RECHARGE_FIRST = "recharge_first",
		EVENT_CLICK = "_click",
		STORE_ID_CLICK = "store_click_item",
		CLICKED_REWARD_VIDEO = "clicked_reward_video",
		SHOWED_REWARD_VIDEO = "showed_reward_video",
		PIGGYBANK_ACTIVE_ENTER = "piggy_bank_active_enter",
		PIGGYBANK_ACTIVE_SURE = "piggy_bank_active_sure",
		PIGGYBANK_ACTIVE_QUIT = "piggy_bank_active_quit",
		PIGGYBANK_ENTER = "piggy_bank_enter",
		PIGGYBANK_BREAK = "piggy_bank_break",
		INVITE_CLICK = "invite_click",
		LOGIN_CLICK = "login_click",
		LOGOUT_CLICK = "logout_click",
		REGISTER_CLICK = "register_click",
		REGISTER_SUCCESS = "register_success",
		FIND_CLICK = "find_click",
		LOGIN_ENTER = "login_enter_success",
		LOBBY_ENTER = "lobby_enter_success",
		LOGIN_PHONE_CLICK = "login_phone_click",
		LOGIN_PHONE_ENTER = "login_phone_enter",
		LOGIN_PHONE_CLOSE = "login_phone_close",
		LOGIN_PHONE_CONFIRM = "login_phone_confirm",
		LOGIN_PHONE_SUCCESS = "login_phone_success",
		LOGIN_PHONE_FAILED = "login_phone_failed_",
		LOGIN_GUEST_CLICK = "login_guest_click",
		LOGIN_GUEST_SUCCESS = "login_guest_success",
		LOGIN_GUEST_FAILED = "login_guest_failed_",
		REGISTER_PHONE_ENTER = "register_phone_enter",
		REGISTER_PHONE_CLOSE = "register_phone_close",
		REGISTER_PHONE_CONFIRM = "register_phone_confirm",
		REGISTER_PHONE_SUCCESS = "register_phone_success",
		REGISTER_PHONE_FAILED = "register_phone_failed_",
		REGISTER_PHONE_ERROR = "register_phone_error_",
		REGISTER_PWD_ERROR = "register_pwd_error_",
		REGISTER_OTP_ERROR = "register_otp_error_",
		BIND_PHONE_ENTER = "bind_phone_enter",
		BIND_PHONE_CLOSE = "bind_phone_close",
		BIND_PHONE_ERROR = "bind_phone_error_",
		BIND_PWD_ERROR = "bind_pwd_error_",
		BIND_OTP_ERROR = "bind_otp_error_",
		BIND_PHONE_CONFIRM = "bind_phone_confirm",
		BIND_PHONE_SUCCESS = "bind_phone_success",
		BIND_PHONE_FAILED = "bind_phone_failed_",
		OTP_CLICK = "otp_click",
		OTP_SEND = "otp_send",
		OTP_SEND_FAILED = "otp_failed_",
		FIND_PHONE_ENTER = "find_phone_enter",
		FIND_PHONE_CLOSE = "find_phone_close",
		FIND_PHONE_CONFIRM = "find_phone_confirm",
		FIND_PHONE_SUCCESS = "find_phone_success",
		FIND_PHONE_FAILED = "find_phone_failed_",
		FIND_PHONE_ERROR = "find_phone_error_",
		FIND_PWD_ERROR = "find_pwd_error_",
		FIND_OTP_ERROR = "find_otp_error_",
		FIRST_RECHARGE_ENTER = "first_recharge_enter",
		FIRST_RECHARGE_CLOSE = "first_recharge_close",
		FIRST_RECHARGE_ERROR = "first_recharge_error",
		FIRST_RECHARGE_BUY = "first_recharge_buy",
		LOBBY_CONNECT_SUCCESS = "lobby_connect_success",
		GIFT_SHOW = "gift_show",
		GIFT_CLICK = "gift_click",
		BUTTON_BUY_CLICK = "button_buy_click_lobby",
		BUTTON_DEAL_CLICK = "button_deal_click_lobby",

		GUIDE_STEP1 = "guide_step1",		//引导步骤1送金币
		GUIDE_STEP2 = "guide_step2",		//引导步骤2在线奖励
		GUIDE_STEP3 = "guide_step3",		//引导步骤3机台进入
		CLICKED_GP_PUSHAD = "clicked_gp_pushAd",	//点击机台推送广告
		SHOWED_GP_PUSHAD = "showed_gp_pushAd",		//成功展示机台推送广告
		CLICKED_GP_PASS_UNLOCK = "clicked_gp_passUnlock",	//点击解锁通行证
		SHOWED_GP_PASS_UNLOCK = "showed_gp_passUnlock",		//成功展示通行证广告
		CLICKED_GP_VIP_UNLOCK = "clicked_gp_vipUnlock",	//点击解锁vip
		SHOWED_GP_VIP_UNLOCK = "showed_gp_vipUnlock",		//成功展示vip广告
		CLICKED_GP_SPIN_WHEEL = "clicked_gp_spinWheel",		//点击机台bigwin转盘
		SHOWED_GP_SPIN_WHEEL = "showed_gp_spinWheel",		//成功展示机台bigwin转盘
		CLICKED_GP_HOURLY_WHEEL = "clicked_gp_hourlyWheel",		//点击大厅在线转盘
		SHOWED_GP_HOURLY_WHEEL = "showed_gp_hourlyWheel",		//成功展示大厅在线转盘
		CLICKED_GP_EXCHANGE_LP = "clicked_gp_exchangeLp",		//点击看广告获取Lp
		SHOWED_GP_EXCHANGE_LP = "showed_gp_exchangeLp",		//成功展示广告获取Lp
		CLICKED_GP_ADSLOT = "clicked_gp_AdSlot",				//点击广告机台广告
		SHOWED_GP_ADSLOT = "showed_gp_AdSlot",				//成功展示广告机台广告
	}
}
