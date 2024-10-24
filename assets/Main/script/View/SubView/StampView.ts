
import { _decorator, Component, Node, tween, Vec3, Label, Prefab, instantiate, PageView, v3 } from 'cc';
import { STAMPS_INFO_CONFIGS } from '../../../res/subViews/configs/stamps_info';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { StampItem } from '../../Model/StampItem';
import CustomTools from '../../Utils/CustomTools';
import { StampDefine, STAMP_BOOK_INFO, STAMP_ITEM_INFO } from '../../Utils/StampDefine';
import { StampHistoryView } from './StampHistoryView';
import { StampPrizesView } from './StampPrizesView';
import { StampRuleView } from './StampRuleView';
import { StampWildView } from './StampWildView';
import { SubView } from './SubView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampView
 * DateTime = Thu Mar 31 2022 14:55:59 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampView.ts
 * FileBasenameNoExtension = StampView
 * URL = db://assets/Main/script/View/SubView/StampView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampView')
export class StampView extends SubView {
	@property(Node)
	private m_mainView: Node = null;

	// @property(List3DView)
	// private m_listView: List3DView = null;
	@property(PageView)
	private m_listView: PageView = null;

	@property(Prefab)
	private m_bookPrefab: Prefab = null;

	@property(Node)
	private m_toolsPanel: Node = null;

	@property(Node)
	private m_btnMore: Node = null;

	@property(Node)
	private m_btnCloseTools: Node = null;

	@property(StampRuleView)
	private m_rulesView: StampRuleView = null;

	@property(StampPrizesView)
	private m_prizesView: StampPrizesView = null;

	@property(StampHistoryView)
	private m_historyView: StampHistoryView = null;

	@property(Node)
	private m_btnWild: Node = null;

	@property(StampWildView)
	private m_wildView: StampWildView = null;

	@property(Label)
	private m_lblRewards: Label = null;

	@property(Label)
	private m_lblStamps: Label = null;

	private m_toolsPanelIsPlaying: boolean = false;

	showView(args: any, cb: () => void) {
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_STAMP_STATUS, (result) => {
			if (result['result'] != 1) {
				UIManager.getInstance().showToast("Exchange stamp failed! Please retry!");
				return;
			}
			StampDefine.StampData.USER_LP_NUM = Number(result['lp']);
		}, this);

		this.m_toolsPanel.on(Node.EventType.TOUCH_END, ()=>{
			if (this.m_toolsPanelIsPlaying){
				return;
			}
			this.closeToolsPanel();
		}, this.m_toolsPanel);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_STAMP_LIST_INFO, this.initStampList.bind(this), this);

		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STAMP_INFO);
	}

	private initStampList(infoList: any){
		StampDefine.StampData.USER_LP_NUM = Number(infoList.lp);

		this.m_wildView.initItems(infoList['wildList']);
		this.m_btnWild.active = true;

		const configs = STAMPS_INFO_CONFIGS;

		let totalRewardCoins: number = 0;
		let totalStampCount: number = 0;
		let hasStampCount: number = 0;

		const stampBookInfoList: { [key: string]: STAMP_BOOK_INFO} = {};
		const stampDataList = infoList['albumList'];
		for (let i = 0, count = stampDataList.length; i < count; i++){
			const stampData = stampDataList[i];
			const bookInfo: STAMP_BOOK_INFO = {
				id: stampData['id'],
				canReward: stampData['hasExchange']==0,
				rewardCoin: stampData['rewardCoin'],
				rewardLp: stampData['rewardLp'],
				hasNew: false,				//这里通过id查找本地存储的获得到的新邮票，本地存在则为true
				currCount: 0,
				items: []
			}
			stampBookInfoList["book" + bookInfo.id] = bookInfo;
			totalRewardCoins += bookInfo.rewardCoin;
		}

		const itemDataList = infoList['stampList'];
		for (let i = 0, count = itemDataList.length; i<count; i++){
			const itemData = itemDataList[i];
			const itemConfig = configs["stamp"+itemData['id']];
			const stampInfo: STAMP_ITEM_INFO = {
				id: itemData['id'],
				name: itemConfig.name,
				star: itemData['star'],
				color: itemConfig.color,
				lp: itemData['price'],
				count: itemData['count'],
				info: itemConfig.info
			}
			if (stampInfo.count>0){
				stampBookInfoList["book" + itemConfig.album].currCount++;
				hasStampCount++;
			}
			totalStampCount++;
			stampBookInfoList["book" + itemConfig.album].items.push(stampInfo);
		}
		StampDefine.StampData.STAMP_BOOK_INFO_LIST = stampBookInfoList;
		this.createList(stampBookInfoList);

		this.m_lblRewards.string = CustomTools.bigNumber2Str(totalRewardCoins);
		this.m_lblStamps.string = `${hasStampCount}/${totalStampCount}`;
		this.m_lblRewards.node.parent.active = true;
		tween(this.m_lblRewards.node.parent).to(0.2, { scale: Vec3.ONE }).call(()=>{
			tween(this.m_lblRewards.node.parent).repeatForever(tween().delay(1).to(0.6, { scale: v3(1.1, 1.1, 1) }).to(0.6, { scale: v3(1, 1, 1) })).start();
		}).start();
		this.m_btnMore.active = true;

		this.m_listView.scrollToRight(0.01, false);
		this.scheduleOnce(() => {
			this.m_listView.scrollToLeft(1.5, true);
		}, 0.1);
	}

	private createList(stampBookInfoList: { [key: string]: STAMP_BOOK_INFO }){
		const items: Node[] = [];
		for (let key in stampBookInfoList){
			const stampBookInfo = stampBookInfoList[key];
			const bookItem = instantiate(this.m_bookPrefab);
			bookItem.getComponent(StampItem).initItem(stampBookInfo);
			items.push(bookItem);
			this.m_listView.addPage(bookItem);
		}
		// this.m_listView.addItems(items);
	}

	private showToolsPanel(){
		const panelNode = this.m_toolsPanel.getChildByName("panelNode");
		const panel = panelNode.getChildByName("panel");
		if(!panel){
			return;
		}
		this.m_toolsPanelIsPlaying = true;
		this.m_btnCloseTools.active = true;
		this.m_toolsPanel.active = true;
		tween(panel).to(0.4, { scale: Vec3.ONE }, { easing: "backOut" }).call(() => {
			this.m_toolsPanelIsPlaying = false;
		}).start();
	}

	private closeToolsPanel(){
		const panelNode = this.m_toolsPanel.getChildByName("panelNode");
		const panel = panelNode.getChildByName("panel");
		if (!panel) {
			return;
		}
		this.m_toolsPanelIsPlaying = true;
		tween(panel).to(0.4, { scale: Vec3.ZERO }, { easing: "backIn" }).call(() => {
			this.m_toolsPanel.active = false;
			this.m_toolsPanelIsPlaying = false;
			this.m_btnCloseTools.active = false;
		}).start();
	}

	private onClickMore(){
		if (this.m_toolsPanelIsPlaying) {
			return;
		}
		if (this.m_toolsPanel.active){
			this.closeToolsPanel();
		} else {
			this.showToolsPanel();
		}
	}

	private onClickRules(){
		this.closeToolsPanel();
		this.m_rulesView.showView(this.m_mainView);
	}

	private onClickPrizes(){
		this.closeToolsPanel();
		this.m_mainView.active = false;
		this.m_prizesView.showView(this.m_mainView);
	}

	private onClickHistory() {
		this.closeToolsPanel();
		this.m_mainView.active = false;
		this.m_historyView.showView(this.m_mainView);
	}

	private onClickWild() {
		this.closeToolsPanel();
		this.m_mainView.active = false;
		this.m_wildView.showView(this.m_mainView);
	}

	private onClickAd(){
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIDEO_LP_VIEW, false);
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.STAMP_VIEW);
	}

	onDestroy(){
		StampDefine.StampData.STAMP_BOOK_INFO_LIST = null;
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_STAMP_LIST_INFO, this);
	}
}
