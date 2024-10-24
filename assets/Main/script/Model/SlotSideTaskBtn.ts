
import { _decorator, Component, Node, Sprite, Label, SpriteFrame, UITransform, size, UIOpacity, Button } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotSideTaskBtn
 * DateTime = Tue Mar 15 2022 15:11:41 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotSideTaskBtn.ts
 * FileBasenameNoExtension = SlotSideTaskBtn
 * URL = db://assets/Main/script/Model/SlotSideTaskBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SlotSideTaskBtn')
export class SlotSideTaskBtn extends Component {
	@property(Sprite)
	private m_progressBar: Sprite = null;

	@property(Sprite)
	private m_taskIcon: Sprite = null;

	@property(Node)
	private m_completeNode: Node = null;

	@property(Node)
	private m_infoNode: Node = null;

	@property(Label)
	private m_lblTask: Label = null;

	@property(SpriteFrame)
	private m_iconFrameList: SpriteFrame[] = [];

	private m_taskId: number = 0;
	private m_optCpt: UIOpacity = null;
	private m_btnCpt: Button = null;

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_UPDATE, this.setTask.bind(this), this);
	}

	onEnable(){
		if(!this.m_btnCpt){
			this.m_btnCpt = this.node.getComponent(Button);
			this.m_optCpt = this.node.getComponent(UIOpacity);
		}
		const taskInfo = SlotCommon.HallConfig.CURR_TASK_INFO;
		if (!taskInfo || taskInfo['taskId'] == 0) {
			this.m_optCpt.opacity = 0;
			this.m_btnCpt.interactable = false;
			return;
		}
		this.m_infoNode.active = true;
		this.scheduleOnce(() => {
			this.m_infoNode.active = false;
		}, 2);
		this.setTask(taskInfo);
	}

	onDisable(){
		this.unscheduleAllCallbacks();
		this.m_infoNode.active = false;
	}

	setTask(taskInfo: any){
		let taskId = taskInfo['taskId'];
		this.m_optCpt.opacity = 255;
		this.m_btnCpt.interactable = true;
		const taskProgress = taskInfo['process'];
		const str = taskInfo['description'];
		this.m_taskId = taskId;
		taskId = taskId%100-1;
		const iconFrame = this.m_iconFrameList[taskId];
		iconFrame && (this.m_taskIcon.spriteFrame = iconFrame);

		this.m_progressBar.fillRange = taskProgress/100;

		const oldHeight = this.m_lblTask.getComponent(UITransform).height;
		this.m_lblTask.string = str;
		this.m_lblTask.updateRenderData();
		const newHeight = this.m_lblTask.getComponent(UITransform).height;
		const infoNodeSize = this.m_infoNode.getComponent(UITransform);
		infoNodeSize.contentSize = size(infoNodeSize.width, infoNodeSize.height+newHeight-oldHeight);

		this.m_completeNode.active = taskProgress == 100;
	}

	private onClick(){
		if (this.m_infoNode.active) {
			this.unscheduleAllCallbacks();
			this.m_infoNode.active = false;
			return;
		}
		if(this.m_completeNode.active){
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_TASK_RECEIVE, { taskId: this.m_taskId });
		} else {
			this.m_infoNode.active = true;
			this.scheduleOnce(()=>{
				this.m_infoNode.active = false;
			}, 2);
		}
	}

	private onClickCheck(){
		this.unscheduleAllCallbacks();
		this.m_infoNode.active = false;
		UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.TASK_VIEW);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_UPDATE, this);
	}
}
