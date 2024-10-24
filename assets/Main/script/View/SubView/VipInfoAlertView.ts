
import { _decorator, Component, Node, SpriteFrame, Sprite, Label, ProgressBar } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager, REWARD_VIDEO_AD_ID } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import ConsoleLog from '../../Utils/ConsoleLog';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { AlertView } from './AlertView';
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = VipInfoAlertView
 * DateTime = Tue Jan 11 2022 11:58:55 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = VipInfoAlertView.ts
 * FileBasenameNoExtension = VipInfoAlertView
 * URL = db://assets/Main/script/View/SubView/VipInfoAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('VipInfoAlertView')
export class VipInfoAlertView extends AlertView {
	@property(SpriteFrame)
	private m_bgFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	private m_levelFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	private m_levelLightFrames: SpriteFrame[] = [];

	@property(Sprite)
	private m_bg: Sprite = null;

	@property(Sprite)
	private m_currLevel: Sprite = null;

	@property(Sprite)
	private m_nextLevel: Sprite = null;

	@property(Node)
	private m_infoView: Node = null;

	@property(Node)
	private m_benefitsView: Node = null;

	@property(Sprite)
	private m_benefitsBg: Sprite = null;

	@property(Label)
	private m_lblCurr: Label = null;

	@property(Label)
	private m_lblTarget: Label = null;

	@property(Label)
	private m_lblProgress: Label = null;

	@property(ProgressBar)
	private m_progress: ProgressBar = null;

	@property(Label)
	private m_lbl2Next: Label = null;

	@property(Node)
	private m_adNode: Node = null;

	showView(args: any, cb: () => void) {
		HttpManager.uploadEvent(SlotCommon.EVENTS.VIP_ENTER);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this.updateVipView.bind(this), this);
		const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
		if (vipInfo){
			this.updateVipView();
		}
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_VIP_INFO);
	}

	private updateVipView(){
		const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
		if (!vipInfo.lockFlag) {
			this.m_adNode.active = false;
		}
		const vipIndex = vipInfo.vipLevel-1;
		this.m_bg.spriteFrame = this.m_bgFrames[vipIndex];
		this.m_benefitsBg.spriteFrame = this.m_bg.spriteFrame;
		this.m_currLevel.spriteFrame = this.m_levelLightFrames[vipIndex];
		this.m_nextLevel.spriteFrame = this.m_levelFrames[vipIndex + 1];

		this.m_lbl2Next.string = `${vipInfo.totalStars - vipInfo.currentStars}`;
		this.m_lblCurr.string = String(vipInfo.currentStars);
		this.m_lblTarget.string = String(vipInfo.totalStars);
		const progress = vipInfo.currentStars / vipInfo.totalStars;
		this.m_lblProgress.string = `${Math.floor(progress*100)}%`;
		this.m_progress.progress = progress;
	}

	onLoad() {
		super.onLoad();

		this.node.hasEventListener(Node.EventType.TOUCH_START);
	}

	private onClickClose() {
		if (this.m_infoView.active){
			this.m_infoView.active = false;
			return;
		}

		if (this.m_benefitsView.active) {
			this.m_benefitsView.active = false;
			return;
		}
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.VIP_INFO_VIEW);
		HttpManager.uploadEvent(SlotCommon.EVENTS.VIP_CLOSE);
	}

	private closeAlert(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.VIP_INFO_VIEW);
	}

	private onClickInfo(){
		this.m_infoView.active = true;
	}
    
	private onClickBenefits(){
		this.m_benefitsView.active = true;
	}

	private onClickAd() {
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_GP_VIP_UNLOCK);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.VIP_UNLOCK, (isSuccess: boolean, msg?: string) => {
			if (!isSuccess) {
				UIManager.getInstance().showToast(msg);
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_GP_VIP_UNLOCK);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_VIP_AD);
		});
	}

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this);
	}
}
