
import { _decorator, Component, Node, Label, tween, Vec3, Button, UITransform, size } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = EmailInfoView
 * DateTime = Wed Jun 08 2022 15:05:40 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = EmailInfoView.ts
 * FileBasenameNoExtension = EmailInfoView
 * URL = db://assets/Main/script/View/SubView/EmailInfoView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('EmailInfoView')
export class EmailInfoView extends Component {
	@property(Node)
	private m_viewNode: Node = null;

    @property(Label)
	private m_lblMsg: Label = null;

	@property(Button)
	private m_btnCollect: Button = null;

	@property(Button)
	private m_btnDelete: Button = null;

	@property(Node)
	private m_btnClose: Node = null;

	@property(Label)
	private m_lblCoinNum: Label = null;

	@property(Label)
	private m_lblDiamondNum: Label = null;

	@property(Label)
	private m_lblHammerNum: Label = null;

	@property(UITransform)
	private m_msgBg: UITransform = null;

	private m_emailId: string = "";

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_REWARD, (rewardInfo: any) => {
			this.m_btnCollect.interactable = true;
			this.m_btnClose.active = true;
			if (!rewardInfo['result'] || rewardInfo['result']!=1){
				return;
			}
			this.closeView();
		}, this);
	}

	showInfo(emailInfo: SlotCommon.EMAIL_MSG_DATA){
		this.m_emailId = emailInfo.replyId;
		this.m_lblMsg.string = emailInfo.replyContent;

		this.m_lblCoinNum.node.parent.active = false;
		this.m_lblHammerNum.node.parent.active = false;
		this.m_lblDiamondNum.node.parent.active = false;

		if (emailInfo.msgType == SlotCommon.EMAIL_TYPE.NORMAL){
			this.m_msgBg.contentSize = size(1240, 380);
		} else {
			this.m_msgBg.contentSize = size(1240, 240);
		}

		switch (emailInfo.msgType){
			case SlotCommon.EMAIL_TYPE.COINS:
				this.m_lblCoinNum.string = "x" + emailInfo.awards;
				this.m_lblCoinNum.node.parent.active = true;
				break;

			case SlotCommon.EMAIL_TYPE.HAMMER:
				this.m_lblHammerNum.string = "x" + emailInfo.awards;
				this.m_lblHammerNum.node.parent.active = true;
				break;

			case SlotCommon.EMAIL_TYPE.DIAMOND:
				this.m_lblDiamondNum.string = "x" + emailInfo.awards;
				this.m_lblDiamondNum.node.parent.active = true;
				break;
		}

		if (emailInfo.replyStatus == SlotCommon.EMAIL_STATUS.READED){
			this.m_btnDelete.node.active = true;
			this.m_btnCollect.node.active = false;
		} else {
			if (emailInfo.msgType == SlotCommon.EMAIL_TYPE.NORMAL){
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_EMAIL_READED, { "emailId": this.m_emailId });
				this.m_btnDelete.node.active = true;
				this.m_btnCollect.node.active = false;
			} else {
				this.m_btnDelete.node.active = false;
				this.m_btnCollect.node.active = true;
			}
		}

		this.m_viewNode.scale = Vec3.ZERO;
		this.node.active = true;
		tween(this.m_viewNode).to(0.4, { scale: Vec3.ONE }, { easing: "backOut" }).start();
	}

	closeView(){
		tween(this.m_viewNode).to(0.4, { scale: Vec3.ZERO }, { easing: "backIn" }).call(() => {
			this.node.active = false;
		}).start();
	}

	private onClickCollect(){
		this.m_btnClose.active = false;
		this.m_btnCollect.interactable = false;
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_EMAIL_READED, {"emailId": this.m_emailId});
	}

	private onClickDelete(){
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_EMAIL_DELETE, { "emailId": this.m_emailId });
		NotificationCenter.getInstance().emitEvent("delete_email", this.m_emailId);
		this.closeView();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_REWARD, this);
	}
}