
import { _decorator, Component, Node, ProgressBar, Label, SpriteFrame, Sprite } from 'cc';
import { NotificationCenter } from '../Controller/NotificationCenter';
import ResourcesManager from '../Controller/ResourcesManager';
import { SlotCommon } from '../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import { STAMP_BOOK_INFO } from '../Utils/StampDefine';
import { List3DViewItem } from './List3DViewItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampItem
 * DateTime = Wed Apr 27 2022 10:33:56 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampItem.ts
 * FileBasenameNoExtension = StampItem
 * URL = db://assets/Main/script/Model/StampItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampItem')
export class StampItem extends List3DViewItem {
	@property(Sprite)
	private m_bg: Sprite = null;

	@property(Sprite)
	private m_logoImg: Sprite = null;

    @property(Node)
	private m_newIcon: Node = null;

	@property(ProgressBar)
	private m_progress: ProgressBar = null;

	@property(Label)
	private m_lblProgress: Label = null;

	@property(SpriteFrame)
	private m_bgFrames: SpriteFrame[] = [];

	private m_bookInfo: STAMP_BOOK_INFO = null;

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMP_STATUS, (result) => {
			if (result['result'] != 1) {
				return;
			}
			const stampId = result['stampId'];
			for (let i = 0; i < this.m_bookInfo.items.length; i++){
				const stamp = this.m_bookInfo.items[i];
				if(stamp.id == stampId){
					stamp.count++;
					if (stamp.count == 1){
						this.m_bookInfo.hasNew = true;
						this.m_bookInfo.currCount++;
						this.m_lblProgress.string = `${this.m_bookInfo.currCount}/12`;
						this.m_progress.progress = this.m_bookInfo.currCount / 12;
					}
					NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMPS_UI, this.m_bookInfo);
					break;
				}
			}
		}, this);
	}

	public updateItemStatus(isCurr: boolean) {
		// this.getComponent(Button).interactable = isCurr;
	}

	async initItem(info: STAMP_BOOK_INFO){
		this.m_bookInfo = info;
		this.m_bg.spriteFrame = this.m_bgFrames[info.id%7];
		this.m_newIcon.active = info.hasNew;
		this.m_lblProgress.string = `${info.currCount}/12`;
		this.m_progress.progress = info.currCount/12;
		this.m_logoImg.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/logos/logo${info.id}/spriteFrame`, SpriteFrame);
	}

	private onClick(){
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.STAMPS_LIST_VIEW, false, this.m_bookInfo.id);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMP_STATUS, this);
	}
}
