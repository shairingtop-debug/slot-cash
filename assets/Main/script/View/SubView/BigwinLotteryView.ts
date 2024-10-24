
import { _decorator, Component, Node, Label, v3, log, tween, Tween, Sprite, color, Button, UIOpacity, Prefab } from 'cc';
import { HttpManager } from '../../Controller/network/HttpManager';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager, REWARD_VIDEO_AD_ID } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { LotteryCollectView } from './LotteryCollectView';
import { SubView } from './SubView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BigwinLotteryView
 * DateTime = Thu Aug 11 2022 17:56:50 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BigwinLotteryView.ts
 * FileBasenameNoExtension = BigwinLotteryView
 * URL = db://assets/Main/script/View/SubView/BigwinLotteryView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

@ccclass('BigwinLotteryView')
export class BigwinLotteryView extends SubView {
	@property({ type: Prefab, displayName:'' })
	private bigWinView: Prefab = null;

	@property(Node)
	private m_lotteyNode: Node = null;

	@property(Label)
	private m_lblWin: Label = null;

	@property(Button)
	private m_btnSpin: Button = null;

	@property(LotteryCollectView)
	private m_collectView: LotteryCollectView = null;

	@property(Label)
	private m_lblPrice: Label = null;

	@property(Node)
	private m_btnClose: Node = null;

	private m_cb: () => void = null;
	private m_totalNum: number = 0;
	private m_isShowBigwin: boolean = false;

	showView(args: any, cb: () => void) {
		this.m_totalNum = args['reward'];
		this.m_lblWin.string = this.m_totalNum.toFixed(2);
		this.m_lblPrice.string = "$"+(Number(args['price'])/100).toFixed(2);
		this.m_cb = cb;
		if(!SlotCommon.HallConfig.BIGWIN_LOTTERY_CONFIG){
			NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BIGWIN_LOTTERY_CONFIG, this.initLabels.bind(this), this);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.SC_WHEEL_HOURLY);
		} else {
			this.initLabels();
		}

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BIGWIN_LOTTERY_RESULT, this.startLottery.bind(this), this);
		// this.setLabelPos();
	}

	private initLabels() {
		const configList = SlotCommon.HallConfig.BIGWIN_LOTTERY_CONFIG;
		const labels = this.m_lotteyNode.getComponentsInChildren(Label);
		for (let i = 1, count = configList.length; i < count; i++) {
			const label = labels[i-1];
			const times = configList[i].times;
			label.string = "x" + times;
		}
	}

	private onClickSpin() {
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		this.scheduleOnce(()=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		}, 3);

		// this.m_btnClose.active = false;

		// PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_GP_SPIN_WHEEL);
		// UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW, false);
		// PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.BIG_WIN_LOTTERY, (isSuccess: boolean, msg?: string) => {
		// 	if (!isSuccess) {
		// 		//toast显示msg
		// 		UIManager.getInstance().showToast(msg);
		// 		this.m_btnSpin.interactable = true;
		// 		// this.m_btnClose.active = true;
		// 		return;
		// 	}
		// 	PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_GP_SPIN_WHEEL);
		// 	WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_WHEEL_WIN_SPIN);
		// });
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_WHEEL_WIN_SPIN);
	}

	private startLottery(data: any){
		this.m_btnSpin.interactable = false;
		UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		const code = data['timesCode'];
		this.m_totalNum += (data['reward']/100);
		const index = code-1;
		const rotate = -360*5-index*18;
		tween(this.m_lotteyNode).by(5, {angle: rotate}, {easing: "quadInOut"}).delay(1).call(()=>{
			this.m_collectView.showView(this.m_totalNum, data['vipBonus']/100);
			// this.m_totalNum += data['vipBonus']/100;
			this.m_isShowBigwin = true;
			this.scheduleOnce(()=>{
				UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.BIGWIN_LOTTERY_VIEW);
			}, 3);
		}).start();
	}

	private showBigWin(){
		const multiple = this.m_totalNum / SlotCommon.SlotConfig.BET_DATA.bet;
		let index = 0;
		if (multiple >= SlotCommon.MULTIPLE.BIG_WIN) {
			if (multiple < SlotCommon.MULTIPLE.HUGE_WIN) {
				index = 0;
			} else if (multiple < SlotCommon.MULTIPLE.MEGA_WIN) {
				index = 1;
			} else if (multiple < SlotCommon.MULTIPLE.MASSIVE_WIN) {
				index = 2;
			} else if (multiple < SlotCommon.MULTIPLE.EPIC_WIN) {
				index = 3;
			} else if (multiple < SlotCommon.MULTIPLE.AMAZING_WIN) {
				index = 4;
			} else if (multiple < SlotCommon.MULTIPLE.LEGENDARY) {
				index = 5;
			} else if (multiple < SlotCommon.MULTIPLE.JACKPOT) {
				index = 6;
			} else {
				index = 7;
			}
		}
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, ALEERT_VIEW_NAME.BIG_WIN_VIEW, this.bigWinView, true, { num: Number(this.m_totalNum.toFixed(2)), index: index, isOpenLottery: false }, this.m_cb);
	}

	private onClickClose(){
		this.m_cb && this.m_cb();
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.BIGWIN_LOTTERY_VIEW);
	}

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BIGWIN_LOTTERY_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BIGWIN_LOTTERY_CONFIG, this);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		if(this.m_isShowBigwin){
			this.showBigWin();
			return;
		}
		// Add By Zack@20230801
		NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_FIRST_RECHARGE);
	}

	/**
	 * 计算圆盘上label位置坐标以及自转角度
	 */
	// setLabelPos(){
	// 	const labels = this.m_lotteyNode.getComponentsInChildren(Label);
	// 	const angle = 18;
	// 	const nodeAngle = -90;
	// 	const r = 320;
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
