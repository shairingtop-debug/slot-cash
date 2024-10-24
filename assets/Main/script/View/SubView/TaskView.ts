
import { _decorator, Component, Node, Prefab, instantiate, Label, tween, v3, Event, Toggle, log, Vec3 } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { TaskItem } from '../../Model/TaskItem';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
import { SubView } from './SubView';
import { TaskDiamondPassView } from './TaskDiamondPassView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = TaskView
 * DateTime = Tue Jan 11 2022 20:25:02 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = TaskView.ts
 * FileBasenameNoExtension = TaskView
 * URL = db://assets/Main/script/View/SubView/TaskView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('TaskView')
export class TaskView extends SubView {
	@property(Toggle)
	private m_tabToggles: Toggle[] = [];

	@property(Prefab)
	private m_taskItemFab: Prefab = null;

	@property(Node)
	private m_dailyContent: Node = null;

	@property(Node)
	private m_weeklyNode: Node = null;

	@property(Label)
	private m_lblDailyTime: Label = null;

	@property(Node)
	private m_allCompleteNode: Node = null;

	@property(TaskDiamondPassView)
	private m_diamondPassView: TaskDiamondPassView = null;

	@property(Node)
	private m_dailyInfoView: Node = null;

	@property(Node)
	private m_diamondInfoView: Node = null;

	@property(Node)
	private m_passRedpoint: Node = null;

	private m_taskItemList: { [name: string]: TaskItem} = {};

	private m_countDownTime: number = 0;

	private m_dailyTimeout: number = -1;
	private m_tabIndex: number = 1;

	showView(tabIndex: number, cb: () => void) {
		if(!tabIndex){
			tabIndex = 1;
		} 
		this.m_tabIndex = tabIndex;
	}

	onLoad(){
		super.onLoad();
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_DAILY, this.initDailyUI.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_WEEKLY, this.initWeeklyUI.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_RECEIVE_RESULT, this.onRecvTaskRecviveResult.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS, this.updatePassRedpoint.bind(this), this);
	}

	private updatePassRedpoint(){
		this.m_passRedpoint.active = false;
		for (let rewardData of SlotCommon.HallConfig.DIAMOND_PASS_CONFIG.rewardList) {
			if (!rewardData.isLock) {
				if (!rewardData.isReceiveFree) {
					this.m_passRedpoint.active = true;
					return;
				}
				if ((rewardData.isBuyBase || rewardData.isBuyHigh) && !rewardData.isReceivePay) {
					this.m_passRedpoint.active = true;
					return;
				}
			}
		}
	}

	start(){
		this.m_tabToggles[this.m_tabIndex-1].isChecked = true;
		this.onClickTab(null, this.m_tabIndex);
	}

	private clearItems(){
		for(let key in this.m_taskItemList){
			delete this.m_taskItemList[key];
			this.m_taskItemList[key] = null;
		}
		this.m_taskItemList = {};
	}

	private initDailyUI(data: any){
		// { "taskList": [
		// 	{ "awardCoins": 10000, "targetSpin": 40, "description": "Spin 40 times", "targetLogin": 0, "targetBigWin": 0, "targetWinCoins": 0, "progress": 100, "targetPlay": 0, "targetBetCoins": 0, "hasReceived": 0, "taskId": 1, "awardPoints": 10 }, 
		// 	{ "awardCoins": 10000, "targetSpin": 0, "description": "Win 10000000 coins", "targetLogin": 0, "targetBigWin": 0, "targetWinCoins": 10000000, "progress": 0, "targetPlay": 0, "targetBetCoins": 0, "hasReceived": 0, "taskId": 2, "awardPoints": 10 }, 
		// 	{ "awardCoins": 10000, "targetSpin": 0, "description": "Bet 20000000 coins", "targetLogin": 0, "targetBigWin": 0, "targetWinCoins": 0, "progress": 0, "targetPlay": 0, "targetBetCoins": 10000000, "hasReceived": 0, "taskId": 3, "awardPoints": 10 }
		// 	] 
		// }
		this.m_countDownTime = data['countDown'];
		const dailyList = data['taskList'];

		clearTimeout(this.m_dailyTimeout);
		this.countDownDailyTime();

		tween(this.m_lblDailyTime.node.parent).to(0.1, {scale: v3(1, 1, 0)}).start();

		this.m_dailyContent.destroyAllChildren();
		this.clearItems();
		let index: number = 0;
		for(let i=0, count = dailyList.length; i<count; i++){
			const data = dailyList[i];
			if (data['hasReceived']) {
				continue;
			}
			let info: SlotCommon.TASK_INFO = {
				award_coin: data['awardCoins'],
				award_pts: data['awardPoints'], 
				award_diamond: 0,
				percent: data['progress'],
				is_received: data['hasReceived'],
				target: data['description']
			}

			const taskId = data['taskId'];

			const item = instantiate(this.m_taskItemFab);
			const cpt = item.getComponent(TaskItem);
			cpt.initItem(taskId, info, index==0);
			item.parent = this.m_dailyContent;

			this.m_taskItemList[String(taskId)] = cpt;

			index++;
		}
		this.m_allCompleteNode.active = this.m_dailyContent.children.length==0;
	}

	private countDownDailyTime() {
		if(!this.m_dailyContent.active){
			return;
		}
		if (this.m_countDownTime == 0) {
			this.onClickClose();
			return;
		}
		this.m_countDownTime--;
		this.m_lblDailyTime.string = CustomTools.secondFormat(this.m_countDownTime);
		this.m_dailyTimeout = setTimeout(()=>{
			this.countDownDailyTime();
		}, 1000);
	}

	private initWeeklyUI(data: any) {
		const weeklyList = data['taskList'];
		this.m_weeklyNode.destroyAllChildren();
		this.clearItems();
		let index: number = 0;
		for (let i = 0, count = weeklyList.length; i < count; i++) {
			const data = weeklyList[i];
			if (data['hasReceived']){
				continue;
			}
			let info: SlotCommon.TASK_INFO = {
				award_coin: data['awardCoins'],
				award_pts: data['awardPoints'],
				award_diamond: 0,
				percent: data['progress'],
				is_received: data['hasReceived'],
				target: data['description']
			}

			const taskId = data['taskId'];

			const item = instantiate(this.m_taskItemFab);
			const cpt = item.getComponent(TaskItem);
			cpt.initItem(taskId, info, true);
			item.parent = this.m_weeklyNode;

			this.m_taskItemList[String(taskId)] = cpt;

			index++;
		}
		this.m_allCompleteNode.active = this.m_weeklyNode.children.length == 0;
	}

	private onRecvTaskRecviveResult(info: any){
		// { "result": 1, "awardCoins": 10000, "awardPoints": 10 }
		if (info['result'] != 1){
			//领取奖励失败
			return;
		}
		const rewardInfo: SlotCommon.REWARD_TYPE = {
			id: info['taskId'],
			coinNum: info['awardCoins'],
			ptsNum: info['awardPoints']
		}
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.TASK_REWARD_VIEW, true, rewardInfo, (taskId: number)=>{
			this.removeTaskItemWithId(taskId);
		});
	}

	private removeTaskItemWithId(taskId: number){
		const item = this.m_taskItemList[String(taskId)];
		item && item.removeItem();
		const nextItem = this.m_taskItemList[String(taskId+1)];
		if (nextItem){
			this.scheduleOnce(() => {
				nextItem.setIsCurrent();
			}, 0.6);
		}
	}

	private onClickTab(toggle: Toggle, index: number){
		for(let i=0; i<this.m_tabToggles.length; i++){
			this.m_tabToggles[i].interactable = index-1!=i;
		}
		switch (Number(index)){
			case 1:
				this.m_lblDailyTime.node.parent.scale = v3(0, 0, 1);
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_TASK_DAILY);
				break;
			case 2:
				this.unscheduleAllCallbacks();
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_TASK_WEEKLY);
				break;
			case 3:
				this.unscheduleAllCallbacks();
				this.m_diamondPassView.refreshView();
				this.m_allCompleteNode.active = false;
				break;
			default:
				break;
		}
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.TASK_VIEW);
	}

	private onClickDailyInfo(){
		this.m_dailyInfoView.scale = Vec3.ZERO;
		this.m_dailyInfoView.parent.active = true;
		tween(this.m_dailyInfoView).to(0.4, {scale: Vec3.ONE}, {easing: "backOut"}).start();
	}

	private onClickDailyInfoClose() {
		this.m_dailyInfoView.parent.active = false;
	}

	private onClickDiamondInfo() {
		this.m_diamondInfoView.scale = Vec3.ZERO;
		this.m_diamondInfoView.parent.active = true;
		tween(this.m_diamondInfoView).to(0.4, { scale: Vec3.ONE }, { easing: "backOut" }).start();
	}

	private onClickDiamondInfoClose() {
		this.m_diamondInfoView.parent.active = false;
	}
    
	onDestroy(){
		super.onDestroy();
		clearTimeout(this.m_dailyTimeout);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_DAILY, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_RECEIVE_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_WEEKLY, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS, this);
	}
}
