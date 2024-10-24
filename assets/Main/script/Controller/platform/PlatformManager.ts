
import { _decorator } from 'cc';
import { LocalConfigManager } from '../LocalConfigManager';
import { AndroidManager } from './AndroidManager';
import { PlatformInterface } from './PlatformInterface';
const { ccclass } = _decorator;

/**
 * Predefined variables
 * Name = PlatformManager
 * DateTime = Fri Dec 31 2021 17:59:18 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PlatformManager.ts
 * FileBasenameNoExtension = PlatformManager
 * URL = db://assets/Main/script/Controller/platform/PlatformManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

export enum REWARD_VIDEO_AD_ID {
	GET_COIN = "0",
	BIG_WIN_LOTTERY = "1",
	SLOT_PUSH_COIN = "2",
	ONLINE_LOTTERY = "3",
	GET_LP = "4",
	AD_SLOT = "5",
	VIP_UNLOCK = "6",
	DIAMOND_PASS_UNLOCK = "7",
}
 
@ccclass('PlatformManager')
export class PlatformManager extends PlatformInterface{
	private static m_instance: PlatformManager = null;

	private m_platformActions: PlatformInterface = null;

	private constructor() {
		super();
		this.m_platformActions = new AndroidManager();
	}

	static getInstance() {
		if (!this.m_instance) {
			this.m_instance = new PlatformManager();
		}
		return this.m_instance;
	}

	initDevice(cb: ()=>void){
		this.m_platformActions.initDevice(cb);
	}

	logout(){
		LocalConfigManager.getInstance().clear();
		this.m_platformActions.logout();
	}

	getDeviceId(): string{
		return this.m_platformActions.getDeviceId();
	}

	getChannelId(): string {
		return this.m_platformActions.getChannelId();
	}

	getAppVersion(): string {
		return this.m_platformActions.getAppVersion();
	}

	getAppPackage(): string {
		return this.m_platformActions.getAppPackage();
	}

	getAndroidVer(): string {
		return this.m_platformActions.getAndroidVer();
	}
	
	getProductModel(): string {
		return this.m_platformActions.getProductModel();
	}

	checkDevice(cb: (status: boolean, isBind: boolean) => void) {
		this.m_platformActions.checkDevice(cb);
	}

	guestLogin(cb: (status: boolean, msg?: string) => void) {
		this.m_platformActions.guestLogin(cb);
	}
	
	facebookLogin(cb: (status: boolean, msg?: string) => void) {
		this.m_platformActions.facebookLogin(cb);
	}

	bindFacebook(cb: (isSuccess: boolean, msg?: string) => void){
		this.m_platformActions.bindFacebook(cb);
	}

	phoneLogin(phone: string, pwd: string, cb: (status: boolean, msg?: string) => void){
		this.m_platformActions.phoneLogin(phone, pwd, cb);
	}

	phoneChangePwd(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void){
		this.m_platformActions.phoneChangePwd(phone, pwd, code, cb);
	}

	phoneRegister(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void){
		this.m_platformActions.phoneRegister(phone, pwd, code, cb);
	}

	buy(goodId: string, productId: string, cb: (status: boolean, msg?: string) => void){
		this.m_platformActions.buy(goodId, productId, cb);
	}

	showRewardVideoAd(adId: string, cb: (isSuccess: boolean, msg?: string)=>void) {
		this.m_platformActions.showRewardVideoAd(adId, cb);
	}

	postEvent(name: string, args?: string) {
		this.m_platformActions.postEvent(name, args);
	}

	goUpdate(){
		this.m_platformActions.goUpdate();
	}

	share2Fb(url: string) {
		this.m_platformActions.share2Fb(url);
	}

	copyText(text: string) {
		this.m_platformActions.copyText(text);
	}

	share2WhatsApp(url: string) {
		this.m_platformActions.contactWhatsApp("", url);
	}

	share2WhatsAppChat(phone: string) {
		this.m_platformActions.contactWhatsApp(phone, "");
	}

	contactWhatsApp(phone: string, content: string) {
		this.m_platformActions.contactWhatsApp(phone, content);
	}

	share2System(url: string){
		this.m_platformActions.share2System(url);
	}

	openService(serviceType: number) {
		this.m_platformActions.openService(serviceType);
	}

	openBrowser(url: string, title: string) {
		this.m_platformActions.openBrowser(url, title);
	}

	sendEmail(email: string, title: string) {
		this.m_platformActions.sendEmail(email, title);
	}

	sendBuyEvent(amount: number, currency: string) {
		this.m_platformActions.sendBuyEvent(amount, currency);
	}

	saveOrderInfo(orderId: string, orderUrl: string) {
		this.m_platformActions.saveOrderInfo(orderId, orderUrl);
	}

	setScreenOn(flag: boolean) {
		this.m_platformActions.setScreenOn(flag);
	}
}
