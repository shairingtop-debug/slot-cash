
import { _decorator, Component, Node, SpriteFrame, Sprite, Label, Button, v3 } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = DiamondPassUnlockAlertView
 * DateTime = Wed Aug 17 2022 17:59:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = DiamondPassUnlockAlertView.ts
 * FileBasenameNoExtension = DiamondPassUnlockAlertView
 * URL = db://assets/Main/script/View/SubView/DiamondPassUnlockAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('DiamondPassUnlockAlertView')
export class DiamondPassUnlockAlertView extends AlertView {
	@property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	@property(Sprite)
	private m_payIcon: Sprite = null;

	@property(Label)
	private m_lblPayReward: Label = null;

	@property(Sprite)
	private m_freeIcon: Sprite = null;

	@property(Label)
	private m_lblFreeReward: Label = null;

	@property(Node)
	private m_coverFreeNode: Node = null;

	@property(Node)
	private m_checkFreeNode: Node = null;

	@property(Button)
	private m_btnFree: Button = null;

	private m_rewardInfo: SlotCommon.PASS_REWARD_INFO = null;

	showView(level: any, cb: () => void) {
		const config = SlotCommon.HallConfig.DIAMOND_PASS_CONFIG;
		if(!config){
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DIAMOND_PASS_UNLOCK_VIEW);
			return;
		}
		const rewardInfo = config[level];
		if (!rewardInfo){
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DIAMOND_PASS_UNLOCK_VIEW);
			return;
		}
		this.initItem(rewardInfo);
	}

	onLoad() {
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS_REWARD, this.updateStatus.bind(this), this);
	}

	private updateStatus(updateInfo: any) {
		const passId = updateInfo['passId'];
		if (passId == this.m_rewardInfo.freeId) {
			this.m_btnFree.interactable = false;
			this.m_rewardInfo.isReceiveFree = true;
			this.m_coverFreeNode.active = true;
			this.m_checkFreeNode.active = true;
			return;
		}
	}

	private initItem(rewardInfo: SlotCommon.PASS_REWARD_INFO) {
		this.m_rewardInfo = CustomTools.copyJsonObj(rewardInfo);

		this.initPayShow();
		this.initFreeShow();
	}

	private initPayShow() {
		const rewardInfo = this.m_rewardInfo;
		this.m_payIcon.spriteFrame = this.m_iconFrames[rewardInfo.payType - 1];
		switch (rewardInfo.payType) {
			case -1:
				this.m_payIcon.node.parent.active = false;
				break;
			case 1:
				this.m_lblPayReward.string = "$" + rewardInfo.payWorth;
				this.m_payIcon.node.scale = v3(0.5, 0.5, 1);
				break;
			case 2:
				this.m_lblPayReward.node.active = false;
				this.m_payIcon.node.scale = v3(0.6, 0.6, 1);
				break;
			case 3:
				this.m_lblPayReward.string = String(rewardInfo.payWorth);
				this.m_payIcon.node.scale = v3(0.4, 0.4, 1);
				break;
		}
	}

	private initFreeShow() {
		const rewardInfo = this.m_rewardInfo;
		this.m_freeIcon.spriteFrame = this.m_iconFrames[rewardInfo.freeType - 1];
		switch (rewardInfo.freeType) {
			case -1:
				this.m_coverFreeNode.parent.active = false;
				return;
			case 1:
				this.m_lblFreeReward.string = "$" + rewardInfo.freeWorth;
				this.m_freeIcon.node.scale = v3(0.5, 0.5, 1);
				break;
			case 2:
				this.m_lblFreeReward.node.active = false;
				this.m_freeIcon.node.scale = v3(0.6, 0.6, 1);
				break;
			case 3:
				this.m_lblFreeReward.string = String(rewardInfo.freeWorth);
				this.m_freeIcon.node.scale = v3(0.4, 0.4, 1);
				break;
		}
	}

	private onClickPay() {
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DIAMOND_PASS_BUY_VIEW, false);
	}

	private onClickFree() {
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS_REWARD_RECEIVED, { passId: this.m_rewardInfo.freeId });
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DIAMOND_PASS_UNLOCK_VIEW);
	}

	onDestroy() {
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS_REWARD, this);
	}
}
