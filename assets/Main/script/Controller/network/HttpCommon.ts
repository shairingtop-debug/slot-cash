
import { _decorator, Component, Node } from 'cc';
import ConsoleLog from '../../Utils/ConsoleLog';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = HttpCommon
 * DateTime = Fri Dec 31 2021 14:13:13 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HttpCommon.ts
 * FileBasenameNoExtension = HttpCommon
 * URL = db://assets/Main/script/Controller/network/HttpCommon.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

export interface HTTP_RESPONSE{
	[name: string] : string
}
 
@ccclass('HttpCommon')
export class HttpCommon {
	private static m_instance: HttpCommon = null;

	constructor() {

	}

	static getInstance(): HttpCommon {
		if (!this.m_instance) {
			this.m_instance = new HttpCommon();
		}
		return this.m_instance;
	}

	httpPost(url: string, postData: {}, cb: (isSuccess: boolean, response?:HTTP_RESPONSE, msg?: string) => void) {
		ConsoleLog.getInstance().info(this, url);
		ConsoleLog.getInstance().flow(this, JSON.stringify(postData));
		let http = new XMLHttpRequest();
		http.onreadystatechange = () => {
			if (http.readyState != 4) {
				return;
			}
			if ((http.status >= 200 && http.status < 400)) {
				const response: string = http.responseText;
				ConsoleLog.getInstance().info(this, response);
				const responseData = JSON.parse(response);
				if (responseData.code == 200){
					cb && cb(true, responseData.data, responseData.msg);
				} else {
					ConsoleLog.getInstance().info(this, "httpPost返回失败:" + url);
					cb && cb(false, null, responseData.msg);
				}
			} else {
				ConsoleLog.getInstance().info(this, "httpPost请求失败:" + url);
				cb && cb(false, null, "Server error! Please retry!");
				cb = null;
			}
		};

		http.ontimeout = () => {
			ConsoleLog.getInstance().info(this, "httpPost请求超时:" + url);
			cb && cb(false, null, "Timeout! Please retry!");
			cb = null;
		};

		http.onerror = () => {
			ConsoleLog.getInstance().info(this, "httpPost请求出错:" + url);
			cb && cb(false, null, "Server error! Please retry!");
			cb = null;
		};
		http.open('POST', url, true);
		http.setRequestHeader("Content-Type", "application/json");
		http.timeout = 5000;
		http.send(JSON.stringify(postData));
	}

	httpGet(url: string, cb: (isSuccess: boolean, response?: HTTP_RESPONSE, msg?: string) => void) {
		ConsoleLog.getInstance().info(this, url);
		let http: XMLHttpRequest = new XMLHttpRequest();
		http.onreadystatechange = () => {
			if (http.readyState != 4) {
				return;
			}
			if ((http.status >= 200 && http.status < 400)) {
				const response: string = http.responseText;
				ConsoleLog.getInstance().info(this, response);
				const responseData = JSON.parse(response);
				if (responseData.code == 200) {
					cb && cb(true, responseData, responseData.msg);
				} else {
					ConsoleLog.getInstance().info(this, "httpGet返回失败:" + url);
					cb && cb(false, null, responseData.msg);
				}
			} else {
				ConsoleLog.getInstance().info(this, "httpGet请求失败:" + url);
				cb && cb(false, null, "Server error! Please retry!");
				cb = null;
			}
		};
		http.ontimeout = () => {
			ConsoleLog.getInstance().info(this, "httpGet请求超时:" + url);
			cb && cb(false, null, "Timeout! Please retry!");
			cb = null;
		};

		http.onerror = () => {
			ConsoleLog.getInstance().info(this, "httpGet请求出错:" + url);
			cb && cb(false, null, "Server error! Please retry!");
			cb = null;
		};
		http.open("GET", url, true);
		http.setRequestHeader("Content-Type", "application/json");
		http.timeout = 5000;
		http.send();
	}
}
