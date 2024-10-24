/**
 * Predefined variables
 * Name = SlotCommon
 * DateTime = Fri Nov 26 2021 16:33:09 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotCommon.ts
 * FileBasenameNoExtension = SlotCommon
 * URL = db://assets/Main/script/Controller/SlotCommon.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
export namespace SlotCommon {
	export interface HALL_SLOT_INFO{
		machineCode: number,
		url: string,
		is_fav?: boolean,
		is_unlock?: boolean,
		machineVipLevel?: number,
		machineOpenLevel?: number,
		jackpot?: number,
		displayState?: number	//1无 2新机台  3热门
	}

	export interface CHECK_IN_INFO {
		countDown: number,
		curDay: number,
		todayIsReceived: boolean,
		checkinList: { awardCoins: number, dayIndex: number }[]
	}

	export interface EMAIL_MSG_DATA{
		replyTime: string,
		msgType: number,
		awards?: number,
		replyId: string,
		replyStatus: number,
		replyContent: string
	}

	export enum EMAIL_TYPE {
		NORMAL = 1,			//文字
		COINS,				//金币
		LP,					//LP
		COIN_LP,			//金币和LP
		HAMMER,				//锤子
		DIAMOND,			//钻石
	}

	export enum EMAIL_STATUS {
		READED = 1,
		NEW,
		DELETE
	}

	// 通行证奖励信息
	export interface PASS_REWARD_INFO {
		freeId: string,					//免费奖励id
		payId: string,					//付费奖励id
		level: number, 					//奖励等级
		isLock: boolean, 				//是否锁住
		isReceivePay: boolean, 			//是否已领取付费奖励
		isReceiveFree: boolean, 		//是否已领取免费奖励
		freeType: number,				//免费奖励类型：1金币  2邮票 3LP
		freeWorth: number,				//免费奖励数量
		payType: number, 				//付费奖励类型：1金币  2邮票 3LP
		payWorth: number,				//付费奖励数量
		isBuyBase: boolean,				//是否已购买基础版通行证
		isBuyHigh: boolean				//是否已购买高级版通行证
	}

	//通行证列表
	export interface PASS_SEASON_INFO {
		isUnlock: boolean,				//是否已解锁通行证功能
		season: number,					//第几赛季
		passLevel: number,				//玩家通行证等级
		currExp: number,				//当前进度
		targetExp: number,				//目标进度
		isBuyBase: boolean,				//是否已购买基础版通行证
		isBuyHigh: boolean				//是否已购买高级版通行证
		day: number,					//赛季剩余天数
		basePrice: string,				//基础通行证价格
		baseProductId: string,			//基础通行证商品id
		highPrice: string,				//高级通行证价格
		highProductId: string,			//高级通行证商品id
		rewardList: PASS_REWARD_INFO[]	//奖励列表
	}

	export class HallConfig{
		static IS_B: boolean = false;
		static GAME_RES_VERSION: string = "1.0.0";
		static USER_INFO_DATA: USER_INFO = {
			coins: 0,
			diamond: 0,
			level: 1,
			adSlotTime: 0,
			pigbankMax: 0,
		}
		static CHECK_IN_DATA: CHECK_IN_INFO = null;
		static ONLINE_REWARD_INFO: { time: number, times: number, max: number, isAd: boolean } = null;

		static SLOT_IS_LOADING: boolean = false;

		static IS_SHOW_NEWS: boolean = false;

		static CURR_TASK_INFO: {
			taskId: number,
			process: number,
			description: string
		} = null;

		static VIP_INFO_DATA: VIP_INFO = null;

		static EMAIL_LIST: { [id: string]: EMAIL_MSG_DATA} = null;

		static ONLINE_LOTTERY_CONFIG: {code: number, reward: number}[] = [];
		static BIGWIN_LOTTERY_CONFIG: { code: number, times: number }[] = [];
		static DIAMOND_PASS_CONFIG: PASS_SEASON_INFO = null;

		static VIP_NAMES: string[] = [
			"NON-VIP",
			"BRONZE",
			"SILVER",
			"GOLD",
			"PLATINUM",
			"DIAMOND"
		];

		static PUSH_AD_REWARD_COINS: number = 0;
	}

	export interface VIP_INFO{
		"lockFlag": boolean, "vipLevel": number, "vipBenefitsShow": number, "totalStars": number, "currentStars": number
	};

	export interface TASK_INFO{
		award_coin: number,			//完成后奖励金币数，如果没有则设为0
		award_pts: number,			//完成后奖励vip积分数，如果没有则设为0
		award_diamond: number,		//完成后奖励钻石数，如果没有则设为0
		percent: number,			//进度[0~1]|[0~100]
		is_received: boolean,		//是否已领取
		target: string				//任务目标
	}

	export interface REWARD_TYPE {
		id?: number,
		coinNum: number,
		ptsNum: number
	}





	export class SlotConfig{
		static SPIN_BTN_ENABLE: boolean = true;
		static SLOT_IS_RUNNING: boolean = false;		//老虎机是否为滚动状态
		static IS_AUTO_SPIN: boolean = false;			//是否为自动Spin
		static AUTO_STOP_TIME: number = 0.5;			//每个滚轮自动停止的时间
		static WISH_STOP_TIME: number = 6;			//wish特效持续时间
		static WHEEL_SPEED: number = 0.055;				//滚轮滚动速度
		static AUTO_SPIN_TIME: number = 1;				//长按spin按钮开启自动模式的时间
		static AUTO_SPIN_INTERVAL: number = 0.6;		//自动spin时间间隔
		static WHEEL_CONFIGS: string[][] = null;
		static WHEEL_NORMAL_CONFIGS: string[][] = null;
		static WHEEL_SPECIAL_CONFIGS: string[][] = null;

		static BIG_WIN_TIME: number = 10;

		static IS_SPECIAL: boolean = false;

		static BET_DATA: BET_INFO = {
			"bet": 100,
			"step": 1,
			"maxStep": 10,
			"maxBet": 0
		}

		static JACKPOT_DATA: JACKPOT_INFO[] = null;
		static SPECIAL_LIST: { "symbol": string, "useFlag": boolean, "symbolTimes"?: number }[] = null;
	}

	export interface BET_INFO {
		"bet": number,
		"step": number,
		"maxStep": number,
		"maxBet": number
	}

	export interface JACKPOT_INFO {
		"min": number,
		"max": number,
		"start": number,
		"id": number,
		"time": number
	}

	export interface MsgType {
		'cmd': number,
		'data': Object
	}
	export class MsgBuff {
		static DecodeMsg(msgStr: string): MsgType {
			// var newString = msgStr.replace(/\"coins\":(\d+)/, '"coins": "$1"');
			const msgObj = JSON.parse(msgStr);
			const msgData: MsgType = {
				cmd: msgObj['command'],
				data: msgObj['value']
			}
			return msgData;
		}

		static EncodeMsg(cmd: number, data: Object) {
			const msgData = {
				command: cmd,
			};
			for(let key in data){
				msgData[key] = data[key];
			}
			return JSON.stringify(msgData);
		}
	}

	export enum HALL_CMD{
		HEARTBEAT = 1000000,				//心跳
		SC_LOBBY_CONFIG = 1000004,			//机台列表信息
		SC_CHECKIN = 1000005,				//7日签到信息
		CS_CHECKIN = 1000006,				//客户端签到命令
		SC_USER_INFO = 1000011,				//用户信息,需要立即刷新		
		SC_USER_INFO_TOP = 1000012,			//用户信息,需要延迟刷新

		SC_TASK_NEW = 1000013,				//有新的任务可以领取消息
		CS_TASK_DAILY = 1000014,			//客户端获取每日任务列表
		SC_TASK_DAILY = 1000015,			//服务器返回每日任务列表
		CS_TASK_WEEKLY = 1000016,			//客户端获取每周任务列表
		SC_TASK_WEEKLY = 1000017,			//服务器返回每周任务列表
		CS_TASK_RECEIVE = 1000018,			//领取任务奖励
		SC_TASK_RECEIVE_RESP = 1000019,		//领取任务奖励结果
		SC_CHECKIN_RESULT = 1000020,		//服务端返回签到结果
		CS_LOBBY_CONFIG = 1000022,			//机台列表信息

		CS_ONLINE_REWARD_COLLECT = 1000027,	//领取在线奖励
		SC_ONLINE_REWARD_RESULT = 1000028,	//在线奖励领取结果
		SC_ONLINE_REWARD_TIME = 1000029,	//在线奖励倒计时时间

		CS_PIGGY_INFO = 1000030,			//获取存钱罐信息
		SC_PIGGY_INFO = 1000031,			//服务端返回存钱罐信息
		CS_PIGGY_OPEN = 1000032,			//打开存钱罐

		SC_TASK_UPDATE = 1000033,			//任务进度更新

		CS_SHOP_INFO = 1000034,				//获取商店列表信息
		SC_SHOP_INFO = 1000035,				//商店列表信息
		CS_AD_COMPLETE = 1000036,			//广告观看完毕
		SC_AD_REWARD = 1000037,				//广告观看奖励下发
		SC_BUY_RESULT = 1000038,			//购买商品成功后奖励发放

		CS_GET_ACTIVITY = 1000039,			//获取活动信息
		SC_ACTIVITY_INFO = 1000040,			//服务端返回活动信息

		CS_GET_COINS = 1000041,				//获取金币数
		SC_COINS = 1000042,					//服务端返回用户金币数

		CS_STORE_FREE_COINS = 1000043,		//客户端请求商店免费金币信息
		SC_STORE_FREE_COINS = 1000044,		//服务端下发商店免费金币信息
		CS_STORE_FREE_COINS_RECEIVE = 1000045,		//客户端领取商店免费金币
		SC_STORE_FREE_COINS_RECEIVE = 1000046,		//服务端下发商店免费金币领取结果

		CS_STAMP_INFO = 1000047,		//获取邮票列表
		SC_STAMP_INFO = 1000048,		//服务端下发邮票列表
		SC_GET_NEW_STAMPS = 1000049,	//获得新邮票
		CS_STAMP_HISTROY = 1000050,		//邮票历史记录
		SC_STAMP_HISTROY = 1000051,		//邮票历史记录下发
		CS_STAMP_BUY = 1000052,			//邮票购买
		SC_STAMP_BUY = 1000053,			//邮票购买结果
		CS_ALBUM_EXCHANGE = 1000054,	//集邮册集齐后兑换奖励
		SC_ALBUM_EXCHANGE = 1000055,	//集邮册集齐后兑换奖励结果

		SC_NEW_EMAIL = 1000057,				//收到新邮件（废弃)
		CS_EMAIL_LIST = 1000058,			//请求邮件列表
		SC_EMAIL_LIST = 1000059,			//收到邮件列表
		CS_EMAIL_READED = 1000060,			//通知服务端邮件已读
		CS_EMAIL_DELETE = 1000061,			//通知服务端删除邮件
		SC_EMAIL_REWARD = 1000062,			//邮件奖励领取结果
		CS_EMAIL_REWARD_ALL = 1000063,		//领取所有邮件奖励
		CS_AD_COINS = 1000064,				//获取激励视频广告金币数
		SC_AD_COINS = 1000065,				//返回激励视频广告金币数

		SC_TOUCH_WHEEL = 1000073,			//服务端下发是否触发BigWin转盘
		CS_WHEEL_WIN = 1000074,				//客户端请求BigWin转盘配置信息
		SC_WHEEL_WIN = 1000076,				//服务端下发BigWin转盘配置信息
		CS_WHEEL_WIN_SPIN = 1000078,		//客户端请求BigWin转盘结果
		SC_WHEEL_WIN_SPIN = 1000086,		//服务端下发BigWin转盘结果

		CS_WHEEL_HOURLY = 1000075,			//客户端请求在线奖励轮盘配置
		SC_WHEEL_HOURLY = 1000077,			//服务端下发在线奖励轮盘配置
		CS_WHEEL_HOURLY_SPIN = 1000079,		//客户端请求在线奖励转盘结果
		SC_WHEEL_HOURLY_SPIN = 1000087,		//服务端下发在线奖励转盘结果

		CS_AD_LP = 1000080,					//客户端请求看广告可获得的lp奖励
		SC_AD_LP = 1000081,					//服务端下发看广告可获得的lp奖励
		CS_AD_LP_RECEIVE = 1000082,			//客户端请求领取广告lp
		SC_AD_LP_RECEIVE = 1000083,			//服务端下发领取广告lp结果

		CS_PASS_REWARD_RECEIVED = 1000071,		//客户端请求领取通行证奖励信息
		SC_PASS_REWARD_RECEIVED = 1000072,		//服务端下发领取通行证奖励信息状态
		CS_PASS = 1000069,						//客户端请求通行证信息
		SC_PASS = 1000070,						//服务器下发通行证信息
		CS_PASS_AD_FINISH = 1000090,			//看完广告后解锁通行证功能

		CS_VIP_INFO = 1000084,					//客户端请求玩家vip信息
		SC_VIP_INFO = 1000085,					//服务器下发玩家vip信息
		CS_VIP_AD = 1000088,					//看完广告解锁VIP模块


		//机台内广告推送相关
		CS_PUSH_AD_REWARD = 1000091,			//客户端请求看广告应得奖励
		SC_PUSH_AD_REWARD = 1000092,			//服务端下发看广告应得奖励
		CS_PUSH_AD_REWARD_FINISH = 1000093,		//客户端请求领取已经看完广告应得奖励
		SC_PUSH_AD_REWARD_FINISH = 1000094,		//服务端下发领取已经看完广告应得奖励状态

		CS_HAS_MONTHLY_PAYMENT = 1000095,		//客户端请求是否展示30天免费奖励领
		SC_HAS_MONTHLY_PAYMENT = 1000096,		//服务端下发是否展示30天免费奖励商品信息

		CS_DIAMOND = 1000107,					//客户端请求钻石数量
		SC_DIAMOND = 1000108,					//服务端端返回钻石数量

		CS_GET_NEWS_REWARD = 1000097, 			//客户端领取公共奖励
		SC_GET_NEWS_REWARD = 1000098,			//服务端领取公共奖励
		CS_NEWS_REWARD_INFO = 1000099,			//客户端请求公告奖励详情
		SC_NEWS_REWARD_INFO = 1000100,			//服务端请求公告奖励详情

		CS_DAILY_INFO = 1000101,				//签到信息
		SC_DAILY_INFO = 1000102,				//签到信息
		CS_RECEIVE_DAILY_BOX = 1000111,			//领取签到宝箱
		SC_RECEIVE_DAILY_BOX = 1000112,			//领取签到宝箱

		CS_BACK_TASK = 1000114, 				//请求回流任务配置
		SC_BACK_TASK = 1000115, 				//返回回流任务配置
		CS_BACK_TASK_RECEIVE = 1000109, 		//领取回流任务奖励
		SC_BACK_TASK_RECEIVE = 1000110,			//服务端返回领取回流任务奖励结果

		CS_IS_BACK_PLAYER = 1000200,		//客户端请求玩家是否为回流玩家
		SC_IS_BACK_PLAYER = 1000201,		//服务端端返回玩家是否为回流玩家

		CS_BACK_DAILY_BONUS_INFO = 1000103,		//客户端请求回流签到信息
		SC_BACK_DAILY_BONUS_INFO = 1000104,		//服务端返回回流签到信息
		CS_BACK_DAILY_BONUS_REWARD = 1000105,	//客户端请求领取签到奖励
		SC_BACK_DAILY_BONUS_REWARD = 1000106,	//服务端返回回流签到奖励领取结果哦

		CS_BACK_PASS_INFO = 1000116,			//客户端请求回流通行证信息
		SC_BACK_PASS_INFO = 1000117,			//服务端返回回流通行证信息
		CS_BACK_PASS_REWARD = 1000118,			//客户端请求领取回流通行证奖励
		SC_BACK_PASS_REWARD = 1000119,			//服务端返回领取回流通行证奖励结果

		CS_BACK_SHOP_INFO = 1000203,			//客户端请求回流商城列表
		SC_BACK_SHOP_INFO = 1000204,			//服务端返回回流商城列表

		SC_REMOTE_LOGIN = 1000206,				//服务端通知异地登陆
	}
	
	export enum SLOT_CMD{
		HEARTBEAT = 1000000,				//心跳
		SC_MACHINE_CONFIG = 1000001,		//机器配置
		CS_MACHINE_SPIN = 1000002,			//客户端SPIN消息
		SC_MACHINE_SPIN = 1000003,			//服务器下发玩家SPIN结果
		BET_PLUS = 1000008,					//用户增加押注
		BET_MINUS = 1000009,				//用户减小信息
		SC_BET_INFO = 1000010,				//用户押注信息
		SC_JACKPOT = 1000021,				//Jackpot数值信息

		CS_TAKE_OFFER = 1000023,			//机台7特殊玩法获取奖励
		SC_TAKE_OFFER = 1000024,			//机台7特殊玩法获取奖励的结果
		CS_TRY_AGAIN = 1000025,				//机台7特殊玩法重试
		SC_TRY_AGAIN = 1000026,				//机台7特殊玩法重试结果

		CS_SLOT16_R_COIN = 10000116,			//机台16特殊玩法
		SC_SLOT16_COIN_RESULT = 10000117,
	}

	export enum SLOT_NOTIFICATION_NAME{
		SPIN_ERROR = "spin_error",											//Spin出错
		SPIN_RESULT = "spin_result",											//Spin结果信息
		START_SLOT = "start_slot",												//开始滚动
		STOP_SLOT = "stop_slot",												//所有滚轮停止滚动
		STOP_WHEEL = "stop_wheel",												//停止某个滚轮
		UPDATE_BET_NUM = "update_bet_num",										//更新BET数值
		UPDATE_WIN_NUM = "update_win_num",										//更新奖励数值
		SHOW_SPIN_RESULT_COMPLETE = "show_spin_result_complete",				//展示中奖结果结束
		UPDATE_JACKPOT = "update_jackpot",										//更新jackpot
		UPDATE_BET_LOCK_NODE = "update_bet_lock_node",							//更新锁住bet时面板上的内容
		SHOW_SHOP_VIEW = "show_shop_view",										//显示商店
		SHOW_FIRST_RECHARGE = "show_first_recharge",							//显示首充

		SPECIAL_TRY_AGAIN_RESULT = "special_lottey_result",					//机台7特殊玩法摇奖结果
		SPECIAL_TAKE_RESULT = "special_take_result",						//机台7特殊玩法摇奖结算结果

		CLOSE_AUTO_SPIN = "close_auto_spin",								//关闭auto spin

		SPECIAL_LIST = "special_list",										//机台13特殊玩法item列表

		SLOT16_SPECIAL_COIN_RESULT = "slot16_speical_coin_result",			//机台16特殊玩法硬币结果
	}

	export enum HALL_NOTIFICATION_NAME{
		CREATE_GUIDE_SLOT = "create_guide_slot",
		SLOT_READY = "slot_ready",
		UPDATE_SLOT_LIST = "update_slot_list",
		UPDATE_USER_INFO = "update_user_info",
		UPDATE_USER_LEVEL = "update_user_level",
		UPDATE_LEVEL = "update_level",
		UPDATE_COIN = "update_coin",
		UPDATE_DIAMOND = "update_diamond",
		UPDATE_BANK_STATUS = "update_bank_status",
		SHOW_BET_ALERT_VIEW = "show_bet_alert_view",									//下注提示
		SHOW_NETWORK_VIEW = "show_network_view",										//网络异常
		SHOW_SLOT_VIEW = "show_slot_view",												//展示机台
		SHOW_AD_SLOT_VIEW = "show_ad_slot_view",										//展示广告机台
		CLOSE_SLOT_VIEW = "close_slot_view",											//关闭机台
		CONNECT_HALL_SERVER_SUCCESS = "connect_hall_server_success",					//连接大厅服务器成功
		CONNECT_SLOT_SERVER_SUCCESS = "connect_slot_server_success",					//连接机台服务器成功
		ON_RECV_TASK_DAILY = "on_recv_task_daily",										//每日任务信息
		ON_RECV_TASK_WEEKLY = "on_recv_task_weekly",									//周任务信息
		ON_RECV_TASK_RECEIVE_RESULT = "on_recv_task_receive_result",					//任务奖励领取结果
		ON_RECV_DIAMOND_PASS = "on_recv_diamond_pass",									//通行证信息
		ON_RECV_DIAMOND_PASS_REWARD = "on_recv_diamond_pass_reward",					//领取通行证奖励结果
		ON_RECV_ONLINE_REWARD_TIME = "on_recv_online_reward_time",						//在线时长奖励倒计时
		ON_RECV_ONLINE_REWARD_RECVIVE_RESULT = "on_recv_online_reward_recvive_time",	//在线奖励领取结果
		ON_RECV_CHECKIN_RESULT = "on_recv_checkin_result",								//签到结果
		ON_RECV_PIGGY_INFO = "on_recv_piggy_info",										//存钱罐信息
		ON_RECV_PIGGY_OPEN_RESULT = "on_recv_piggy_open_result",						//存钱罐打开结果
		ON_RECV_SHOP_INFO = "on_reecv_shop_info",										//商店信息
		ON_RECV_TASK_UPDATE = "on_recv_task_update",									//任务进度更新
		ON_RECV_HEAD_IMG = "on_recv_head_img",											//更新头像
		ON_RECV_ACTIVITY_INFO = "on_recv_activity_info",								//活动信息
		ON_RECV_BUY_RESULT = "on_recv_buy_result",										//购买结果
		SHOW_SUB_VIEW = "show_sub_view",												//打开子界面
		SHOW_ALERT_VIEW = "show_alert_view",											//打开弹窗
		ON_RECV_SHOP_FREE_COINS = "on_recv_shop_free_coins",							//收到商店免费金币信息
		ON_RECV_SHOP_FREE_COINS_RESULT = "on_recv_shop_free_coins_result",				//收到商店免费金币领取结果信息
		ON_RECV_STAMP_LIST_INFO = "on_recv_stamp_list_info",							//收到邮票列表
		ON_RECV_STAMP_HISTROY_LIST = "on_recv_stamp_histroy_list",						//收到邮票历史记录列表
		ON_RECV_NEW_STAMPS = "on_recv_new_stamps",										//获得新邮票
		UPDATE_STAMP_STATUS = "update_stamp_status",									//更新邮票状态
		UPDATE_STAMPS_UI = "update_stamps_ui",											//更新邮票界面ui
		ON_RECV_ALBUM_EXCHANGE_RESULT = "on_recv_album_exchange_result",				//集齐邮票兑换奖励结果
		ON_RECV_EMAIL_LIST = "on_recv_email_list",										//收到邮件列表
		ON_RECV_NEW_EMAIL = "on_recv_new_email",										//收到新邮件
		ON_RECV_EMAIL_REWARD = "on_recv_email_reward",									//领取邮件奖励结果
		ON_RECV_EMAIL_DELETE = "on_recv_email_delete",									//收到删除邮件结果
		ON_RECV_VIDEO_AD_REWARD = "on_recv_video_ad_reeward",							//激励视频可获得金币奖励数量
		ON_RECV_VIDEO_AD_LP_REWARD = "on_recv_video_ad_lp_reeward",						//激励视频可获得lp奖励数量
		ON_RECV_VIDEO_AD_LP_REWARD_RESULT = "on_recv_video_ad_lp_reeward_result",		//激励视频领取lp奖励结果

		ON_RECV_ONLINE_LOTTERY_CONFIG = "on_recv_online_lottery_config",				//在线奖励轮盘配置信息
		ON_RECV_ONLINE_LOTTERY_RESULT = "on_recv_online_lottery_result",				//在线奖励轮盘结果

		ON_RECV_BIGWIN_LOTTERY_CONFIG = "on_recv_bigwin_lottery_config",				//bigwin轮盘配置信息
		ON_RECV_BIGWIN_LOTTERY_RESULT = "on_recv_online_lottery_result",				//bigwin轮盘结果

		ON_RECV_VIP_INFO = "on_recv_vip_info",											//vip详情

		ON_RECV_PUSH_AD_REWARD = "on_recv_push_ad_reward",								//收到推送广告奖励金额
		ON_RECV_PUSH_AD_REWARD_RESULT = "on_recv_push_ad_reward_result",				//收到推送广告奖励金额领取的结果

		ON_RECV_HAS_MONTHLY_PAYMENT = "on_recv_has_monthly_payment",					//收到玩家需要显示30天奖励弹窗的消息

		ON_RECV_NEWS_REWARD_INFO = "on_recv_news_reward_info",
		ON_RECV_NEWS_REWARD = "on_recv_news_reward",

		ON_RECV_DAILY_BONUS_INFO = "on_recv_daily_bonus_info",							//收到七日签到信息
		ON_RECV_DAILY_BOX_REWARD = "on_recv_daily_box_reward",							//七日签到宝箱奖励领取结果

		ON_RECV_BACK_TASK_INFO = "on_recv_back_task_info",								//收到回流任务信息
		ON_RECV_BACK_TASK_REWARD = "on_recv_back_task_reward",							//收到回流任务奖励
		ON_RECV_BACK_TASK_COMPLETE = "on_recv_back_task_complete",						//收到回流任务完成的消息
		ON_RECV_BACK_INFO = "on_recv_back_info",										//收到玩家回流状态信息
		ON_RECV_BACK_DAILY_BONUS_INFO = "on_recv_back_daily_bonus_info",				//收到回流签到信息
		ON_RECV_BACK_DAILY_BONUS_REWARD = "on_recv_back_daily_bonus_reward",			//收到回流签到奖励
		ON_RECV_BACK_PASS_INFO = "on_recv_back_pass_info",								//收到回流通行证信息
		ON_RECV_BACK_PASS_REWARD = "on_recv_back_pass_reward",							//收到回流通行证信息
		ON_RECV_BACK_SHOP_INFO = "on_recv_back_shop_view",								//收到回流商城列表信息

		ON_RECV_ADSLOT_TIME = "on_recv_adslot_time",									//收到广告机台倒计时时间

		ON_RECV_REMOTE_LOGIN = "on_recv_remote_login",									//被顶号了
		ON_RECV_PHONE_BIND = "on_recv_phone_bind",										//手机号已绑定
	}

	export interface USER_INFO{
		coins: number,
		diamond: number,
		level: number,
		exp_percent?: number,
		bank_is_full?: boolean,
		adSlotTime?: number,
		pigbankMax?: number
	}

	export interface SPIN_RESULT_DATA{
		total_coin: number,
		win_coin: number,
		multiple: number,		//奖励倍数
		exp: number,
		level: number,
		bank_is_full: boolean,
		wheels: number[],
		enter_special: boolean,		//是否进入特殊玩法
		special_info: number[],		//特殊玩法信息
		symbolTimesList?: { "symbol": string, "useFlag": boolean }[],	//机台13使用的2x信息
		isOpenLottery: boolean,				//是否打开转盘
		lotteryPrice: number,				//转盘价格
		energyWheels? : number[], //slot12 wheel获得的能量值
		lockWheels? : boolean[],//slot12 wheel是否锁定
		batUpdateList?: { "batTimes": number, "index": number, "newBatFlag": boolean }[],		//机台22使用的蝙蝠更新信息,newBatFlag----true为新增蝙蝠，false为在原来蝙蝠上增加倍数
		winLines?: number[][],											//机台22使用的中奖线下标数组
	}

	export enum EVENTS {
		REGISTER_GUEST_SUCCESS = "reg_guest_success",
		REGISTER_PHONE_SUCCESS = "reg_phone_success",
		LOGIN_GUEST_SUCCESS = "login_guest_success",
		LOGIN_PHONE_SUCCESS = "login_phone_success",
		LOGIN_AUTO_SUCCESS = "login_auto_success",
		DAILY_ENTER = "daily_enter",
		DAILY_BONUS = "daily_bonus",
		DAILY_CLOSE = "daily_close",

		PIGGY_ENTER = "piggy_enter",
		PIGGY_CLOSE = "piggy_close",
		PIGGY_HELP = "piggy_help",
		PIGGY_BREAK = "piggy_break",
		PIGGY_ACTIVE = "piggy_active",
		PIGGY_ACTIVE_SURE = "piggy_active_sure",
		PIGGY_ACTIVE_BACK = "piggy_active_back",

		HALL_ENTER = "hall_enter",
		HALL_CLICK_DAILY = "hall_clk_daily",
		HALL_CLICK_WITHDRAW = "hall_clk_withdraw",
		HALL_CLICK_BIND = "hall_clk_bind",
		HALL_CLICK_VIP = "hall_clk_vip",
		HALL_CLICK_BUY = "hall_clk_buy",
		HALL_CLICK_LIVE = "hall_clk_live",
		HALL_CLICK_INBOX = "hall_clk_inbox",
		HALL_CLICK_HEAD = "hall_clk_head",
		HALL_CLICK_LEVEL = "hall_clk_level",
		HALL_CLICK_SERVICE = "hall_clk_service",
		HALL_CLICK_PIGGY = "hall_clk_piggy",
		HALL_CLICK_MENU = "hall_clk_menu",
		HALL_CLICK_LOGOUT = "hall_clk_logout",
		HALL_SOCKET_CONNECTED = "hall_socket_connected",
		HALL_SOCKET_CLOSE = "hall_socket_close",
		HALL_SOCKET_ERROR = "hall_socket_error",

		VIP_ENTER = "vip_enter",
		VIP_CLOSE = "vip_close",
		FIRST_RECHARGE_ENTER = "first_recharge_enter",
		FIRST_RECHARGE_CLOSE = "first_recharge_close",
		FIRST_RECHARGE_BUY = "first_recharge_buy",

		SHOP_ENTER = "shop_enter",
		SHOP_CLOSE = "shop_close",
		SHOP_BUY = "shop_buy_",
	}

	export enum MULTIPLE {
		BIG_WIN = 10,
		HUGE_WIN = 15,
		MEGA_WIN = 20,
		MASSIVE_WIN = 30,
		EPIC_WIN = 50,
		AMAZING_WIN = 80,
		LEGENDARY = 100,
		JACKPOT = 150
	}
}	
