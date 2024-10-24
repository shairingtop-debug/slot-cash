
import { _decorator, Component, Node, Label, v3, log, tween, Tween, Sprite, color, Button, UIOpacity } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager, REWARD_VIDEO_AD_ID } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { LotteryCollectView } from './LotteryCollectView';
import { SubView } from './SubView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = CollectLotteryView
 * DateTime = Thu Aug 11 2022 17:56:50 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = CollectLotteryView.ts
 * FileBasenameNoExtension = CollectLotteryView
 * URL = db://assets/Main/script/View/SubView/CollectLotteryView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

@ccclass('CollectLotteryView')
export class CollectLotteryView extends SubView {
	@property(Node)
	private m_lotteyNode: Node = null;

	@property(Label)
	private m_lblMax: Label = null;

	@property(Node)
	private m_tipNode: Node = null;

	@property(Button)
	private m_btnSpin: Button = null;

	@property(LotteryCollectView)
	private m_collectView: LotteryCollectView = null;

	@property(Node)
	private m_btnClose: Node = null;

	showView(args: any, cb: () => void) {
		tween(this.m_tipNode).repeatForever(tween().by(2, { angle: -20 }).by(2, { angle: 20 })).start();
		if(!SlotCommon.HallConfig.ONLINE_LOTTERY_CONFIG){
			NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_LOTTERY_CONFIG, this.initLabels.bind(this), this);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.SC_WHEEL_HOURLY);
		} else {
			this.initLabels();
		}

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_LOTTERY_RESULT, this.startLottery.bind(this), this);
	}

	private initLabels() {
		const configList = SlotCommon.HallConfig.ONLINE_LOTTERY_CONFIG;
		const labels = this.m_lotteyNode.getComponentsInChildren(Label);
		for (let i = 0, count = configList.length; i < count; i++) {
			const label = labels[i];
			const bonus = configList[i].reward;
			label.string = CustomTools.bigNumber2Short(bonus, 1);
			if (i == 0) {
				this.m_lblMax.string = label.string;
			}
		}
	}

	private onClickSpin() {
		this.m_btnSpin.interactable = false;
		// this.m_btnClose.active = false;
		Tween.stopAllByTarget(this.m_tipNode);
		tween(this.m_tipNode).to(0.2, { scale: v3(2, 2, 1) }).call(() => {
			this.m_tipNode.destroy();
		}).start();
		tween(this.m_tipNode.addComponent(UIOpacity)).to(0.2, { opacity: 0 }).start();


		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_GP_HOURLY_WHEEL);
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.ONLINE_LOTTERY, (isSuccess: boolean, msg?: string) => {
			if (!isSuccess) {
				//toast显示msg
				UIManager.getInstance().showToast(msg);
				this.m_btnSpin.interactable = true;
				// this.m_btnClose.active = true;
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_GP_HOURLY_WHEEL);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_WHEEL_HOURLY_SPIN);
		});
		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_WHEEL_HOURLY_SPIN);
	}

	private startLottery(data: any){
		const code = data['rewardCode'];
		const index = code-1;
		const rotate = -360*5-index*22.5;
		tween(this.m_lotteyNode).by(5, {angle: rotate}, {easing: "quadInOut"}).delay(1).call(()=>{
			this.m_collectView.showView(data['reward'], data['vipBonus']);
		}).start();
	}

	private onCLickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.COLLECT_LOTTERY_VIEW);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_LOTTERY_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_LOTTERY_CONFIG, this);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
	}

	/**
	 * 计算圆盘上label位置坐标以及自转角度
	 */
	// setLabelPos(){
	// 	const labels = this.m_lotteyNode.getComponentsInChildren(Label);
	// 	const angle = 22.5;
	// 	const nodeAngle = -90;
	// 	const r = 300;
	// 	let index = 0;
	// 	for (let label of labels) {
	// 		const a = 90 - index * angle;
	// 		const labelNode = label.node;
	// 		const x = r * Math.cos(a * Math.PI / 180);
	// 		const y = r * Math.sin(a * Math.PI / 180);
	// 		labelNode.position = v3(x, y);
	// 		labelNode.angle = nodeAngle - angle * index;
	// 		index++;
	// 		log(x, y, labelNode.angle);
	// 	}
	// }
}
