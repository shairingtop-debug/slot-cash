
import { _decorator, Component, Node, Label, tween, v3, AudioClip } from 'cc';
import { AudioManager } from '../Controller/AudioManager';
import { HttpManager } from '../Controller/network/HttpManager';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { PlatformManager, REWARD_VIDEO_AD_ID } from '../Controller/platform/PlatformManager';
import { SlotCommon } from '../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import CustomTools from '../Utils/CustomTools';
import { GAME_DEFINE } from '../Utils/GameDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotDoor
 * DateTime = Thu Sep 08 2022 11:29:24 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotDoor.ts
 * FileBasenameNoExtension = AdSlotDoor
 * URL = db://assets/Main/script/Model/AdSlotDoor.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('AdSlotDoor')
export class AdSlotDoor extends Component {
    @property(Label)
	private m_lblMin: Label = null;

	@property(Label)
	private m_lblSecond: Label = null;

	@property(Label)
	private m_lblDiamond: Label = null;

	@property(Node)
	private m_doorLeft: Node = null;

	@property(Node)
	private m_doorRight: Node = null;

	@property(AudioClip)
	private m_doorClip: AudioClip = null;

	private m_time: number = 0;
	private m_unlockDiamond: number = 0;

	initDoor(time: number, diamond: number){
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, time);
		this.m_time = time;
		this.setTime();
		this.m_unlockDiamond = diamond;
		this.m_lblDiamond.string = String(diamond);
		if(time <= 0){
			this.openDoor();
			return;
		}
		this.closeDoor();
		this.unscheduleAllCallbacks();
		this.schedule(() => {
			this.m_time--;
			if (this.m_time < 0) {
				this.unscheduleAllCallbacks();
				this.openDoor();
				return;
			}
			this.setTime();
		}, 1, time, 1);
	}

	private setTime(){
		const min = CustomTools.PrefixInteger(Math.floor(this.m_time / 60), 2);
		const second = CustomTools.PrefixInteger(this.m_time % 60, 2);
		this.m_lblMin.string = String(min);
		this.m_lblSecond.string = String(second);
	}

	private reduceTime(time: number){
		this.m_time -= time;
		if (time <= 0) {
			this.unscheduleAllCallbacks();
			this.openDoor();
		}
	}

	private openDoor(){
		AudioManager.getInstance().playSound(this.m_doorClip);
		tween(this.m_doorLeft).by(1, {position: v3(-500, 0)}).call(()=>{
			this.node.active = false;
			NotificationCenter.getInstance().emitEvent("unlock_ad_slot");
		}).start();
		tween(this.m_doorRight).by(1, { position: v3(500, 0) }).start();
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, 0);
	}

	private closeDoor(){
		AudioManager.getInstance().playSound(this.m_doorClip);
		this.node.active = true;
		NotificationCenter.getInstance().emitEvent("lock_ad_slot");
		tween(this.m_doorLeft).to(1, { position: v3(0, 0) }).start();
		tween(this.m_doorRight).to(1, { position: v3(0, 0) }).start();
	}

	resetDoor(){
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, 3610);
		this.initDoor(3600, this.m_unlockDiamond);
	}

	private onClickAd(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_GP_ADSLOT);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.AD_SLOT, (isSuccess: boolean, msg?: string)=>{
			if(!isSuccess){
				UIManager.getInstance().showToast(msg);
				return;
			}
			UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			HttpManager.adSlotReduceTime((isSuccess: boolean, time: number) => {
				UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
				if (isSuccess) {
					PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_GP_ADSLOT);
					this.m_time = time;
					// this.reduceTime(15 * 60);	//看完视频减15分钟
					NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, time+10);
				}
			});
		});
	}

	private onClickUnlock(){
		if(SlotCommon.HallConfig.USER_INFO_DATA.diamond < this.m_unlockDiamond){
			UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW);
			return;
		}
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		HttpManager.adSlotUnlock((isSuccess: boolean)=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if(isSuccess){
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_DIAMOND);
				this.openDoor();
			}
		});
	}
}
