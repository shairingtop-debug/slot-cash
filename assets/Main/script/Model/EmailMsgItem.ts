
import { _decorator, Component, Node, Label, Button, SpriteFrame, Sprite, tween, Vec3, v3, Tween } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = EmailMsgItem
 * DateTime = Wed Jun 08 2022 13:28:20 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = EmailMsgItem.ts
 * FileBasenameNoExtension = EmailMsgItem
 * URL = db://assets/Main/script/Model/EmailMsgItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
@ccclass('EmailMsgItem')
export class EmailMsgItem extends Component {
	@property(Label)
	private m_lblMsg: Label = null;

    @property(Label)
	private m_lblTime: Label = null;

	@property(Node)
	private m_cover: Node = null;

	@property(Label)
	private m_lblBtnText: Label = null;

	@property(SpriteFrame)
	private m_rewardBgFrame: SpriteFrame = null;

	@property(Node)
	private m_rewardIconNode: Node = null;

	@property(Button)
	private m_btnCollect: Button = null;

	private m_id: string = "";

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_REWARD, (rewardInfo: any) => {
			const emailId = rewardInfo['replyId'];
			if (emailId != this.m_id) {
				return;
			}
			if (!rewardInfo['result'] || rewardInfo['result'] != 1) {
				this.m_btnCollect.interactable = true;
				return;
			}
			this.m_lblBtnText.string = "Collected";
			Tween.stopAllByTarget(this.m_rewardIconNode);
		}, this);
	}

	initItem(data: SlotCommon.EMAIL_MSG_DATA){
		this.m_id = data.replyId;
		this.m_cover.active = data.replyStatus == SlotCommon.EMAIL_STATUS.READED;
		this.m_lblMsg.string = CustomTools.subStringShow(data.replyContent, 20);
		this.m_lblTime.string = data.replyTime;
		if (data.msgType != SlotCommon.EMAIL_TYPE.NORMAL){
			this.getComponent(Sprite).spriteFrame = this.m_rewardBgFrame;
			this.m_rewardIconNode.active = true;
			if (data.replyStatus == SlotCommon.EMAIL_STATUS.READED){
				this.m_lblBtnText.string = "Collected";
				Tween.stopAllByTarget(this.m_rewardIconNode);
			} else {
				this.m_lblBtnText.string = "Collect";
				tween(this.m_rewardIconNode).repeatForever(tween().to(0.4, {scale:v3(1.1, 1.1, 1)}).to(0.4, {scale: Vec3.ONE})).start();
			}
		}
	}

	private onClickRead(){
		NotificationCenter.getInstance().emitEvent("check_email", this.m_id);
	}

	private onClickCollect(){
		if (this.m_lblBtnText.string == "Collect") {
			this.m_btnCollect.interactable = false;
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_EMAIL_READED, { "emailId": this.m_id });
		} else {
			NotificationCenter.getInstance().emitEvent("check_email", this.m_id);
		}
	}

	deleteItem(){
		tween(this.node).delay(0.6).by(0.4, {position: v3(2000, 0)}).to(0.4, {scale: Vec3.ZERO}).call(()=>{
			this.node.destroy();
		}).start();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_REWARD, this);
	}
}
