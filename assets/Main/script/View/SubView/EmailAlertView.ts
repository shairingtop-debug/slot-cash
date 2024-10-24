
import { _decorator, Component, Node, Prefab, instantiate, Button } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { EmailMsgItem } from '../../Model/EmailMsgItem';
import { AlertView } from './AlertView';
import { EmailInfoView } from './EmaiInfoView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = EmailAlertView
 * DateTime = Thu Mar 31 2022 16:02:03 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = EmailAlertView.ts
 * FileBasenameNoExtension = EmailAlertView
 * URL = db://assets/Main/script/View/SubView/EmailAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('EmailAlertView')
export class EmailAlertView extends AlertView {
	@property({ type: Prefab, displayName:'' })
	private rewardAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private vipInfoAlertView: Prefab = null;
	
	@property(Node)
	private m_emptyNode: Node = null;

	@property(Node)
	private m_msgNode: Node = null;

	@property(Node)
	private m_msgContent: Node = null;

	@property(Prefab)
	private m_itemPrefab: Prefab = null;

	@property(EmailInfoView)
	private m_infoView: EmailInfoView = null;

	@property(Button)
	private m_btnCollectAll: Button = null;

	private m_emailItems: {[id: string]: EmailMsgItem} = {};
	private m_itemCount: number = 0;

	start(){
		
	}

	showView(args: any, cb: () => void) {
		NotificationCenter.getInstance().onEvent("update_email_list", this.initItems.bind(this), this);

		NotificationCenter.getInstance().onEvent("check_email", (emailId: string)=>{
			const emailData = SlotCommon.HallConfig.EMAIL_LIST[emailId];
			emailData && this.m_infoView.showInfo(emailData);
			if (emailData && emailData.msgType == SlotCommon.EMAIL_TYPE.NORMAL){
				if (emailData.replyStatus == SlotCommon.EMAIL_STATUS.NEW){
					emailData.replyStatus = SlotCommon.EMAIL_STATUS.READED;
					this.updateItemStatus(emailData);
				}
			}
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_REWARD, (rewardInfo: any) => {
			if (!rewardInfo['result'] || rewardInfo['result'] != 1) {
				this.m_btnCollectAll.interactable = true;
				UIManager.getInstance().showToast(rewardInfo['msg']);
				return;
			}
			const rewardList: {[name: string]: number} = {};
			const rewardMsgList = rewardInfo['scMsgEmailRewardData'];
			if (rewardInfo['allFlag'] == 1){
				this.collectedAllRewards();
			}
			
			for (let rewardData of rewardMsgList){
				if (rewardInfo['allFlag'] == 0){
					const emailId = rewardData['id'];
					const emailData = SlotCommon.HallConfig.EMAIL_LIST[emailId];
					if (emailData) {
						emailData.replyStatus = SlotCommon.EMAIL_STATUS.READED;
						this.updateItemStatus(emailData);
					}
				}
				switch (rewardData['msgType']) {
					case SlotCommon.EMAIL_TYPE.COINS:
						rewardList['coin'] = rewardData['rewards'];
						break;
					case SlotCommon.EMAIL_TYPE.HAMMER:
						rewardList['hammer'] = rewardData['rewards'];
						break;
					case SlotCommon.EMAIL_TYPE.DIAMOND:
						rewardList['diamond'] = rewardData['rewards'];
						break;
				}
			}
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW, this.rewardAlertView, false, rewardList);
			this.updateCollectAllBtn();
		}, this);

		NotificationCenter.getInstance().onEvent("delete_email", (emailId: string)=>{
			delete SlotCommon.HallConfig.EMAIL_LIST[emailId];
			const item = this.m_emailItems[emailId];
			item.deleteItem();
			delete this.m_emailItems[emailId];
			NotificationCenter.getInstance().emitEvent("update_email_num");
		}, this);

		this.initItems();
	}

	private initItems(){
		let items = this.m_msgContent.children;
		for(let item of items){
			if (item.getComponent(EmailMsgItem)){
				item.destroy();
			} else {
				item.setSiblingIndex(0);
			}
		}
		// this.m_msgContent.destroyAllChildren();
		this.m_emailItems = {};

		// this.m_emptyNode.active = true;
		// this.m_msgNode.active = false;
		this.m_btnCollectAll.interactable = false;
		this.m_itemCount = 0;
		for (let key in SlotCommon.HallConfig.EMAIL_LIST){
			const msgData = SlotCommon.HallConfig.EMAIL_LIST[key];
			if (msgData.replyStatus == SlotCommon.EMAIL_STATUS.DELETE) {
				continue;
			}
			// this.m_emptyNode.active = false;
			// this.m_msgNode.active = true;
			if (msgData.msgType != SlotCommon.EMAIL_TYPE.NORMAL && msgData.replyStatus == SlotCommon.EMAIL_STATUS.NEW) {
				this.m_btnCollectAll.interactable = true;
			}
			const itemNode = instantiate(this.m_itemPrefab);
			const item = itemNode.getComponent(EmailMsgItem);
			item.initItem(msgData);
			itemNode.parent = this.m_msgContent;
			this.m_itemCount == 0 && itemNode.setSiblingIndex(0);
			this.m_emailItems[msgData.replyId] = item;
			if (msgData.replyStatus == SlotCommon.EMAIL_STATUS.NEW) {
				itemNode.setSiblingIndex(1);
			}
			this.m_itemCount++;
		}

		// items = this.m_msgContent.children;
		// for (let item of items) {
		// 	if (!item.getComponent(EmailMsgItem)) {
		// 		item.setSiblingIndex(1);
		// 	}
		// }
	}

	private collectedAllRewards(){
		for (let key in SlotCommon.HallConfig.EMAIL_LIST){
			let emailData = SlotCommon.HallConfig.EMAIL_LIST[key];
			if (emailData.msgType != SlotCommon.EMAIL_TYPE.NORMAL){
				emailData.replyStatus = SlotCommon.EMAIL_STATUS.READED;
				this.updateItemStatus(emailData);
			}
		}
	}

	private updateCollectAllBtn(){
		let isHas: boolean = false;
		for(let key in SlotCommon.HallConfig.EMAIL_LIST){
			const emailData = SlotCommon.HallConfig.EMAIL_LIST[key];
			if(emailData.msgType != SlotCommon.EMAIL_TYPE.NORMAL && emailData.replyStatus == SlotCommon.EMAIL_STATUS.NEW){
				isHas=true;
				break;
			}
		}
		this.m_btnCollectAll.interactable = isHas;
	}

	private updateItemStatus(emailData: SlotCommon.EMAIL_MSG_DATA){
		const item = this.m_emailItems[emailData.replyId];
		if(!item){
			return;
		}
		item.node.setSiblingIndex(this.m_itemCount);
		item.initItem(emailData);
		NotificationCenter.getInstance().emitEvent("update_email_num");
		// let items = this.m_msgContent.children;
		// let msgIndex = 0, bannerIndex=1;
		// for (let item of items) {
		// 	const msgItem = item.getComponent(EmailMsgItem)
		// 	if (msgItem) {
		// 		item.setSiblingIndex(msgIndex);
		// 		msgIndex == 0 ? msgIndex += 3 : msgIndex++;
		// 	} else {
		// 		item.setSiblingIndex(bannerIndex);
		// 		bannerIndex++;
		// 	}
		// }
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.EMAIL_VIEW);
	}

	private onClickCollectAll(){
		this.m_btnCollectAll.interactable = false;
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_EMAIL_REWARD_ALL);
	}

	private onClickVip(){
		this.onClickClose();
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.VIP_INFO_VIEW, this.vipInfoAlertView);
	}

	private onClickPass() {
		this.onClickClose();
		UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.TASK_VIEW, false, 3);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("update_email_list", this);
		NotificationCenter.getInstance().offEvent("check_email", this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_EMAIL_REWARD, this);
		NotificationCenter.getInstance().offEvent("delete_email", this);
	}
}