
import { _decorator, Component, Node, Sprite, ProgressBar, Label, Prefab, SpriteFrame, instantiate } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import ResourcesManager from '../Controller/ResourcesManager';
import { SlotCommon } from '../Controller/SlotCommon';
import CustomTools from '../Utils/CustomTools';
import { STAMP_BOOK_INFO } from '../Utils/StampDefine';
import { StampBookPageItem } from './StampBookPageItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampBookPage
 * DateTime = Wed May 11 2022 11:33:27 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampBookPage.ts
 * FileBasenameNoExtension = StampBookPage
 * URL = db://assets/Main/script/Model/StampBookPage.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampBookPage')
export class StampBookPage extends Component {
	@property(Sprite)
	private m_logo: Sprite = null;

	@property(ProgressBar)
	private m_progressBar: ProgressBar = null;

	@property(Label)
	private m_lblProgress: Label = null;

	@property(Label)
	private m_lblCoin: Label = null;

	@property(Node)
	private m_completeNode: Node = null;

	@property(Prefab)
	private m_itemPrefab: Prefab = null;

	@property(Node)
	private m_content: Node = null;

	@property(Node)
	private m_btnConvert: Node = null;

	private m_bookId: number = 0;
	private m_bookInfo: STAMP_BOOK_INFO = null;

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMPS_UI, (bookInfo: STAMP_BOOK_INFO)=>{
			if (bookInfo.id != this.m_bookId){
				return;
			}
			this.initPage(bookInfo);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ALBUM_EXCHANGE_RESULT, (resultData)=>{
			// { "result": 1, "hasExchange": 1, "rewardCoin": 6500000, "albumId": 5, "rewardLp": 0 }
			if (resultData['result'] != 1 || resultData['albumId'] != this.m_bookId){
				return;
			}
			this.m_bookInfo.canReward = resultData['hasExchange'] == 0;
			if (this.m_bookInfo.currCount == 12 && this.m_bookInfo.canReward) {
				this.m_btnConvert.active = true;
				this.m_completeNode.active = false;
				this.m_lblCoin.node.parent.active = true;
			} else {
				this.m_btnConvert.active = false;
				this.m_completeNode.active = true;
				this.m_lblCoin.node.parent.active = false;
			}
		}, this);
	}

	initPage(info: STAMP_BOOK_INFO){
		this.m_bookInfo = info;
		this.initUI(info);
	}

	private async initUI(info: STAMP_BOOK_INFO){
		this.m_bookId = info.id;

		this.m_logo.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/logos/logo${info.id}/spriteFrame`, SpriteFrame);
		this.m_lblProgress.string = `${info.currCount}/12`;
		this.m_progressBar.progress = info.currCount / 12;
		this.m_lblCoin.string = CustomTools.bigNumber2Str(info.rewardCoin);

		const itemNodes = this.m_content.children;
		for (let i = 0, count = itemNodes.length; i < count; i++) {
			const node = itemNodes[i];
			const stampInfo = info.items[i];
			if (!stampInfo) {
				continue;
			}
			const item = instantiate(this.m_itemPrefab);
			item.getComponent(StampBookPageItem).initItem(info.id, stampInfo);
			item.parent = node;
		}

		if (info.currCount==12){
			if (info.canReward){
				this.m_btnConvert.active = true;
				this.m_completeNode.active = false;
				this.m_lblCoin.node.parent.active = true;
			} else {
				this.m_btnConvert.active = false;
				this.m_completeNode.active = true;
				this.m_lblCoin.node.parent.active = false;
			}
		} else {
			this.m_btnConvert.active = false;
			this.m_completeNode.active = false;
			this.m_lblCoin.node.parent.active = true;
		}
	}

	private onClickConvert(){
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_ALBUM_EXCHANGE, {"albumId": this.m_bookId});
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMPS_UI, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ALBUM_EXCHANGE_RESULT, this);
	}
}
