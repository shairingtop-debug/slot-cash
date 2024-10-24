
import async from 'async';
import { _decorator, Component, Node, Label, ProgressBar, Prefab, instantiate, UI } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager, REWARD_VIDEO_AD_ID } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { DiamondPassItem } from '../../Model/DiamondPassItem';
import CustomTools from '../../Utils/CustomTools';
import { GAME_DEFINE } from '../../Utils/GameDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = TaskDiamondPassView
 * DateTime = Mon Aug 15 2022 13:23:42 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = TaskDiamondPassView.ts
 * FileBasenameNoExtension = TaskDiamondPassView
 * URL = db://assets/Main/script/View/SubView/TaskDiamondPassView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 @ccclass('TaskDiamondPassView')
export class TaskDiamondPassView extends Component {
	@property(Label)
	private m_lblDay: Label = null;

	@property(Label)
	private m_lblSeason: Label = null;

	@property(ProgressBar)
	private m_levelProgress: ProgressBar = null;

	@property(Label)
	private m_lblLevelProgress: Label = null;

	@property(Label)
	private m_lblLevel: Label = null;

	@property(Node)
	private m_listContent: Node = null;

	@property(Prefab)
	private m_rewardPrefab: Prefab = null;

	@property(Node)
	private m_leftCover: Node = null;

	@property(Node)
	private m_leftLock: Node = null;

	@property(Node)
	private m_adNode: Node = null;

	private m_itemList: DiamondPassItem[] = [];

	onLoad(){
		this.updateView();
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS, this.updateView.bind(this), this);
	}

	refreshView(){
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS);
	}

	private updateView(){
		const seasonInfo = SlotCommon.HallConfig.DIAMOND_PASS_CONFIG;
		if (!seasonInfo){
			return;
		}
		if(seasonInfo.isUnlock){
			this.m_adNode.active = false;
		}
		if (seasonInfo.isBuyBase || seasonInfo.isBuyHigh){
			this.m_leftCover.active = false;
			this.m_leftLock.active = false;
		}
		this.m_lblDay.string = seasonInfo.day+"Days";
		this.m_lblSeason.string = String(seasonInfo.season);
		this.m_lblLevelProgress.string = `${seasonInfo.currExp}/${seasonInfo.targetExp}`;
		const progress = seasonInfo.currExp / seasonInfo.targetExp;
		this.m_levelProgress.progress = progress;
		this.m_lblLevel.string = "L"+seasonInfo.passLevel;
		this.updateRewardList(seasonInfo.rewardList);
	}

	private updateRewardList(rewardList: SlotCommon.PASS_REWARD_INFO[]){
		for (let i = 0, count = rewardList.length; i < count; i++){
			const rewardInfo = rewardList[i];
			let rewardItem = this.m_itemList[rewardInfo.level];
			if (!rewardItem) {
				const itemNode = instantiate(this.m_rewardPrefab);
				rewardItem = itemNode.getComponent(DiamondPassItem);
				this.m_itemList[rewardInfo.level] = rewardItem;
				itemNode.parent = this.m_listContent;
			}
			rewardItem.initItem(rewardInfo);
		}
		// async.eachLimit(rewardList, 5, (item, cb) => {
		// 	const rewardInfo = item;
		// 	let rewardItem = this.m_itemList[item.level];
		// 	if (!rewardItem) {
		// 		const itemNode = instantiate(this.m_rewardPrefab);
		// 		rewardItem = itemNode.getComponent(DiamondPassItem);
		// 		this.m_itemList[item.level] = rewardItem;
		// 		itemNode.parent = this.m_listContent;
		// 	}
		// 	rewardItem.initItem(rewardInfo);
		// 	setTimeout(cb, 0);
		// });
	}

	private onClickBuy(){
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DIAMOND_PASS_BUY_VIEW, false);
	}

	private onClickAd(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_GP_PASS_UNLOCK);
		PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.DIAMOND_PASS_UNLOCK, (isSuccess: boolean, msg?: string)=>{
			if(!isSuccess){
				UIManager.getInstance().showToast(msg);
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_GP_PASS_UNLOCK);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS_AD_FINISH);
		});
		// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PASS_AD_FINISH);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_DIAMOND_PASS, this);
	}
}
