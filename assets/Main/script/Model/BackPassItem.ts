
import { _decorator, Component, Node, SpriteFrame, Sprite, Label, Toggle, Button, Tween, v3, tween, Vec3 } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BackPassItem
 * DateTime = Wed Sep 28 2022 15:03:19 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BackPassItem.ts
 * FileBasenameNoExtension = BackPassItem
 * URL = db://assets/Main/script/Model/BackPassItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackPassItem')
export class BackPassItem extends Component {
    @property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	@property(Toggle)
	private m_levelToggle: Toggle = null;

	@property(Label)
	private m_lblLevel: Label = null;

	@property(Sprite)
	private m_highIcon: Sprite = null;

	@property(Label)
	private m_lblHighReward: Label = null;

	@property(Node)
	private m_highCover: Node = null;

	@property(Node)
	private m_highChecked: Node = null;

	@property(Sprite)
	private m_freeIcon: Sprite = null;

	@property(Label)
	private m_lblFreeReward: Label = null;

	@property(Node)
	private m_freeCover: Node = null;

	@property(Node)
	private m_freeChecked: Node = null;

	@property(Button)
	private m_btnHigh: Button = null;

	@property(Button)
	private m_btnFree: Button = null;

	private m_rewardInfo: any = null;
	private m_isBuyHigh: boolean = false;

	onLoad() {
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_PASS_REWARD, this.updateStatus.bind(this), this);
	}

	private updateStatus(updateInfo: any) {
		const passId = updateInfo['passId'];
		if (passId == this.m_rewardInfo['freePassId']) {
			Tween.stopAllByTarget(this.m_btnHigh.node);
			this.m_rewardInfo['receiveFreeFlag'] = true;
			this.initFreeShow();
			return;
		}

		if (passId == this.m_rewardInfo['payPassId']) {
			Tween.stopAllByTarget(this.m_btnHigh.node);
			this.m_rewardInfo['receivePayFlag'] = true;
			this.initPayShow();
			return;
		}
	}

	initItem(isBuyHigh: boolean, rewardInfo: any) {
		this.m_isBuyHigh = isBuyHigh;
		
		this.m_rewardInfo = CustomTools.copyJsonObj(rewardInfo);

		const level = rewardInfo['passLevel']
		this.m_lblLevel.string = String(level);

		this.m_levelToggle.isChecked = !rewardInfo['lockFlag'];

		this.initPayShow();
		this.initFreeShow();
	}

	private initPayShow() {
		const rewardInfo = this.m_rewardInfo;

		const payType = rewardInfo['passRewardPayType'];
		this.m_highIcon.spriteFrame = this.m_iconFrames[payType - 1];
		switch (payType) {
			case -1:
				this.m_btnHigh.node.active = false;
				break;
			case 1:
				this.m_lblHighReward.string = CustomTools.bigNumber2Short(rewardInfo['passRewardPayCount']);
				this.m_highIcon.node.scale = v3(0.5, 0.5, 1);
				break;
			case 2:
				this.m_lblHighReward.node.active = false;
				this.m_highIcon.node.scale = v3(0.6, 0.6, 1);
				break;
			case 3:
				this.m_lblHighReward.string = String(rewardInfo['passRewardPayCount']);
				this.m_highIcon.node.scale = v3(0.4, 0.4, 1);
				break;
			case 1:
				this.m_lblHighReward.string = String(rewardInfo['passRewardPayCount']);
				this.m_highIcon.node.scale = v3(0.5, 0.5, 1);
				break;
		}

		if (rewardInfo['receivePayFlag']) {
			this.m_highCover.active = false;
			this.m_highChecked.active = true;
			this.m_btnHigh.interactable = false;
			return;
		}

		if (!rewardInfo['lockFlag']) {
			this.m_highCover.active = true;
			this.m_highChecked.active = false;
		} else {
			this.m_highCover.active = !this.m_isBuyHigh;
			if (this.m_isBuyHigh) {
				tween(this.m_btnHigh.node).repeatForever(tween().to(0.4, { scale: v3(1.2, 1.2, 1) }).to(0.4, { scale: Vec3.ONE })).start();
			}
		}
	}

	private initFreeShow() {
		this.m_btnFree.interactable = true;

		Tween.stopAllByTarget(this.m_btnFree.node);

		const rewardInfo = this.m_rewardInfo;
		const freeType = rewardInfo['passRewardFreeType']
		this.m_freeIcon.spriteFrame = this.m_iconFrames[freeType-1];
		switch (freeType) {
			case -1:
				this.m_btnFree.node.active = false;
				return;
			case 1:
				this.m_lblFreeReward.string = CustomTools.bigNumber2Short(rewardInfo['passRewardFreeCount']);
				this.m_freeIcon.node.scale = v3(0.5, 0.5, 1);
				break;
			case 2:
				this.m_lblFreeReward.node.active = false;
				this.m_freeIcon.node.scale = v3(0.6, 0.6, 1);
				break;
			case 3:
				this.m_lblFreeReward.string = String(rewardInfo['passRewardFreeCount']);
				this.m_freeIcon.node.scale = v3(0.4, 0.4, 1);
				break;
			case 1:
				this.m_lblFreeReward.string = String(rewardInfo['passRewardFreeCount']);
				this.m_freeIcon.node.scale = v3(0.5, 0.5, 1);
				break;
		}

		if (rewardInfo['receiveFreeFlag']) {
			this.m_freeCover.active = false;
			this.m_freeChecked.active = true;
			this.m_btnFree.interactable = false;
			return;
		}

		this.m_freeCover.active = rewardInfo['lockFlag'];
		this.m_freeChecked.active = false;
		if (!rewardInfo['lockFlag']) {
			tween(this.m_btnFree.node).repeatForever(tween().to(0.4, { scale: v3(1.2, 1.2, 1) }).to(0.4, { scale: Vec3.ONE })).start();
		}
	}

	private onClick(e, index:number){
		//0免费， 1付费
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_PASS_REWARD, { passId: index == 0 ? this.m_rewardInfo['freePassId'] : this.m_rewardInfo['payPassId']});
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_PASS_REWARD, this);
	}
}
