
import { _decorator, Component, Node, SpriteFrame, Sprite, RichText, Label, Button } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BackTaskItem
 * DateTime = Tue Sep 27 2022 17:15:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BackTaskItem.ts
 * FileBasenameNoExtension = BackTaskItem
 * URL = db://assets/Main/script/Model/BackTaskItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackTaskItem')
export class BackTaskItem extends Component {
    @property(SpriteFrame)
	private m_completeBgFrame: SpriteFrame = null;

	@property(Sprite)
	private m_bg: Sprite = null;

	@property(Node)
	private m_completeNode: Node = null;

	@property(Node)
	private m_btnCollect: Node = null;

	@property(RichText)
	private m_txtMission: RichText = null;

	@property(Label)
	private m_lblScore: Label = null;

	@property(Label)
	private m_lblCoin: Label = null;

	@property(Label)
	private m_lblDiamond: Label = null;

	@property(Node)
	private m_addNodes: Node[] = [];

	private m_taskCode: number = -1;
	private m_completeStr: string = "";

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_TASK_REWARD, this.setReceived.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_BACK_TASK_COMPLETE, this.setCanReceive.bind(this), this);
	}

	initItem(missionInfo: any){
		// {
        //     "taskType": 1, 
        //     "code": "0", 
        //     "receiveFlag": false, 
        //     "count": 1, 
		//	   "completeNum": 1,
        //     "text": "Collect | times Welcome Back 7-day party rewards", 
        //     "receivedFlag": false
		//     "coins": 1000,
		//     "diamonds": 100,
		//     "score": 10
        // }
		this.m_taskCode = missionInfo['code'];

		const txtArr: string[] = missionInfo['text'].split("|");
		const txtMission = `<outline color=#000000 width=2><color=#ffffff>${txtArr[0]}</color><color=#fffa3e>${missionInfo['completeNum']}/${missionInfo['count']}</color><color=#ffffff>${txtArr[1]}</color></outline>`;
		this.m_completeStr = `<outline color=#000000 width=2><color=#ffffff>${txtArr[0]}</color><color=#fffa3e>${missionInfo['count']}/${missionInfo['count']}</color><color=#ffffff>${txtArr[1]}</color></outline>`;
		this.m_txtMission.string = txtMission;

		let rewardNum: number = 0;

		const coinNum = missionInfo['coins'];
		if(coinNum){
			this.m_lblCoin.string = CustomTools.bigNumber2Short(coinNum);
			this.m_lblCoin.node.parent.active = true;
			rewardNum++;
		}

		const diamondNum = missionInfo['diamonds'];
		if (diamondNum) {
			this.m_lblDiamond.string = CustomTools.bigNumber2Str(diamondNum);
			this.m_lblDiamond.node.parent.active = true;
			rewardNum++;
		}

		const score = missionInfo['score'];
		if (score) {
			this.m_lblScore.string = CustomTools.bigNumber2Str(score);
			this.m_lblScore.node.parent.active = true;
			rewardNum++;
		}

		for(let i=0; i<rewardNum-1; i++){
			const addNode = this.m_addNodes[i];
			addNode && (addNode.active = true);
		}

		const isReceived: boolean = missionInfo['receivedFlag'];
		if(isReceived){
			this.m_btnCollect.active = false;
			this.m_completeNode.active = true;
			this.m_bg.spriteFrame = this.m_completeBgFrame;
			return;
		}

		const canReceive: boolean = missionInfo['receiveFlag'];
		if(canReceive){
			this.m_btnCollect.getComponent(Sprite).grayscale = false;
			this.m_btnCollect.active = true;
		} else {
			this.m_btnCollect.getComponent(Button).interactable = false;
		}
	}

	private onClickCollect(){
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_TASK_RECEIVE, {"taskCode": this.m_taskCode});
	}

	private setReceived(rewardInfo: any){
		// { "value": { "result": 1, "score": 30, "diamonds": 0, "taskCode": "8", "coins": 0 }, "command": 1000110 }
		if (rewardInfo['taskCode'] != this.m_taskCode) {
			return;
		}
		this.m_txtMission.string = this.m_completeStr;
		this.m_completeNode.active = true;
		this.m_bg.spriteFrame = this.m_completeBgFrame;
		this.m_btnCollect.active = false;
	}

	private setCanReceive(taskInfo: any){
		if (taskInfo['taskCode'] != this.m_taskCode){
			return;
		}
		this.m_btnCollect.getComponent(Sprite).grayscale = false;
		this.m_btnCollect.active = true;
	}
}
