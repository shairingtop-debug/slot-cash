import { _decorator, Component, Node, Label, Animation, ParticleSystem, AudioClip, AudioSource, find, Button, Prefab } from 'cc';
import { AudioManager } from '../Controller/AudioManager';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import ConsoleLog from '../Utils/ConsoleLog';
import CustomTools from '../Utils/CustomTools';
import { CustomCommonButton } from './CustomCommonButton';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = OnlineCollectBtn
 * DateTime = Thu Mar 10 2022 09:47:18 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = OnlineCollectBtn.ts
 * FileBasenameNoExtension = OnlineCollectBtn
 * URL = db://assets/Main/script/Model/OnlineCollectBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

@ccclass('OnlineCollectBtn')
export class OnlineCollectBtn extends Component {
	@property({ type: Prefab, displayName:'' })
	private collectLotteryView: Prefab = null;

	@property(Label)
	private m_lblTime: Label = null;

	@property(Node)
	private m_collectNode: Node = null;

	@property(Node)
	private m_completeNode: Node = null;

	@property(ParticleSystem)
	private m_coinEffect: ParticleSystem = null;

	@property(AudioClip)
	private m_audioClip: AudioClip = null;

	@property(AudioSource)
	private m_audioSource: AudioSource = null;

	@property(Button)
	private m_btnCollect: Button = null;

	@property(Button)
	private m_btnLottery: Button = null;

	@property(Node)
	private m_btnLotteryCollect: Node = null;

	@property(Node)
	private m_coinCollectNode: Node = null;

	private m_animation: Animation = null;
	private m_intervalId: number = -1;
	private m_isEnable: boolean = true;

	start() {
		this.m_animation = this.node.getComponent(Animation);
		if (!SlotCommon.HallConfig.ONLINE_REWARD_INFO) {
			this.completeCollect();
		} else {
			this.startTime();
		}
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_TIME, this.startTime.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_RECVIVE_RESULT, this.collectResult.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SUB_VIEW, (isShow: boolean) => {
			this.m_isEnable = !isShow;
		}, this);
	}

	private startTime() {
		this.m_animation.stop();
		this.unscheduleAllCallbacks();
		if (SlotCommon.HallConfig.ONLINE_REWARD_INFO.isAd) {
			this.m_btnLotteryCollect.active = false;
			this.m_btnLottery.interactable = false;
			this.m_coinCollectNode.active = false;
			this.m_btnLottery.node.active = true;
		} else {
			this.m_btnLottery.node.active = false;
			this.m_coinCollectNode.active = true;
			this.m_completeNode.active = false;
			this.m_collectNode.active = false;
			this.m_btnCollect.interactable = false;
		}
		this.m_lblTime.node.parent.active = true;
		let second = SlotCommon.HallConfig.ONLINE_REWARD_INFO.time;
		if (second == 0) {
			this.setCanCollect();
			return;
		}
		this.m_lblTime.string = CustomTools.secondFormat(second);
		clearInterval(this.m_intervalId);
		this.m_intervalId = setInterval(() => {
			second--;
			if (this.m_lblTime) {
				this.m_lblTime.string = CustomTools.secondFormat(second);
				if (second == 0) {
					this.setCanCollect();
				}
			}
		}, 1000);
	}

	onEnable() {
		this.m_isEnable = true;
	}

	onDisable() {
		this.m_isEnable = false;
	}

	private setCanCollect() {
		clearInterval(this.m_intervalId);
		if (SlotCommon.HallConfig.ONLINE_REWARD_INFO.isAd) {
			this.m_btnLottery.node.active = true;
			this.m_btnLotteryCollect.active = true;
			this.m_btnLottery.interactable = true;
			this.m_coinCollectNode.active = false;
		} else {
			this.m_btnLottery.node.active = false;
			this.m_coinCollectNode.active = true;
			this.m_completeNode.active = false;
			this.m_collectNode.active = true;
			this.m_btnCollect.interactable = true;
			this.m_animation.play();
			this.scheduleOnce(this.showCoinEffect.bind(this), 0.8);
		}
		
		this.m_lblTime.node.parent.active = false;
	}

	private showCoinEffect() {
		if (this.m_isEnable) {
			AudioManager.getInstance().playSound(this.m_audioClip, this.m_audioSource);
			this.m_coinEffect.play();
		}
		this.scheduleOnce(this.showCoinEffect.bind(this), 2.2);
	}

	private collectResult(rewardNum: number) {
		// ConsoleLog.getInstance().info(this, `获得在线奖励${rewardNum}金币，第${SlotCommon.HallConfig.ONLINE_REWARD_INFO.times}次，共${SlotCommon.HallConfig.ONLINE_REWARD_INFO.max}次`);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		if (rewardNum == 0) {
			this.setCanCollect();
			return;
		}
		let parent = null;
		if (SlotCommon.HallConfig.USER_INFO_DATA.exp_percent == 0 && (SlotCommon.HallConfig.USER_INFO_DATA.coins == 2000000 || SlotCommon.HallConfig.USER_INFO_DATA.coins == 2200000)) {
			parent = find("UICanvas");
		}
		UIManager.getInstance().showCoinEffect(this.node.worldPosition, null, parent);
		if (SlotCommon.HallConfig.ONLINE_REWARD_INFO && SlotCommon.HallConfig.ONLINE_REWARD_INFO.times >= SlotCommon.HallConfig.ONLINE_REWARD_INFO.max - 1) {
			this.completeCollect();
		}
	}

	private completeCollect() {
		this.m_lblTime.node.parent.active = false;
		this.m_completeNode.active = true;
		this.m_collectNode.active = false;
		this.m_btnCollect.interactable = false;
	}

	private onClick() {
		this.m_btnCollect.interactable = false;
		this.m_animation.stop();
		this.unscheduleAllCallbacks();
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_ONLINE_REWARD_COLLECT);
	}

	private onClickLottey() {
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.COLLECT_LOTTERY_VIEW, this.collectLotteryView);
	}

	onDestroy() {
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_TIME, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_RECVIVE_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SUB_VIEW, this);
		clearInterval(this.m_intervalId);
	}
}
