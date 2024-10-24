
import { _decorator, Component, Node, Label, Sprite, sys, log } from 'cc';
import { HttpManager } from '../Controller/network/HttpManager';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import { CustomCommonButton } from './CustomCommonButton';
import {PlatformManager} from "../Controller/platform/PlatformManager";
import {GAME_DEFINE} from "../Utils/GameDefine";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SendSmsButton
 * DateTime = Wed Dec 21 2022 16:44:57 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SendSmsButton.ts
 * FileBasenameNoExtension = SendSmsButton
 * URL = db://assets/Main/script/Model/SendSmsButton.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SendSmsButton')
export class SendSmsButton extends CustomCommonButton {
    @property(Node)
	private m_optLabel: Node = null;

	@property(Label)
	private m_lblCd: Label = null;

	onLoad(){
		const optTimeStr = sys.localStorage.getItem("opt_time");
		if (!optTimeStr || optTimeStr.length == 0){
			this.updateStatus(false);
			return;
		}
		const optTime = parseInt(optTimeStr);
		const currTime = new Date().getTime();
		const cdTime = Math.ceil(60-(currTime - optTime) / 1000);
		if (cdTime>0 && cdTime<=60){
			this.updateStatus(true, cdTime);
		} else {
			this.updateStatus(false);
		}
	}

	private updateStatus(isCd: boolean, cdTime?: number){
		if(!isCd){
			this.m_optLabel.active = true;
			this.m_lblCd.node.active = false;
			this.node.getComponent(Sprite).grayscale = false;
			this.interactable = true;
		} else {
			this.interactable = false;
			this.m_optLabel.active = false;
			this.updateCdTime(cdTime);
			this.m_lblCd.node.active = true;
			this.node.getComponent(Sprite).grayscale = true;
			
		}
	}

	private updateCdTime(cdTime: number){
		this.m_lblCd.string = Math.floor(cdTime)+"s";
		cdTime--;
		if(cdTime < 0){
			this.updateStatus(false);
			return;
		}
		this.scheduleOnce(()=>{
			this.updateCdTime(cdTime);
		}, 1);
	}

	sendCode(phone: string){
		if (phone.length != 10) {
			UIManager.getInstance().showToast("Please enter valid phone number");
			return;
		}
		// UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.OTP_SEND);
		HttpManager.sendSms(phone, (status: boolean, msg?: string)=>{
			// UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if(status){
				const currTime = new Date().getTime();
				sys.localStorage.setItem("opt_time", String(currTime));
				this.updateStatus(true, 60);
			} else{
				PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.OTP_SEND_FAILED + msg);
				UIManager.getInstance().showToast(msg);
			}
		});
		
	}
}