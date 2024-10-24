
import { _decorator, Component, PageView, Prefab } from 'cc';
import {ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE} from '../../Controller/UIManager';
import {HttpManager} from "../../Controller/network/HttpManager";
import {SlotCommon} from "../../Controller/SlotCommon";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = HallPlaybillView
 * DateTime = Fri Nov 26 2021 13:37:26 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HallPlaybillView.ts
 * FileBasenameNoExtension = HallPlaybillView
 * URL = db://assets/Main/script/View/SubView/HallPlaybillView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('HallPlaybillView')
export class HallPlaybillView extends Component {
	@property({ type: Prefab, displayName:'' })
	private shopView: Prefab = null;
	
	@property({ type: Prefab, displayName:'' })
	private playbillAlertView: Prefab = null;

    @property(PageView)
	private m_pageView: PageView = null;

	private m_pageCount: number = 0;

	start() {
		this.m_pageCount = this.m_pageView.getPages().length;

		this.schedule(() => {
			this.playbillNext();
		}, 3);
	}

	private playbillNext() {
		this.unscheduleAllCallbacks();
		let currIndex: number = this.m_pageView.getCurrentPageIndex();
		currIndex++;
		if (currIndex >= this.m_pageCount) {
			currIndex = 0;
		}
		this.m_pageView.setCurrentPageIndex(currIndex);
		this.schedule(() => {
			this.playbillNext();
		}, 3);
	}

	private onClick(e: Event, index: number){
		//Modify By Zack@20230614
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_LIVE);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.shopView);
		// index = Number(index)+2;
		// UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYBILL_VIEW, this.playbillAlertView, true, index);
	}
}