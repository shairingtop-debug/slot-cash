
import { sys, _decorator } from 'cc';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { LocalConfigManager } from '../LocalConfigManager';
import { NotificationCenter } from '../NotificationCenter';
import { SlotCommon } from '../SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../UIManager';
import { HttpCommon, HTTP_RESPONSE } from './HttpCommon';
import WSManager from './WSManager';
import ConsoleLog from "../../Utils/ConsoleLog";
import {PlatformManager} from "../platform/PlatformManager";

const { ccclass } = _decorator;

/**
 * Predefined variables
 * Name = HttpManager
 * DateTime = Fri Dec 31 2021 14:46:55 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HttpManager.ts
 * FileBasenameNoExtension = HttpManager
 * URL = db://assets/Main/script/Controller/network/HttpManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('HttpManager')
export class HttpManager {
	static checkVersion(cb: (isSuccess: boolean, onlineVersion: string)=>void){
		HttpCommon.getInstance().httpGet(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.CHECK_VERSION, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			// "data":{"GooglePlay":"1.1.5","版本更新":"1.1.1","Samsung":"1.1.5","Huawei":"1.1.5"}
			let version = "1.0.0";
			if(isSuccess){
				if (responseData['data'] && responseData['data']['GooglePlay']) {
					version = responseData['data']['GooglePlay'];
				}
			}
			cb && cb(isSuccess, version);
		});
	}

	static checkDeviceId(deviceId: string, playerId: string, cb:(status: boolean, isB: boolean, msg: string)=>void){
		const channel = GAME_DEFINE.SHOP_CHANNEL_CODE;
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.CHECK_DEVICE, { deviceId: deviceId, playerId: playerId, channel: channel }, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string)=>{
			// { "code": 200, "msg": "操作成功", "data": { "hasBoundFaceBook": false, "playerId": 10007609, "version": "A", "inviteUid":null} }
			if(isSuccess){
				LocalConfigManager.getInstance().invitorId = responseData['inviteUid'];
			}
			cb && cb(isSuccess, responseData && responseData['version']=="B", msg);
		});
	}

	static guestLogin(deviceId: string, inviteUserId: string, cb: (isSuccess: boolean, msg?: string)=>void){
		HttpManager.login(deviceId, inviteUserId, null, null, null, cb);
	}

	static fbLogin(deviceId: string, inviteUserId: string, fbId: string, nickName: string, headImg: string, cb: (isSuccess: boolean, msg?: string) => void){
		HttpManager.login(deviceId, inviteUserId, fbId, nickName, headImg, cb);
	}

	static phoneLogin(phone: string, pwd: string, deviceId: string, cb: (isSuccess: boolean, msg?: string) => void){
		phone = GAME_DEFINE.RES_COUNTRY_CODE + phone;
		const channelId = PlatformManager.getInstance().getChannelId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.PHONE_LOGIN, 
			{
				"channel": channelId,
				"deviceId": deviceId,
				"password": pwd,
				"phone": phone
			}, 
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string)=>{
				if (isSuccess) {
					const playerId: string = responseData.playerId;
					const facebookId: string = responseData.facebookId;
					const nickName: string = responseData.nickName;
					const headImg: string = responseData.avatar;
					LocalConfigManager.getInstance().setLastLoginPhone(phone);
					LocalConfigManager.getInstance().setPlayerInfo(playerId, facebookId, nickName, headImg);
					if (headImg && headImg.length > 0) {
						NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HEAD_IMG, headImg);
					}
					HttpManager.uploadEvent(SlotCommon.EVENTS.LOGIN_PHONE_SUCCESS);
					WSManager.getInstance().initHall();
				}
				cb && cb(isSuccess, msg);
		});
	}

	static phoneRegister(phone: string, pwd: string, code: string, deviceId: string, cb: (isSuccess: boolean, msg?: string) => void) {
		phone = GAME_DEFINE.RES_COUNTRY_CODE + phone;
		const channelId = PlatformManager.getInstance().getChannelId();
		const androidVer = PlatformManager.getInstance().getAndroidVer();
		const productModel = PlatformManager.getInstance().getProductModel();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.PHONE_REGISTER,
			{
				"system": androidVer,
				"model": productModel,
				"channel": channelId,
				"code": code,
				"deviceId": deviceId,
				"password": pwd,
				"phone": phone,
				"rePassword": pwd
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				if (isSuccess) {
					const playerId: string = responseData.playerId;
					const facebookId: string = responseData.facebookId;
					const nickName: string = responseData.nickName;
					const headImg: string = responseData.avatar;
					LocalConfigManager.getInstance().setLastLoginPhone(phone);
					LocalConfigManager.getInstance().setPlayerInfo(playerId, facebookId, nickName, headImg);
					if (headImg && headImg.length > 0) {
						NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HEAD_IMG, headImg);
					}
					HttpManager.uploadEvent(SlotCommon.EVENTS.REGISTER_PHONE_SUCCESS);
					WSManager.getInstance().initHall();
				}
				cb && cb(isSuccess, msg);
			});
	}

	static phoneChangePwd(phone: string, pwd: string, code: string, deviceId: string, cb: (isSuccess: boolean, msg?: string) => void) {
		phone = GAME_DEFINE.RES_COUNTRY_CODE + phone;
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.PHONE_CHANGE_PWD,
			{
				"code": code,
				"password": pwd,
				"phone": phone,
				"rePassword": pwd
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				if (isSuccess) {
					const playerId: string = responseData.playerId;
					const facebookId: string = responseData.facebookId;
					const nickName: string = responseData.nickName;
					const headImg: string = responseData.avatar;
					LocalConfigManager.getInstance().setLastLoginPhone(phone);
					LocalConfigManager.getInstance().setPlayerInfo(playerId, facebookId, nickName, headImg);
					if (headImg && headImg.length > 0) {
						NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HEAD_IMG, headImg);
					}
					WSManager.getInstance().initHall();
				}
				cb && cb(isSuccess, msg);
			});
	}

	static phoneBind(phone: string, pwd: string, code: string, playerId: string, cb: (isSuccess: boolean, msg?: string) => void) {
		phone = GAME_DEFINE.RES_COUNTRY_CODE + phone;
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.PHONE_BIND,
			{
				"code": code,
				"password": pwd,
				"phone": phone,
				"rePassword": pwd,
				"playerId": playerId
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				if (isSuccess) {
					LocalConfigManager.getInstance().setLastLoginPhone(phone);
				}
				cb && cb(isSuccess, msg);
			});
	}

	static sendSms(phone: string, cb: (isSuccess: boolean, msg?: string)=>void){
		phone = GAME_DEFINE.RES_COUNTRY_CODE + phone;
		HttpCommon.getInstance().httpGet(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.PHONE_SEND_CODE + "?phone="+phone, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			cb && cb(isSuccess, msg);
		});
	}

	static bindInvitorCode(code: string, cb: (isSuccess: boolean, msg?: string) => void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.BIND_INVITOR, 
			{
				"invitePlayerId": code,
				"playerId": playerId
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				cb && cb(isSuccess, msg);
			});
	}

	private static login(deviceId: string, inviteUserId: string, fbId: string, nickName: string, headImg: string, cb: (isSuccess: boolean, msg?: string) => void){
		const channelId = PlatformManager.getInstance().getChannelId();
		const androidVer = PlatformManager.getInstance().getAndroidVer();
		const productModel = PlatformManager.getInstance().getProductModel();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.LOGIN, 
			{
				channel: channelId,
				deviceId: deviceId,
				system: androidVer,
				model: productModel,
				inviteUid: inviteUserId,
				facebookId: fbId,
				nickName: nickName,
				avatar: headImg
			}, 
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				if (isSuccess) {
					const playerId: string = responseData.playerId;
					const facebookId: string = responseData.facebookId;
					const nickName: string = responseData.nickName;
					const headImg: string = responseData.avatar;
					const phone: string = responseData.phone;
					if (phone) {
						LocalConfigManager.getInstance().setLastLoginPhone(phone);
					}
					ConsoleLog.getInstance().flow(this, `loginSuccess ${playerId} ${phone} ${nickName} ${responseData.flag}`);
					LocalConfigManager.getInstance().setPlayerInfo(playerId, facebookId, nickName, headImg);
					if (headImg && headImg.length>0){
						NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_HEAD_IMG, headImg);
					}
					if (responseData.flag) {
						PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.REGISTER_SUCCESS);
						HttpManager.uploadEvent(SlotCommon.EVENTS.REGISTER_GUEST_SUCCESS);
					} else {
						HttpManager.uploadEvent(SlotCommon.EVENTS.LOGIN_GUEST_SUCCESS);
					}
					WSManager.getInstance().initHall();
				} else {
					// Modify By Zack@20230531
					// NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_NETWORK_VIEW);
					// UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, false, null, () => {
					// 	HttpManager.login(deviceId, inviteUserId, fbId, nickName, headImg, cb);
					// });
				}
				cb && cb(isSuccess, msg);
			}
		);
	}

	static bindFacebook(fbId: string, nickName: string, headImg: string, cb: (status: boolean, msg?: string)=>void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.BIND_FB, 
			{ 
				playerId: playerId,
				facebookId: fbId,
				nickName: nickName,
				avatar: headImg
			}, 
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				if(isSuccess){
					LocalConfigManager.getInstance().setPlayerInfo(playerId, fbId, nickName, headImg);
				} else {
					
				}
				cb && cb(isSuccess, msg);
			}
		);
	}

	// Delete By Zack@20230529
	// static createBuyOrder(playerId: string, goodId: string, productId: string, cb: (status: boolean, orderId: string, msg: string)=>void){
	// 	HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.CREATE_BUY_ORDER,
	// 		{
	// 			playerId: playerId,
	// 			goodId: goodId,
	// 			productId: productId
	// 		},
	// 		(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
	// 			cb && cb(isSuccess, responseData && responseData['orderId'], msg);
	// 		}
	// 	);
	// }

	static verifyGoogleOrder(token: string, orderId: string, payResult: number, checkStage: number, errCode: number, errMsg: string, adId: string, cb: (isSuccess: boolean, msg?: string)=>void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.VERIFY_GOOGLE_ORDER, 
			{
				purchaseToken: token,
				playerId: playerId,
				orderId: orderId,
				payResult: payResult,
				errCode: errCode,
				errMsg: errMsg,
				adId: adId,
				checkStage: checkStage				//1, 首次验证   2, 第二次验证
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				cb && cb(isSuccess, msg);
			}
		);
	}

	static sendFeedback(str: string, cb: (isSuccess: boolean, msg: string)=>void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.FEEDBACK,
			{
				playerId: playerId,
				message: str
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				cb && cb(isSuccess, msg);
			}
		);
	}

	static getAdSlotConfig(cb: (isSuccess: boolean, config: any) => void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.AD_SLOT_CONFIG + "?playerId=" + playerId, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			if(!isSuccess){
				UIManager.getInstance().showToast("Please try it again!");
			}
			cb && cb(isSuccess, responseData && responseData.data);
		});
	}

	static adSlotUnlock(cb: (isSuccess: boolean) => void) {
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.AD_SLOT_UNLOCK + "?playerId=" + playerId, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			if (!isSuccess) {
				UIManager.getInstance().showToast(msg);
			}
			cb && cb(isSuccess);
		});
	}

	static adSlotReduceTime(cb: (isSuccess: boolean, time: number) => void) {
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.AD_SLOT_REDUCE_TIME + "?playerId=" + playerId, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			if (!isSuccess) {
				UIManager.getInstance().showToast(msg);
			}
			cb && cb(isSuccess, responseData && Number(responseData['data']));
		});
	}

	static adSlotSpin(cb: (isSuccess: boolean, data: any) => void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.AD_SLOT_SPIN + "?playerId=" + playerId, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			if (!isSuccess) {
				UIManager.getInstance().showToast(msg);
			}
			cb && cb(isSuccess, responseData && responseData['data']);
		});
	}

	static adSlotSettle(spinCount: number, jackpotNum: number, cb: (isSuccess: boolean) => void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(`${GAME_DEFINE.HTTP_MAIN_URL}${GAME_DEFINE.HTTP_PATHS.AD_SLOT_SETTLE}?playerId=${playerId}&jackpotValue=${jackpotNum}&spinCount=${spinCount}`, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			if (!isSuccess) {
				UIManager.getInstance().showToast(msg);
			}
			cb && cb(isSuccess);
		});
	}

	static adSlotUpgradeSymbol(symbolCode: number, cb: (isSuccess: boolean) => void) {
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(`${GAME_DEFINE.HTTP_MAIN_URL}${GAME_DEFINE.HTTP_PATHS.AD_SLOT_SYMBOL_UPGRADE}?playerId=${playerId}&symbolCode=${symbolCode}`, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			if (!isSuccess) {
				UIManager.getInstance().showToast(msg);
			}
			cb && cb(isSuccess);
		});
	}

	static getWithoutRecord(cb: (isSuccess: boolean, list: any)=>void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.WITHDRAW_RECORD + "?playerId=" + playerId, { playerId: playerId }, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			try{
				cb && cb(isSuccess, responseData);
			} catch(e){

			}
		});
	}

	static getWithdrawInfo(cb: (isSuccess: boolean, info: any) => void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(`${GAME_DEFINE.HTTP_MAIN_URL}${GAME_DEFINE.HTTP_PATHS.WITHDRAW_INFO}?playerId=${playerId}`, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			cb && cb(isSuccess, responseData['data']);
		});
	}

	static withdraw(amount: number, cb: (isSuccess: boolean, msg: string) => void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		const channelId = GAME_DEFINE.SHOP_CHANNEL_CODE;
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.WITHDRAW, 
			{ 
				playerId: playerId,
				code: channelId,
				amount: amount,
				accountType: "bank_account"
			}, 
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				cb && cb(isSuccess, msg);
		});
	}

	static savePayInfo(accountNumber: string, ifsc: string, accountName: string, address: string, email: string, phone: string, username: string, panNo: string, cb: (isSuccess: boolean, msg: string)=>void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.SAVE_PAY_INFO,
			{
				"accountType": "bank_account",
				"bankAccountAccountNumber": accountNumber,
				"bankAccountIfsc": ifsc,
				"bankAccountName": accountName,
				"contactAddress": address,
				"contactEmail": email,
				"contactMobile": phone,
				"contactName": username,
				"panNo": panNo,
				"playerId": playerId,
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				cb && cb(isSuccess, msg);
			});
	}

	static pay(amount: number, goodId: string, productId: string, cb: (isSuccess: boolean, msg: string)=>void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		const channelId = GAME_DEFINE.SHOP_CHANNEL_CODE;
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.PAY,
			{
				payType: 1,
				code: channelId,
				playerId: playerId,
				amount: amount,
				goodId: goodId,
				productId: productId
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				cb && cb(isSuccess, msg);
				if (isSuccess && responseData['h5Url']){
					PlatformManager.getInstance().openBrowser(responseData['h5Url'], "XPay");
					// PlatformManager.getInstance().saveOrderInfo(responseData['orderId'], responseData['h5Url']);
					// PlatformManager.getInstance().openBrowser(responseData['h5Url'], "XPay");
				}
			});
	}

	static payUpdateOrder(orderId: string) {
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.PAY_UPDATE_ORDER,
			{
				orderId: orderId,
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {

			});
	}

	static getFriendInvitedRecord(cb: (isSuccess: boolean, data: any, msg: string) => void) {
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(`${GAME_DEFINE.HTTP_MAIN_URL}${GAME_DEFINE.HTTP_PATHS.FRIEND_INVITED}?playerId=${playerId}`, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			cb && cb(isSuccess, responseData?responseData['data']:null, msg);
		});
	}

	static getFriendBonusRecord(cb: (isSuccess: boolean, data: any, msg: string) => void){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpGet(`${GAME_DEFINE.HTTP_MAIN_URL}${GAME_DEFINE.HTTP_PATHS.FRIEND_BONUS}?playerId=${playerId}`, (isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
			cb && cb(isSuccess, responseData?responseData['data']:null, msg);
		});
	}

	static uploadReferrerUrl(referrer: string, cb: (isSuccess: boolean) => void) {
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		const channelId = PlatformManager.getInstance().getChannelId();
		const resVersion = SlotCommon.HallConfig.GAME_RES_VERSION;
		const timestamps = Date.parse(new Date().toString())/1000;
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.REFERRER_URL,
			{
				playerId: playerId,
				channelId: channelId,
				referrerUrl: referrer,
				referrerClickTime: timestamps,
				installVersion: resVersion,
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				ConsoleLog.getInstance().info(this, `${isSuccess} ${JSON.stringify(responseData)} ${msg}`);
				cb && cb(isSuccess);
			});
	}

	static uploadEvent(event: string, cb?: (isSuccess: boolean) => void) {
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		HttpCommon.getInstance().httpPost(GAME_DEFINE.HTTP_MAIN_URL + GAME_DEFINE.HTTP_PATHS.EVENT_ADD,
			{
				playerId: playerId,
				event: event.toLowerCase(),
			},
			(isSuccess: boolean, responseData: HTTP_RESPONSE, msg: string) => {
				ConsoleLog.getInstance().info(this, `${isSuccess} ${JSON.stringify(responseData)} ${msg}`);
				cb && cb(isSuccess);
			});
	}
}
