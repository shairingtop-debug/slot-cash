
import { _decorator } from 'cc';
const { ccclass } = _decorator;

/**
 * Predefined variables
 * Name = PlatformInterface
 * DateTime = Fri Dec 31 2021 18:06:49 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PlatformInterface.ts
 * FileBasenameNoExtension = PlatformInterface
 * URL = db://assets/Main/script/Controller/platform/PlatformInterface.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('PlatformInterface')
export abstract class PlatformInterface {
	abstract initDevice(cb:()=>void);
	abstract getDeviceId(): string;
	abstract getChannelId(): string;
	abstract getAppVersion(): string;
	abstract getAppPackage(): string;
	abstract getAndroidVer(): string;
	abstract getProductModel(): string;
	abstract logout();
	abstract checkDevice(cb: (status: boolean, isBind: boolean)=>void);
	abstract guestLogin(cb: (status: boolean, msg?: string) => void);
	abstract facebookLogin(cb: (status: boolean, msg?: string) => void);
	abstract phoneLogin(phone: string, pwd: string, cb: (status: boolean, msg?: string) => void);
	abstract phoneChangePwd(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void);
	abstract phoneRegister(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void);
	abstract share2Fb(url: string);
	abstract bindFacebook(cb: (isSuccess: boolean, msg?: string)=>void);
	abstract buy(goodId: string, productId: string, cb: (status: boolean, msg?: string)=>void);
	abstract showRewardVideoAd(adId: string, cb?: (isSuccess: boolean, msg?: string)=>void);
	abstract postEvent(name: string, args?: string);
	abstract goUpdate();
	abstract copyText(text: string);
	abstract contactWhatsApp(phone: string, content: string);
	abstract share2System(url: string);
	abstract openService(serviceType: number);
	abstract openBrowser(url: string, title: string);
	abstract sendEmail(email: string, title: string);
	abstract sendBuyEvent(amount: number, currency: string);
	abstract saveOrderInfo(orderId: string, orderUrl: string);
	abstract setScreenOn(flag: boolean);
}
