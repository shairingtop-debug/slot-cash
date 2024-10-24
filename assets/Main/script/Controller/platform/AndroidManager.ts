import { _decorator, log, sys } from 'cc';
import { JSB } from 'cc/env';
import ConsoleLog from '../../Utils/ConsoleLog';
import { PlatformInterface } from './PlatformInterface';
import {GAME_DEFINE} from "../../Utils/GameDefine";
import {HttpManager} from "../network/HttpManager";

import {UIManager} from "../UIManager";

const { ccclass } = _decorator;

/**
 * Predefined variables
 * Name = AndroidManager
 * DateTime = Fri Dec 31 2021 18:09:34 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AndroidManager.ts
 * FileBasenameNoExtension = AndroidManager
 * URL = db://assets/Main/script/Controller/platform/AndroidManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
const PACKAGE_NAME: string = "com.nouna.lotsaslots.GameActivity";
const PACKAGE_NAMES = {
	"200004" : "com.casual.luckyspin.wheel",
	"200005" : "com.deluxe.df5gkd8ha",
	"200007" : "com.samantha.spin6",
	"200010" : "com.primrose.fruit",
};

const callPlatform = (className: string, funcName: string, params: string, ...args: any) => {
	if (JSB) {
		if (sys.os == sys.OS.ANDROID) {
			let pkgName = className ? className : PACKAGE_NAME;
			log(pkgName, funcName);
			try{
				jsb.reflection.callStaticMethod(pkgName, funcName, params, ...args);
			}catch(e){

			}
		}
	}
};

const callPlatformReturn = (className: string, funcName: string, params: string, ...args: any) => {
	let result = null;
	if (JSB) {
		if (sys.os == sys.OS.ANDROID) {
			let pkgName = className ? className : PACKAGE_NAME;
			log(pkgName, funcName);
			try {
				result = jsb.reflection.callStaticMethod(pkgName, funcName, params, ...args);
			} catch (e) {

			}
		}
	}
	return result;
};

@ccclass('AndroidManager')
export class AndroidManager extends PlatformInterface {
	initDevice(cb: ()=>void){
		if (JSB && sys.os == sys.OS.ANDROID){
			androidBridge.getInstance().setInitDeviceCb(cb);
			androidBridge.CHANNEL_ID = GAME_DEFINE.RES_CHANNEL_CODE;
			androidBridge.ANDROID_VER = callPlatformReturn("com.cocos.lib.CocosHelper", "getSystemVersion", "()Ljava/lang/String;");
			androidBridge.PRODUCT_MODEL = callPlatformReturn("com.cocos.lib.CocosHelper", "getDeviceModel", "()Ljava/lang/String;");
			// @ts-ignore
			if (GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2004
				|| GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2009
				|| GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2010) {
				ConsoleLog.getInstance().info(this, 'initDevice');
				androidBridge.DEVICE_ID = sys.localStorage.getItem(this.getAppPackage());
				if (!androidBridge.DEVICE_ID) {
					androidBridge.DEVICE_ID = callPlatformReturn("com.cocos.lib.CocosHelper", "getAppsFlyerUID", "()Ljava/lang/String;");
					sys.localStorage.setItem(this.getAppPackage(), androidBridge.DEVICE_ID);
				}
				ConsoleLog.getInstance().info(this, `initDevice ${androidBridge.PRODUCT_MODEL} - ${androidBridge.ANDROID_VER}`);
				ConsoleLog.getInstance().info(this, `initDevice ${androidBridge.CHANNEL_ID} - ${androidBridge.DEVICE_ID}`);
				cb && cb();
			} else {
				ConsoleLog.getInstance().info(this, 'initDevice');
				androidBridge.DEVICE_ID = sys.localStorage.getItem(this.getAppPackage());
				if (!androidBridge.DEVICE_ID) {
					androidBridge.DEVICE_ID = callPlatformReturn("com.cocos.lib.CocosHelper", "getTimestamp", "()Ljava/lang/String;");
					sys.localStorage.setItem(this.getAppPackage(), androidBridge.DEVICE_ID);
				}
				ConsoleLog.getInstance().info(this, `initDevice ${androidBridge.PRODUCT_MODEL} - ${androidBridge.ANDROID_VER}`);
				ConsoleLog.getInstance().info(this, `initDevice ${androidBridge.CHANNEL_ID} - ${androidBridge.DEVICE_ID}`);
				cb && cb();
			}
		} else {
			cb && cb();
		}
	}

	getDeviceId(): string{
		return androidBridge.DEVICE_ID;
	}

	getChannelId(): string{
		return androidBridge.CHANNEL_ID;
	}

	getAndroidVer(): string {
		if (androidBridge.ANDROID_VER.startsWith("Android")) {
			return androidBridge.ANDROID_VER;
		}
		return "Android " + androidBridge.ANDROID_VER;
	}

	getProductModel(): string {
		return androidBridge.PRODUCT_MODEL;
	}

	saveOrderInfo(orderId: string, orderUrl: string) {
		androidBridge.ORDER_ID = orderId;
		androidBridge.ORDER_URL = orderUrl;
	}

	getAppVersion(): string {
		let appVersion = "";
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE != GAME_DEFINE.RES_CHANNEL_2000) {
			appVersion = "1.0.0.0";
		} else {
			appVersion = callPlatformReturn("", "getVersion", "()Ljava/lang/String;");
		}
		if (!appVersion) {
			appVersion = "1.0.0";
		}
		return appVersion;
	}

	getAppPackage(): string {
		let appPackage = "";
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE != GAME_DEFINE.RES_CHANNEL_2000) {
			appPackage = PACKAGE_NAMES[GAME_DEFINE.RES_CHANNEL_CODE];
		} else {
			appPackage = callPlatformReturn("", "getPackage", "()Ljava/lang/String;");
		}
		if (!appPackage) {
			appPackage = "com.cocos.game";
		}
		return appPackage;
	}

	checkDevice(cb: (status: boolean, isB: boolean) => void) {
		// const deviceId = this.getDeviceId();
		// HttpManager.checkDeviceId(deviceId, null, cb);
	}

	guestLogin(cb: (status: boolean, msg?: string) => void) {
		// const deviceId = this.getDeviceId();
		// const inviteId = androidBridge.INVITE_ID;
		// HttpManager.guestLogin(deviceId, inviteId, cb);
	}

	phoneLogin(phone: string, pwd: string, cb: (status: boolean, msg?: string) => void){
		// const deviceId = this.getDeviceId();
		// HttpManager.phoneLogin(phone, pwd, deviceId, cb);
	}

	phoneChangePwd(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void){
		// const deviceId = this.getDeviceId();
		// HttpManager.phoneChangePwd(phone, pwd, code, deviceId, cb);
	}

	phoneRegister(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void){
		// const deviceId = this.getDeviceId();
		// HttpManager.phoneRegister(phone, pwd, code, deviceId, cb);
	}

	postEvent(name: string, args?: string) {
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2004) {
			callPlatform("com.cocos.lib.CocosHelper", "logD", "(Ljava/lang/String;)V", name);
		} else {
			if (args) {
				callPlatform("com.cocos.lib.CocosHelper", "sendEventParam", "(Ljava/lang/String;Ljava/lang/String;)V", name, args);
			} else {
				callPlatform("com.cocos.lib.CocosHelper", "sendEvent", "(Ljava/lang/String;)V", name);
			}
		}
	}

	copyText(text: string) {
		callPlatform("com.cocos.lib.CocosHelper", "copyTextToClipboard", "(Ljava/lang/String;)V", text);
		UIManager.getInstance().showToast("Copy Success");
	}

	contactWhatsApp(phone: string, content: string) {
		sys.openURL(`whatsapp://send?phone=${phone}&text=${content}`);
	}

	share2System(url: string) {
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE != GAME_DEFINE.RES_CHANNEL_2000) {
			callPlatform("com.cocos.lib.CocosHelper", "shareOthers", "(Ljava/lang/String;)V", url);
		} else {
			callPlatform("", "shareFrom", "(Ljava/lang/String;)V", url);
		}
	}

	openBrowser(url: string, title: string) {
		// @ts-ignore
		if (GAME_DEFINE.RES_OFFLINE_FLAG) {
			callPlatform("com.cocos.lib.CocosHelper", "openURL", "(Ljava/lang/String;)V", url);
		} else {
			callPlatform("com.cocos.lib.CocosHelper", "openURL", "(Ljava/lang/String;)Z", url);
		}
	}

	sendEmail(email: string, title: string) {
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE != GAME_DEFINE.RES_CHANNEL_2000) {
			callPlatform("com.cocos.lib.CocosHelper", "openMail", "(Ljava/lang/String;Ljava/lang/String;)V", email, title);
		} else {
			callPlatform("", "sendEmail", "(Ljava/lang/String;Ljava/lang/String;)V", email, title);
		}
	}

	sendBuyEvent(amount: number, currency: string) {
		ConsoleLog.getInstance().info(this, `sendBuyEvent ${amount} - ${currency}`);
		// @ts-ignore
		if (GAME_DEFINE.RES_CHANNEL_CODE == GAME_DEFINE.RES_CHANNEL_2004) {
			callPlatform("com.cocos.lib.CocosHelper", "logE", "(ILjava/lang/String;)V", amount, currency);
		} else {
			callPlatform("com.cocos.lib.CocosHelper", "sendEvent2", "(ILjava/lang/String;)V", amount, currency);
		}
	}

	setScreenOn(flag: boolean) {
		callPlatform("com.cocos.lib.CocosHelper", "setKeepScreenOn", "(Z)V", flag);
	}

	goUpdate(){

	}

	logout(){

	}

	share2Fb(url: string) {

	}

	facebookLogin(cb: (status: boolean, msg?: string) => void) {

	}

	bindFacebook(cb: (isSuccess: boolean, msg?: string) => void){

	}

	buy(goodId: string, productId: string, cb: (status: boolean, msg?: string) => void) {

	}

	showRewardVideoAd(adId: string, cb: (isSuccess: boolean, msg?: string)=>void) {

	}

	openService(serviceType: number){

	}
}

class androidBridge{
	private static m_instance: androidBridge = null;

	public static DEVICE_ID: string = "1602858264870579";
	public static INVITE_ID: string = null;
	public static PRODUCT_ID: string = "";
	public static CHANNEL_ID: string = "200000";
	public static ORDER_ID: string = null;
	public static ORDER_URL: string = null;
	public static ANDROID_VER: string = "";
	public static PRODUCT_MODEL: string = "";

	private m_initDeviceCb: ()=>void = null;
	setInitDeviceCb(cb: ()=>void){
		this.m_initDeviceCb = cb;
	}

	static getInstance() {
		if (!this.m_instance)
			this.m_instance = new androidBridge();

		return this.m_instance;
	}

	/***************************************************************************************************
	 * RES_CHANNEL_2000
	 * @param info
	 */
	setDeviceInfo(info: string){
		try {
			const infoJson = JSON.parse(info);
			ConsoleLog.getInstance().flow(this, `${JSON.stringify(infoJson)}`);
			androidBridge.DEVICE_ID = infoJson['deviceId'];
			androidBridge.INVITE_ID = infoJson['inviteId'];
			androidBridge.CHANNEL_ID = infoJson['channelId'] || androidBridge.CHANNEL_ID;
			androidBridge.ANDROID_VER = infoJson['androidVer'] || androidBridge.ANDROID_VER;
			androidBridge.PRODUCT_MODEL = infoJson['productModel'] || androidBridge.PRODUCT_MODEL;
			ConsoleLog.getInstance().flow(this, `${androidBridge.CHANNEL_ID} - ${androidBridge.DEVICE_ID}`);
			ConsoleLog.getInstance().flow(this, `${androidBridge.PRODUCT_MODEL} - ${androidBridge.ANDROID_VER}`);
		} catch (error) {}
		this.m_initDeviceCb && this.m_initDeviceCb();
		this.m_initDeviceCb = null;
	}

	/***************************************************************************************************
	 * RES_CHANNEL_2000
	 * @param result
	 */
	setCallResult(result: string){
		try {
			const resultJson = JSON.parse(result);
			ConsoleLog.getInstance().flow(this, resultJson['orderUrl']);
			ConsoleLog.getInstance().flow(this, resultJson['jumpUrl']);
			if (androidBridge.ORDER_URL == resultJson.orderUrl) {
				HttpManager.payUpdateOrder(androidBridge.ORDER_ID);
			}
		} catch (error) {}
	}

	/***************************************************************************************************
	 * RES_CHANNEL_2001
	 * @param info
	 */
	setDeviceCallback(info: string){
		try {
			const infoJson = JSON.parse(info);
			ConsoleLog.getInstance().flow(this, `${JSON.stringify(infoJson)}`);
			androidBridge.DEVICE_ID = infoJson['deviceId'];
			androidBridge.INVITE_ID = infoJson['inviteId'];
			androidBridge.CHANNEL_ID = infoJson['channelId'];
			androidBridge.ANDROID_VER = infoJson['androidVer'] || "";
			androidBridge.PRODUCT_MODEL = infoJson['productModel'] || "";
			ConsoleLog.getInstance().flow(this, `${androidBridge.DEVICE_ID} ${androidBridge.CHANNEL_ID}`);
		} catch (error) {}
		this.m_initDeviceCb && this.m_initDeviceCb();
		this.m_initDeviceCb = null;
	}

	/***************************************************************************************************
	 * RES_CHANNEL_2001
	 * @param result
	 */
	setOrderStep(result: string){
		try {
			const resultJson = JSON.parse(result);
			ConsoleLog.getInstance().flow(this, resultJson['orderUrl']);
			ConsoleLog.getInstance().flow(this, resultJson['jumpUrl']);
			if (androidBridge.ORDER_URL == resultJson.orderUrl) {
				HttpManager.payUpdateOrder(androidBridge.ORDER_ID);
			}
		} catch (error) {}
	}

	/***************************************************************************************************
	 * RES_CHANNEL_2002
	 * @param info
	 */
	setPlatformCallback(info: string){
		try {
			const infoJson = JSON.parse(info);
			ConsoleLog.getInstance().flow(this, `${JSON.stringify(infoJson)}`);
			androidBridge.DEVICE_ID = infoJson['deviceId'];
			androidBridge.INVITE_ID = infoJson['inviteId'];
			androidBridge.CHANNEL_ID = infoJson['channelId'];
			androidBridge.ANDROID_VER = infoJson['androidVer'] || "";
			androidBridge.PRODUCT_MODEL = infoJson['productModel'] || "";
			ConsoleLog.getInstance().flow(this, `${androidBridge.DEVICE_ID} ${androidBridge.CHANNEL_ID}`);
		} catch (error) {}
		this.m_initDeviceCb && this.m_initDeviceCb();
		this.m_initDeviceCb = null;
	}

	/***************************************************************************************************
	 * RES_CHANNEL_2001
	 * @param result
	 */
	setStartUp(result: string){
		try {
			const resultJson = JSON.parse(result);
			ConsoleLog.getInstance().flow(this, resultJson['orderUrl']);
			ConsoleLog.getInstance().flow(this, resultJson['jumpUrl']);
			if (androidBridge.ORDER_URL == resultJson.orderUrl) {
				HttpManager.payUpdateOrder(androidBridge.ORDER_ID);
			}
		} catch (error) {}
	}
}

window["androidBridge"] = androidBridge.getInstance();


/***************************************************************************************************
 * RES_CHANNEL_2003
 */
class clickEventHandler {
	private static m_instance: clickEventHandler = null;

	static getInstance() {
		if (!this.m_instance)
			this.m_instance = new clickEventHandler();

		return this.m_instance;
	}

	onClick(clickId: string) {
		if (clickId && androidBridge.ORDER_URL == clickId) {
			HttpManager.payUpdateOrder(androidBridge.ORDER_ID);
		}
	}
}
window["clickEventHandler"] = clickEventHandler.getInstance();