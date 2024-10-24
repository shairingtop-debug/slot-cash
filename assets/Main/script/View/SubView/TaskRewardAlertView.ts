
import { _decorator, Component, Node, Label, tween, v3, Sprite, color, director, TweenSystem } from 'cc';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = TaskRewardAlertView
 * DateTime = Mon Jan 17 2022 21:16:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = TaskRewardAlertView.ts
 * FileBasenameNoExtension = TaskRewardAlertView
 * URL = db://assets/Main/script/View/SubView/TaskRewardAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('TaskRewardAlertView')
export class TaskRewardAlertView extends AlertView {
	@property(Node)
	private m_titleNode: Node = null;

	@property(Label)
	private m_lblCoin: Label = null;

	@property(Label)
	private m_lblPts1: Label = null;

	@property(Label)
	private m_lblPts2: Label = null;

	private m_cb: (args?: any)=>void = null;

	private m_id?: number = 0;

	onLoad(){
		// super.onLoad();

		this.m_titleNode.scale = v3(0, 0, 0);
		this.m_lblCoin.node.parent.scale = v3(0, 0, 0);
		this.m_lblPts2.node.parent.scale = v3(0, 0, 0);
	}

	showView(rewardInfo: SlotCommon.REWARD_TYPE, cb: (args?: any) => void) {
		this.m_cb = cb;
		this.m_id = rewardInfo.id;

		const showNodes: Node[] = [this.m_titleNode];
		if (rewardInfo.coinNum != 0) {
			this.m_lblCoin.string = String(rewardInfo.coinNum);
			showNodes.push(this.m_lblCoin.node.parent);
		}

		if (rewardInfo.ptsNum != 0) {
			this.m_lblPts1.string = String(rewardInfo.ptsNum);
			this.m_lblPts2.string = String(rewardInfo.ptsNum);
			showNodes.push(this.m_lblPts2.node.parent);
		}

		this.showNode(showNodes);
	}
    
	private showNode(nodes: Node[]){
		if(nodes.length == 0){
			this.m_cb && this.m_cb(this.m_id);
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.TASK_REWARD_VIEW);
			return;
		}
		this.unscheduleAllCallbacks();
		const node = nodes.shift();
		node.active = true;
		const nodeUI = node.addComponent(Sprite);
		nodeUI.color = color(255, 255, 255, 0);
		let opt = 0;
		this.schedule(()=>{
			opt+=3;
			nodeUI.color = color(255, 255, 255, opt);
			if(opt >= 255){
				this.unscheduleAllCallbacks();
				this.schedule(()=>{
					opt -= 3;
					nodeUI.color = color(255, 255, 255, opt);
				}, 0.001, 100, 1);
			}
		}, 0.001, 100, 0);
		tween(node).to(0.1, { scale: v3(1, 1, 1) }, {easing: "backOut"}).delay(1).to(0.1, { scale: v3(0, 0, 0) }).call(() => {
			node.destroy();
			this.showNode(nodes);
		}).start();
	}
}
