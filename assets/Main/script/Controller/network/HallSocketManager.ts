import {_decorator, Component, Node, TextAsset, assetManager, resources} from 'cc';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
import {NotificationCenter} from '../NotificationCenter';
import {SlotCommon} from '../SlotCommon';
import {ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE} from '../UIManager';
import {WSInterface} from './WSInterface';
import {PlatformManager} from "../platform/PlatformManager";
import {GAME_DEFINE} from "../../Utils/GameDefine";
import {HttpManager} from "./HttpManager";

const {ccclass, property} = _decorator;

/**
 * Predefined variables
 * Name = HallSocketManager
 * DateTime = Mon Jan 24 2022 15:22:13 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HallSocketManager.ts
 * FileBasenameNoExtension = HallSocketManager
 * URL = db://assets/Main/script/Controller/network/HallSocketManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

@ccclass('HallSocketManager')
export class HallSocketManager extends WSInterface {
    constructor() {
        super();
    }

    connect(url: string, errorCb?: () => void) {
        ConsoleLog.getInstance().info(this, url);
        // const asset = resources.get('cert') as TextAsset;
        // if (asset) {
        //     const certData = asset.text;
        const socket = new WebSocket(url);

        socket.onopen = (event: Event) => {
            ConsoleLog.getInstance().info(this, "WebSocket onopen:" + url);
            this.connectSuccess();
            this.m_socket = socket;
            UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
            this.checkHeartbeat();
            for (let cmd of this.m_csCmdList) {
                this.sendMsg(cmd);
            }
            this.m_csCmdList = [];
            NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_HALL_SERVER_SUCCESS);
        }

        socket.onerror = (event: Event) => {
            HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_SOCKET_ERROR);
            ConsoleLog.getInstance().error(this, "============start=============");
            ConsoleLog.getInstance().error(this, "WebSocket onerror:" + url);
            ConsoleLog.getInstance().error(this, "=============end============");
            if (this.m_socket) {
                this.m_socket.close();
            }
            this.m_socket = null;
            errorCb && errorCb();
        };

        socket.onclose = (event: CloseEvent) => {
            ConsoleLog.getInstance().info(this, "WebSocket onclose:" + url);
            ConsoleLog.getInstance().info(this, `WebSocket onclose:${event.code} ${event.reason} ${event.wasClean}`);
            if (!this.m_isUserClose) {
                HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_SOCKET_CLOSE);
                UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
                this.reconnect(url, errorCb);
            }
            this.stopCheckHeartbeat();
        }

        socket.onmessage = (event: MessageEvent) => {
            this.onRecvData(event.data);
        }
        // } else {
        //     console.error('Certificate not found, make sure it was preloaded.');
        // }
    }

    protected reconnectFailed() {
        ConsoleLog.getInstance().error(this, "Hall reconnect failed!");
        UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
        // Modify By Zack@20230531
        // UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW);
        NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_NETWORK_VIEW);
    }

    closeSocket() {
        this.m_isUserClose = true;
        if (this.m_socket) {
            this.m_socket.close();
        }
        this.m_socket = null;
    }

    protected onRecvMsg(msg: SlotCommon.MsgType) {
        // if (msg.cmd != SlotCommon.HALL_CMD.HEARTBEAT) {
        // 	ConsoleLog.getInstance().flow(this, `onRecvMsg ${msg.cmd}`);
        // }
        switch (msg.cmd) {
            //心跳
            case SlotCommon.HALL_CMD.HEARTBEAT:
                this.checkHeartbeat();
                break;

            //大厅部分
            case SlotCommon.HALL_CMD.SC_LOBBY_CONFIG:
                // ConsoleLog.getInstance().flow(this, `machineList ${msg.data['machineList'].length}`);
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_SLOT_LIST, msg.data['machineList']);
                break;
            case SlotCommon.HALL_CMD.SC_USER_INFO:
                // { "coins": 2250000, "level": 1, "upLevelPer": 0 }
            {
                SlotCommon.HallConfig.USER_INFO_DATA = {
                    level: msg.data['level'],
                    coins: CustomTools.toDecimal(msg.data['coins'] / 100, 2),
                    diamond: msg.data['diamondCount'],
                    exp_percent: msg.data['upLevelPer'] || 0,
                    adSlotTime: msg.data['adMachineCountDown'],
                    pigbankMax: msg.data['rebateValue']
                }
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, 3);
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, msg.data['adMachineCountDown'] || 0);
            }
                break;
            case SlotCommon.HALL_CMD.SC_USER_INFO_TOP: {
                SlotCommon.HallConfig.USER_INFO_DATA = {
                    level: msg.data['level'],
                    coins: CustomTools.toDecimal(msg.data['coins'] / 100, 2),
                    diamond: msg.data['diamondCount'],
                    exp_percent: msg.data['upLevelPer'] || 0,
                    pigbankMax: msg.data['rebateValue']
                }
                // Modify By Zack@20230718 For DelayRefresh
                // NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, 3);
            }
                break;
            case SlotCommon.HALL_CMD.SC_TASK_DAILY:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_DAILY, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_TASK_WEEKLY:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_WEEKLY, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_TASK_RECEIVE_RESP:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_RECEIVE_RESULT, msg.data);
                break;

            //旧版本使用的签到信息，废弃
            // case SlotCommon.HALL_CMD.SC_CHECKIN:
            // 	const respList = msg.data['checkinList'];
            // 	const checkinList: { awardCoins: number, dayIndex: number }[] = [];
            // 	for (let i = 0, count = respList.length; i < count; i++) {
            // 		const respData = respList[i];
            // 		checkinList.push({
            // 			awardCoins: respData['awardCoins'],
            // 			dayIndex: respData['dayIndex']
            // 		});
            // 	}

            // 	SlotCommon.HallConfig.CHECK_IN_DATA = {
            // 		countDown: msg.data['countDown'],
            // 		curDay: msg.data['curDay'],
            // 		checkinList: checkinList,
            // 	}
            // 	break;
            case SlotCommon.HALL_CMD.SC_CHECKIN_RESULT:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_CHECKIN_RESULT, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_ONLINE_REWARD_TIME:
                SlotCommon.HallConfig.ONLINE_REWARD_INFO = {
                    time: Number(msg.data['countDown']),
                    times: Number(msg.data['curIndex']),
                    max: Number(msg.data['maxTimes']),
                    isAd: msg.data['rewardFlag'] == 2
                };
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_TIME);
                break;
            case SlotCommon.HALL_CMD.SC_ONLINE_REWARD_RESULT:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_RECVIVE_RESULT, Number(msg.data['reward']));
                break;
            case SlotCommon.HALL_CMD.SC_PIGGY_INFO:
                msg.data['coins'] = CustomTools.toDecimal(msg.data['coins'] / 100, 2);
                msg.data['rebateValue'] = CustomTools.toDecimal(msg.data['rebateValue'] / 100, 2);
                msg.data['awards'] = CustomTools.toDecimal(msg.data['awards'] / 100, 2);
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PIGGY_INFO, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_SHOP_INFO:
                ConsoleLog.getInstance().flow(this, "ON_RECV_SHOP_INFO " + msg.data['goodList'].length);
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_INFO, msg.data['goodList']);
                break;
            case SlotCommon.HALL_CMD.SC_TASK_UPDATE:
                SlotCommon.HallConfig.CURR_TASK_INFO = {
                    taskId: msg.data['taskId'],
                    process: msg.data['process'],
                    description: msg.data['description']
                }
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_UPDATE, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_ACTIVITY_INFO:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ACTIVITY_INFO, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_BUY_RESULT:
                const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
                if (vipInfo && vipInfo.vipLevel == 1) {
                    PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.EVENT_RECHARGE_FIRST);
                }
                PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.EVENT_RECHARGE);
                let amount: number = msg.data['price'] ? msg.data['price'] : 0;
                let amountStr = (amount * 0.92).toFixed(0);
                PlatformManager.getInstance().sendBuyEvent(parseInt(amountStr), "INR");
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BUY_RESULT, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_STORE_FREE_COINS:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_STORE_FREE_COINS_RECEIVE:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_SHOP_FREE_COINS_RESULT, Number(msg.data['coins']));
                break;
            case SlotCommon.HALL_CMD.SC_COINS:
                SlotCommon.HallConfig.USER_INFO_DATA.coins = CustomTools.toDecimal(msg.data['coins'] / 100, 2);
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, SlotCommon.HallConfig.USER_INFO_DATA.coins);
                break;
            case SlotCommon.HALL_CMD.SC_STAMP_INFO:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_STAMP_LIST_INFO, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_STAMP_HISTROY:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_STAMP_HISTROY_LIST, msg.data['stampList']);
                break;
            case SlotCommon.HALL_CMD.SC_GET_NEW_STAMPS:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEW_STAMPS, msg.data['stampList']);
                break;
            case SlotCommon.HALL_CMD.SC_STAMP_BUY:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMP_STATUS, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_ALBUM_EXCHANGE:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ALBUM_EXCHANGE_RESULT, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_EMAIL_LIST:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_LIST, msg.data['feedBackReplyLists']);
                break;
            case SlotCommon.HALL_CMD.SC_NEW_EMAIL:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEW_EMAIL);
                break;
            case SlotCommon.HALL_CMD.SC_EMAIL_REWARD:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_REWARD, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_AD_REWARD:
                // Delete By Zack@20230531
                // UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, false, { 'coin': msg.data['reward']});
                this.sendMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
                break;
            case SlotCommon.HALL_CMD.SC_AD_COINS:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIDEO_AD_REWARD, msg.data['coins']);
                break;
            case SlotCommon.HALL_CMD.SC_WHEEL_HOURLY:
                // { "wheelHourlyConfig": [{ "reward": 40000000, "code": 1, "weight": 10, "timesSymbol": "40M" }] }
                const configData = msg.data['wheelHourlyConfig'];
                if (configData) {
                    SlotCommon.HallConfig.ONLINE_LOTTERY_CONFIG = [];
                    for (let data of configData) {
                        const config = {
                            code: data['code'],
                            reward: data['reward']
                        }
                        SlotCommon.HallConfig.ONLINE_LOTTERY_CONFIG.push(config);
                    }

                    NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_LOTTERY_CONFIG);
                }
                break;
            case SlotCommon.HALL_CMD.SC_WHEEL_HOURLY_SPIN:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_LOTTERY_RESULT, msg.data);
                break;

            case SlotCommon.HALL_CMD.SC_WHEEL_WIN:
                // {"value": { "wheelWinConfig": [{ "times": 10, "code": 1, "weight": 10, "timesSymbol": "10X" }] }
                const configWinData = msg.data['wheelWinConfig'];
                if (configWinData) {
                    SlotCommon.HallConfig.BIGWIN_LOTTERY_CONFIG = [];
                    for (let data of configWinData) {
                        const config = {
                            code: data['code'],
                            times: data['times']
                        }
                        SlotCommon.HallConfig.BIGWIN_LOTTERY_CONFIG.push(config);
                    }

                    NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BIGWIN_LOTTERY_CONFIG);
                }
                break;
            case SlotCommon.HALL_CMD.SC_WHEEL_WIN_SPIN:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BIGWIN_LOTTERY_RESULT, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_AD_LP:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIDEO_AD_LP_REWARD, msg.data['lpCount']);
                break;
            case SlotCommon.HALL_CMD.SC_AD_LP_RECEIVE:
                if (msg.data['result'] == 1) {
                    NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIDEO_AD_LP_REWARD_RESULT, msg.data['lpCount']);
                }
                break;
            case SlotCommon.HALL_CMD.SC_PASS:
                const seasonData = msg.data;
                if (!seasonData) {
                    return null;
                }
                const season: number = seasonData['seasonLevel'];
                const day: number = seasonData['seasonValidDays'];
                const basePrice: string = seasonData['baseProductPrice'];
                const baseProductId: string = seasonData['baseProductId'];
                const highPrice: string = seasonData['highProductPrice'];
                const highProductId: string = seasonData['highProductId'];

                const playerInfo = seasonData['passPlayerMsg'];
                const isUnlock: boolean = playerInfo['playerPassOpenFlag'] == 2;
                const passLevel: number = playerInfo['playerPassLevel'];
                const currExp: number = playerInfo['playerPassStarsCurrent'];
                const targetExp: number = playerInfo['playerPassStarsTotal'];
                const isBuyBase: boolean = playerInfo['playerBuyBaseFlag'] == 2;
                const isBuyHigh: boolean = playerInfo['playerBuyHighFlag'] == 2;

                const rewardListData = seasonData['playerPassConfig'];
                const rewardList: SlotCommon.PASS_REWARD_INFO[] = [];
                for (let rewardData of rewardListData) {
                    const rewardInfo: SlotCommon.PASS_REWARD_INFO = {
                        freeId: rewardData['freePassId'],					//免费奖励id
                        payId: rewardData['payPassId'],						//付费奖励id
                        level: rewardData['passLevel'], 					//奖励等级
                        isLock: rewardData['lockFlag'], 					//是否锁住
                        isReceivePay: rewardData['receivePayFlag'], 		//是否已领取付费奖励
                        isReceiveFree: rewardData['receiveFreeFlag'], 		//是否已领取免费奖励
                        freeType: rewardData['passRewardFreeType'],			//免费奖励类型：1金币  2邮票 3LP
                        freeWorth: rewardData['passRewardFreeCount'],		//免费奖励数量
                        payType: rewardData['passRewardPayType'], 			//付费奖励类型：1金币  2邮票 3LP
                        payWorth: rewardData['passRewardPayCount'],			//付费奖励数量
                        isBuyBase: isBuyBase,
                        isBuyHigh: isBuyHigh
                    }
                    rewardList.push(rewardInfo);
                }

                const seasonInfo: SlotCommon.PASS_SEASON_INFO = {
                    isUnlock: isUnlock,
                    season: season,
                    passLevel: passLevel,
                    currExp: currExp,
                    targetExp: targetExp,
                    isBuyBase: isBuyBase,
                    isBuyHigh: isBuyHigh,
                    day: day,
                    basePrice: basePrice,
                    baseProductId: baseProductId,
                    highPrice: highPrice,
                    highProductId: highProductId,
                    rewardList: rewardList
                };
                SlotCommon.HallConfig.DIAMOND_PASS_CONFIG = seasonInfo;
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS);
                break;
            case SlotCommon.HALL_CMD.SC_PASS_REWARD_RECEIVED:
                if (msg.data['result'] == 1) {
                    // Delete By Zack@20230531
                    // UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, false, { coin: msg.data['coinsCount'], stamps: msg.data['stampId'] ? [msg.data['stampId']] : null, lp: msg.data['lpCount']});
                    NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS_REWARD, msg.data);
                }
                break;
            case SlotCommon.HALL_CMD.SC_VIP_INFO:
                const info = msg.data;
                SlotCommon.HallConfig.VIP_INFO_DATA = {
                    lockFlag: info['lockFlag'],
                    vipLevel: info['vipLevel'],
                    vipBenefitsShow: info['vipBenefitsShow'],
                    totalStars: info['totalStars'],
                    currentStars: info['currentStars']
                }
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO);
                break;

            case SlotCommon.HALL_CMD.SC_PUSH_AD_REWARD:
                SlotCommon.HallConfig.PUSH_AD_REWARD_COINS = msg.data['reward'];
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PUSH_AD_REWARD);
                break;

            case SlotCommon.HALL_CMD.SC_PUSH_AD_REWARD_FINISH:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PUSH_AD_REWARD_RESULT, msg.data);
                break;

            case SlotCommon.HALL_CMD.SC_HAS_MONTHLY_PAYMENT:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HAS_MONTHLY_PAYMENT);
                break;
            case SlotCommon.HALL_CMD.SC_DIAMOND:
                SlotCommon.HallConfig.USER_INFO_DATA.diamond = Number(msg.data['diamondCount']);
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_DIAMOND, SlotCommon.HallConfig.USER_INFO_DATA.diamond);
                break;
            case SlotCommon.HALL_CMD.SC_NEWS_REWARD_INFO:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEWS_REWARD_INFO, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_GET_NEWS_REWARD:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEWS_REWARD, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_DAILY_INFO:
                const respList = msg.data['checkinList']['checkinList'];
                const checkinList: { awardCoins: number, dayIndex: number }[] = [];
                for (let i = 0, count = respList.length; i < count; i++) {
                    const respData = respList[i];
                    checkinList.push({
                        awardCoins: CustomTools.toDecimal(respData['awardCoins'] / 100, 2),
                        dayIndex: respData['dayIndex']
                    });
                }

                const totalCount = msg.data['currentCheckInCount'];

                // const boxDataList = msg.data['checkIns'];
                // const boxInfoList = [];
                // for (let i = 0; i < boxDataList.length; i++){
                // 	let boxData = boxDataList[i];
                // 	const boxInfo = {
                // 		isReceived: boxData['receivedFlag'],
                // 		canReceive: boxData['receiveFlag'],
                // 		coinNum: boxData['coins'],
                // 		diamondNum: boxData['diamond'],
                // 		stampNum: boxData['stamps'],
                // 		boxIndex: i,
                // 		needCount: boxData['totalCount']
                // 	}
                // 	boxInfoList.push(boxInfo);
                // }
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BONUS_INFO, {
                    countDown: msg.data['checkinList']['countDown'],
                    curDay: msg.data['checkinList']['curDay'],
                    checkinList: checkinList,
                    // boxList: boxInfoList,
                    totalCount: totalCount,
                    todayIsReceived: msg.data['checkinList']['todayReceived']
                });
                break;
            case SlotCommon.HALL_CMD.SC_RECEIVE_DAILY_BOX:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DAILY_BOX_REWARD, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_BACK_TASK:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_TASK_INFO, msg.data['backTaskConfigMsgs']);
                break;
            case SlotCommon.HALL_CMD.SC_IS_BACK_PLAYER:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_INFO, msg.data['countdown']);
                break;
            case SlotCommon.HALL_CMD.SC_BACK_TASK_RECEIVE:
                if (msg.data['result'] == 1) {
                    NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_TASK_REWARD, msg.data);
                }
                break;
            case SlotCommon.HALL_CMD.SC_BACK_DAILY_BONUS_INFO:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_DAILY_BONUS_INFO, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_BACK_DAILY_BONUS_REWARD:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_DAILY_BONUS_REWARD, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_BACK_PASS_INFO:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_PASS_INFO, msg.data);
                break;
            case SlotCommon.HALL_CMD.SC_BACK_PASS_REWARD:
                if (msg.data['result'] == 1) {
                    // Delete By Zack@20230531
                    // UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, false, { coin: msg.data['coinsCount'], stamps: msg.data['stampId'] ? [msg.data['stampId']] : null, lp: msg.data['lpCount'] });
                    NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_PASS_REWARD, msg.data);
                }
                break;
            case SlotCommon.HALL_CMD.SC_BACK_SHOP_INFO:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_SHOP_INFO, msg.data['goodList']);
                break;
            case SlotCommon.HALL_CMD.SC_REMOTE_LOGIN:
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_REMOTE_LOGIN);
                break;
        }
    }
}
