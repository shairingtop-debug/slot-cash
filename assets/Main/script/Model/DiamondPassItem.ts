
import { _decorator, Component, Node, Label, Sprite, SpriteFrame, Button, v3, Tween, tween, Vec3 } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import ConsoleLog from '../Utils/ConsoleLog';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = DiamondPassItem
 * DateTime = Fri Aug 12 2022 17:58:16 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = DiamondPassItem.ts
 * FileBasenameNoExtension = DiamondPassItem
 * URL = db://assets/Main/script/Model/DiamondPassItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('DiamondPassItem')
export class DiamondPassItem extends Component {
	@property(Label)
	private m_lblLevel: Label = null;

	@property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	@property(Sprite)
	private m_payIcon: Sprite = null;

    @property(Label)
	private m_lblPayReward: Label = null;

	@property(Node)
	private m_coverPayNode: Node = null;

	@property(Label)
	private m_lblPayWorthTip: Label = null;

	@property(Node)
	private m_checkPayNode: Node = null;

	@property(Button)
	private m_btnPay: Button = null;

	@property(Node)
	private m_lockPayNode: Node = null;

	@property(Sprite)
	private m_freeIcon: Sprite = null;

	@property(Label)
	private m_lblFreeReward: Label = null;

	@property(Node)
	private m_coverFreeNode: Node = null;

	@property(Node)
	private m_checkFreeNode: Node = null;

	@property(Node)
	private m_lockFreeNode: Node = null;

	@property(Button)
	private m_btnFree: Button = null;

	private m_rewardInfo: SlotCommon.PASS_REWARD_INFO = null;

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS_REWARD, this.updateStatus.bind(this), this);
	}

	private updateStatus(updateInfo: any){
		const list = SlotCommon.HallConfig.DIAMOND_PASS_CONFIG.rewardList[this.m_rewardInfo.level];

		const passId = updateInfo['passId'];
		if (passId == this.m_rewardInfo.freeId){
			this.m_rewardInfo.isReceiveFree = true;
			list.isReceiveFree = true;
			this.initFreeShow();
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS);
			return;
		}

		if (passId == this.m_rewardInfo.payId) {
			this.m_rewardInfo.isReceivePay = true;
			list.isReceivePay = true;
			this.initPayShow();
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS);
			return;
		}
	}

	initItem(rewardInfo: SlotCommon.PASS_REWARD_INFO){
		if (this.m_rewardInfo && !this.checkIsUpdate(this.m_rewardInfo, rewardInfo)){
			ConsoleLog.getInstance().info(this, `RewardLevel${rewardInfo.level+1}:无需更新`);
			return;
		}
		this.m_rewardInfo = CustomTools.copyJsonObj(rewardInfo);
		this.m_lblLevel.string = `LV.${rewardInfo.level}`;

		this.initPayShow();
		this.initFreeShow();
	}

	private initPayShow(){
		this.m_btnPay.interactable = true;

		Tween.stopAllByTarget(this.m_btnPay.node);

		const rewardInfo = this.m_rewardInfo;
		this.m_payIcon.spriteFrame = this.m_iconFrames[rewardInfo.payType - 1];
		switch (rewardInfo.payType) {
			case -1:
				this.m_payIcon.node.active = false;
				this.m_lblPayReward.node.active = false;
				this.m_btnPay.interactable = false;
				break;
			case 1:
				this.m_lblPayReward.string = "$" + rewardInfo.payWorth;
				this.m_lblPayWorthTip.string = "$"+`${rewardInfo.payWorth} Worth of Coins`;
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

		if (rewardInfo.isReceivePay) {
			this.m_lockPayNode.active = false;
			this.m_coverPayNode.active = true;
			this.m_checkPayNode.active = true;
			this.m_btnPay.interactable = false;
			return;
		}

		if (rewardInfo.isLock) {
			this.m_coverPayNode.active = true;
			this.m_lockPayNode.active = true;
		} else {
			const isBuy = rewardInfo.isBuyBase || rewardInfo.isBuyHigh;
			this.m_coverPayNode.active = !isBuy;
			this.m_lockPayNode.active = !isBuy;
			if(isBuy){
				tween(this.m_btnPay.node).repeatForever(tween().to(0.4, {scale:v3(1.2, 1.2, 1)}).to(0.4, {scale:Vec3.ONE})).start();
			}
		}
		this.m_checkPayNode.active = false;
	}

	private initFreeShow(){
		this.m_btnFree.interactable = true;

		Tween.stopAllByTarget(this.m_btnFree.node);

		const rewardInfo = this.m_rewardInfo;
		this.m_freeIcon.spriteFrame = this.m_iconFrames[rewardInfo.freeType - 1];
		switch (rewardInfo.freeType) {
			case -1:
				this.m_coverFreeNode.parent.active = false;
				this.m_btnFree.interactable = false;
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

		if (rewardInfo.isReceiveFree) {
			this.m_lockFreeNode.active = false;
			this.m_coverFreeNode.active = true;
			this.m_checkFreeNode.active = true;
			this.m_btnFree.interactable = false;
			return;
		}

		this.m_coverFreeNode.active = rewardInfo.isLock;
		this.m_lockFreeNode.active = rewardInfo.isLock;
		this.m_checkFreeNode.active = false;
		if(!rewardInfo.isLock){
			tween(this.m_btnFree.node).repeatForever(tween().to(0.4, { scale: v3(1.2, 1.2, 1) }).to(0.4, { scale: Vec3.ONE })).start();
		}
	}

	private checkIsUpdate(oldInfo: SlotCommon.PASS_REWARD_INFO, newInfo: SlotCommon.PASS_REWARD_INFO): boolean{
		for (let key in oldInfo){
			const oldValue = oldInfo[key];
			const newValue = newInfo[key];
			if(oldValue != newValue){
				return true;
			}
		}
		return false;
	}

	private onClickPay(){
		ConsoleLog.getInstance().info(this, this.m_rewardInfo.payId);
		const isBuy = this.m_rewardInfo.isBuyBase || this.m_rewardInfo.isBuyHigh;
		if (isBuy){
			if (this.m_rewardInfo.isLock){
				if (this.m_rewardInfo.payType == 1){
					this.showWorthTip();
				} else {
					//不做任何操作
				}
			} else {
				//领取奖励
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS_REWARD_RECEIVED, { passId: this.m_rewardInfo.payId });
			}
		} else {
			//弹出通行证购买界面
			UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DIAMOND_PASS_BUY_VIEW, false);
		}
	}

	private onClickFree() {
		ConsoleLog.getInstance().info(this, this.m_rewardInfo.freeId);
		if (this.m_rewardInfo.isLock) {
			//不做任何操作
		} else {
			//领取奖励
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS_REWARD_RECEIVED, { passId: this.m_rewardInfo.freeId });
		}
	}

	private showWorthTip(){
		const tipView = this.m_lblPayWorthTip.node.parent;
		if (tipView.active) {
			Tween.stopAllByTarget(tipView);
			tipView.active = false;
			return;
		}
		tipView.active = true;
		tween(tipView).delay(2).call(() => {
			tipView.active = false;
		}).start();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS_REWARD, this);
	}
}
