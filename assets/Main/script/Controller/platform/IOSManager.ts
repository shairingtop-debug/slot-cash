
import { _decorator, Component, Node, sys, log } from 'cc';
import { JSB } from 'cc/env';
import { PlatformInterface } from './PlatformInterface';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = IOSManager
 * DateTime = Tue Jan 04 2022 10:15:54 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = IOSManager.ts
 * FileBasenameNoExtension = IOSManager
 * URL = db://assets/Main/script/Controller/platform/IOSManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
/**
 * NSObjCNoType = 0,
 * NSObjCVoidType = 'v',
 * NSObjCCharType = 'c',
 * NSObjCShortType = 's',
 * NSObjCLongType = 'l',
 * NSObjCLonglongType = 'q',
 * NSObjCFloatType = 'f',
 * NSObjCDoubleType = 'd',
 * NSObjCBoolType = 'B',
 * NSObjCSelectorType = ':',
 * NSObjCObjectType = '@',
 * NSObjCStructType = '{',
 * NSObjCPointerType = '^',
 * NSObjCStringType = '*',
 * NSObjCArrayType = '[',
 * NSObjCUnionType = '(',
 * NSObjCBitfield = 'b'
 * OC 方法签名规则：(v|@)a@0:8(@ | ^v | @? | ^i)b(@ | ^v | @? | ^i)c以此类推
 * 其中v标识void  @标识基本类型和对象类型
 * @0:8 是固定部分，将左右分开，左边是返回类型签名(@0为返回的标志)  右边是参数类型签名(:8为SEL方法的标志)
 * ^为指针类型，例如^v为void指针类型  ^i为int指针类型
 * @?是闭包类型
 * 关于a，b，c的说明，a为返回值 b为参数1，c为参数2 以此类推N个参数，a的数值为8+1*8，b为8+2*8
 * 后面以此类推为8+N*8   。最后a的值为8+(N + 1) * 8
 * 举例  v40@0:8@?16^v24@32  此签名为返回值为空，参数一为闭包 参数二为void指针类型 参数三为基本类型或对象类型
 */
const callPlatform = (className: string, funcName: string, params?: string, ...args:any): string=>{
	if (JSB) {
		if (sys.os == sys.OS.IOS) {
			log(className, funcName);
			return jsb.reflection.callStaticMethod(className, funcName, null);
		}
	}
	return null;
};
 
@ccclass('IOSManager')
export class IOSManager extends PlatformInterface {
	initDevice(cb: ()=>void) {

	}
	logout(){
		
	}
	getDeviceId(): string{
		return "";
	}
	getChannelId(): string{
		return "";
	}
	getAppVersion(): string {
		return "";
	}
	getAppPackage(): string {
		return "";
	}
	getAndroidVer(): string {
		return "";
	}
	getProductModel(): string {
		return "";
	}
	checkDevice(cb: (status: boolean, isBind: boolean) => void) {
		
	}
	getInviteId(cb: (inviteId: string) => void) {
		
	}
	guestLogin(cb: (status: boolean, msg?: string) => void) {
		
	}
	facebookLogin(cb: (status: boolean, msg?: string) => void) {
		
	}
	bindFacebook(cb: (isSuccess: boolean, msg?: string) => void) {
		
	}
	phoneLogin(phone: string, pwd: string, cb: (status: boolean, msg?: string) => void){

	}
	phoneChangePwd(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void){

	}
	phoneRegister(phone: string, pwd: string, code: string, cb: (status: boolean, msg?: string) => void){
		
	}
	checkPay() {

	}
	buy(goodId: string, productId: string, cb: (status: boolean, msg?: string) => void) {
		
	}
	showRewardVideoAd() {
		
	}
	postEvent(name: string, args?: string) {
		
	}
	goUpdate(){
		
	}
	initTopon() {
		
	}
	share2Fb(url: string) {
		
	}
	copyText(text: string) {
		
	}
	contactWhatsApp(phone: string, content: string) {

	}
	share2System(url: string) {
		
	}
	openService(serviceType: number) {
		
	}
	openBrowser(url: string, title: string) {

	}
	sendEmail(email: string, title: string) {

	}
	sendBuyEvent(amount: number, currency: string) {

	}
	saveOrderInfo(orderId: string, orderUrl: string) {

	}
	setScreenOn(flag: boolean) {

	}
}
