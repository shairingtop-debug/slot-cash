
import { _decorator, Component, Node, Label, log } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = InboxBtn
 * DateTime = Tue Jun 07 2022 19:55:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = InboxBtn.ts
 * FileBasenameNoExtension = InboxBtn
 * URL = db://assets/Main/script/Model/InboxBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('InboxBtn')
export class InboxBtn extends Component {
	@property(Node)
	private m_redPointNode: Node = null;

	@property(Label)
	private m_lblNum: Label = null;

    onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_LIST, this.updateListData.bind(this), this);

		NotificationCenter.getInstance().onEvent("update_email_num", this.updateNum.bind(this), this);

		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_EMAIL_LIST);
	}

	private updateListData(emailList: any){
		SlotCommon.HallConfig.EMAIL_LIST = {};
		if (!emailList) {
			this.updateNum();
			return;
		}
		for (let data of emailList) {
			const emailData: SlotCommon.EMAIL_MSG_DATA = {
				replyTime: data['replyTime'],
				msgType: data['msgType'],
				awards: data['awards'],
				replyId: data['replyId'],
				replyStatus: data['replyStatus'],
				replyContent: data['replyContent']
			}
			if (emailData.replyStatus != SlotCommon.EMAIL_STATUS.DELETE){
				SlotCommon.HallConfig.EMAIL_LIST[emailData.replyId] = emailData;
			}
		}
		this.updateNum();
	}

	private updateNum(){
		this.m_redPointNode.active = false;
		let num: number = 0;
		for (let key in SlotCommon.HallConfig.EMAIL_LIST) {
			const emailData = SlotCommon.HallConfig.EMAIL_LIST[key];
			if (emailData.replyStatus == SlotCommon.EMAIL_STATUS.NEW) {
				this.m_redPointNode.active = true;
				num++;
			}
		}
		num+=1;
		this.m_lblNum.string = String(num);
		this.m_redPointNode.active = true;
		NotificationCenter.getInstance().offEvent("update_email_list", this);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_LIST, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_NEW_EMAIL, this);
		NotificationCenter.getInstance().offEvent("update_email_num", this);
	}
}
