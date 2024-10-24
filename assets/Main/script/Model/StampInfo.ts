
import { _decorator, Component, Node, Label, v3, tween, Tween, Prefab, instantiate } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import { StampDefine, STAMP_BOOK_INFO, STAMP_ITEM_INFO } from '../Utils/StampDefine';
import { StampBookPageItem } from './StampBookPageItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampInfo
 * DateTime = Wed May 11 2022 16:17:51 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampInfo.ts
 * FileBasenameNoExtension = StampInfo
 * URL = db://assets/Main/script/View/SubView/StampInfo.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampInfo')
export class StampInfo extends Component {
    @property(Label)
	private m_lblInfo: Label = null;

	@property(Label)
	private m_lblId: Label = null;

	@property(Label)
	private m_lblPrice: Label = null;

	@property(Node)
	private m_buyTipNode: Node = null;

	@property(Label)
	private m_lblPricePercent: Label = null;

	@property(Prefab)
	private m_iconPrefab: Prefab = null;

	@property(Node)
	private m_iconNode: Node = null;

	@property(Node)
	private m_infoPanel: Node = null;

	private m_info: STAMP_ITEM_INFO = null;
	private m_bookId: number = 0;

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMPS_UI, (bookInfo: STAMP_BOOK_INFO)=>{
			if (bookInfo.id != this.m_bookId){
				return;
			}
			this.showInfo(this.m_bookId, this.m_info);
		}, this);
	}

	async showInfo(bookId: number, info: STAMP_ITEM_INFO){
		this.m_bookId = bookId;
		this.m_info = info;
		this.m_lblInfo.string = info.info;
		this.m_lblId.string = "#"+info.id;
		this.m_lblPrice.string = String(info.lp);
		this.m_lblPricePercent.string = StampDefine.StampData.USER_LP_NUM+"/"+info.lp;

		this.m_infoPanel.scale = v3(0, 0);
		this.node.active = true;
		tween(this.m_infoPanel).to(0.2, {scale: v3(1, 1, 1)}, {easing: "backOut"}).start();

		this.m_iconNode.destroyAllChildren();
		const icon = instantiate(this.m_iconPrefab);
		icon.getComponent(StampBookPageItem).initItem(bookId, info);
		icon.parent = this.m_iconNode;
	}

	private onClickClose(){
		Tween.stopAllByTarget(this.m_infoPanel);
		tween(this.m_infoPanel).to(0.2, { scale: v3(0, 0, 1) }, { easing: "backIn" }).call(()=>{
			this.node.active = false;
		}).start();
	}

	private onClickBuy(){
		if (this.m_info.lp > StampDefine.StampData.USER_LP_NUM){
			this.showBuyTip();
			UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIDEO_LP_VIEW, false);
			return;
		}

		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STAMP_BUY, { stampId: this.m_info.id });
	}
	
	private showBuyTip(){
		if(this.m_buyTipNode.active){
			return;
		}
		this.m_buyTipNode.scale = v3(0, 0, 1);
		this.m_buyTipNode.active = true;
		tween(this.m_buyTipNode).to(0.2, { scale: v3(1, 1, 1) }, { easing: "backOut" }).delay(2).to(0.2, {scale: v3(0, 0, 1)}, {easing: "backIn"}).call(()=>{
			this.m_buyTipNode.active = false;
		}).start();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMPS_UI, this);
	}
}
