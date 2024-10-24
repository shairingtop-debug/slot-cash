
import { _decorator, Component, Node, Label, tween, v3, Vec3 } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager, REWARD_VIDEO_AD_ID } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = RewardVideoAlertView
 * DateTime = Sat Apr 02 2022 14:00:18 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = RewardVideoAlertView.ts
 * FileBasenameNoExtension = RewardVideoAlertView
 * URL = db://assets/Main/script/View/SubView/RewardVideoAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('RewardVideoAlertView')
export class RewardVideoAlertView extends AlertView {
	@property(Label)
	private m_lblReward: Label = null;

	showView(args: any, cb: () => void) {
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIDEO_AD_REWARD, (rewardNum: number)=>{
			this.m_lblReward.string = CustomTools.bigNumber2Str(rewardNum);
			tween(this.m_lblReward.node.parent).to(0.2, { scale: Vec3.ONE }, { easing: "backOut"}).start();
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		}, this);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_AD_COINS);
	}

	private onClickOpen(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_REWARD_VIDEO);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.GET_COIN, (isSuccess: boolean, msg?: string) => {
			if (!isSuccess) {
				//toast显示msg
				UIManager.getInstance().showToast(msg);
				return;
			}
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIDEO_VIEW);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_AD_COMPLETE);
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_REWARD_VIDEO);
		});
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIDEO_VIEW);
	}

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIDEO_AD_REWARD, this);
	}
}