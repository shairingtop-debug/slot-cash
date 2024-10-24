
import { _decorator, Component, Node, Tween, tween, ProgressBar, Label, v2, v3 } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { SlotCommon } from '../Controller/SlotCommon';
import { TaskItemBoxInfoNode } from './TaskItemBoxInfoNode';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = TaskItem
 * DateTime = Tue Jan 11 2022 20:04:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = TaskItem.ts
 * FileBasenameNoExtension = TaskItem
 * URL = db://assets/Main/script/Model/TaskItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 * 
 */
 
@ccclass('TaskItem')
export class TaskItem extends Component {
	@property(Node)
	private m_currNode: Node = null;

	@property(TaskItemBoxInfoNode)
	private m_boxInfoView: TaskItemBoxInfoNode = null;

	@property(ProgressBar)
	private m_progress: ProgressBar = null;

	@property(Label)
	private m_lblPercent: Label = null;

	@property(Label)
	private m_lblPts: Label = null;

	@property(Label)
	private m_lblTarget: Label = null;

	@property(Node)
	private m_normalNode: Node = null;

	@property(Label)
	private m_lblIndex: Label = null;

	private m_taskId: number = 0;

	initItem(index: number, info: SlotCommon.TASK_INFO, isCurr: boolean){
		this.m_taskId = index;

		this.m_normalNode.active = !isCurr;
		this.m_currNode.active = isCurr;

		this.m_lblIndex.string = String(index);

		this.m_progress.progress = info.percent / 100;
		this.m_lblPercent.string = Math.floor(info.percent)+"%";
		if(info.award_pts == 0){
			this.m_lblPts.node.parent.active = false;
		} else {
			this.m_lblPts.string = String(info.award_pts);
		}
		this.m_lblTarget.string = String(info.target);
		this.m_boxInfoView.initData(info.award_coin, info.award_pts, info.award_diamond);
	}

	setIsCurrent(){
		this.m_currNode.active = true;
		this.m_normalNode.active = false;
	}

	private onClickBox(){
		if(this.m_progress.progress == 1){
			//领取奖励
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_TASK_RECEIVE, {taskId: this.m_taskId});
			return;
		}

		if(this.m_boxInfoView.node.active){
			Tween.stopAllByTarget(this.m_boxInfoView);
			this.m_boxInfoView.node.active = false;
			return;
		}
		this.m_boxInfoView.node.active = true;
		tween(this.m_boxInfoView).delay(2).call(()=>{
			this.m_boxInfoView.node.active = false;
		}).start();
	}
    
	removeItem(){
		tween(this.node).to(0.6, {scale: v3(0, 0, 0)}).call(()=>{
			this.node.destroy();
		}).start();
	}
}
