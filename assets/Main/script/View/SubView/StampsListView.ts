
import { _decorator, Component, Node, Prefab, instantiate, Button } from 'cc';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { StampBookPage } from '../../Model/StampBookPage';
import { StampInfo } from '../../Model/StampInfo';
import { StampDefine } from '../../Utils/StampDefine';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampsListView
 * DateTime = Wed May 11 2022 14:07:34 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampsListView.ts
 * FileBasenameNoExtension = StampsListView
 * URL = db://assets/Main/script/View/SubView/StampsListView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampsListView')
export class StampsListView extends AlertView {
	@property(Prefab)
	private m_pagePrefab: Prefab = null;

	@property(Node)
	private m_pageContent: Node = null;

	@property(StampInfo)
	private m_stampInfoView: StampInfo = null;

	@property(Button)
	private m_btnPre: Button = null;

	@property(Button)
	private m_btnNext: Button = null;

	private m_currId: number = 0;
	private m_currPage: Node = null;

	showView(bookId: number, cb: () => void) {
		NotificationCenter.getInstance().onEvent("show_stamp_info", (args)=>{
			this.m_stampInfoView.showInfo(args.bookId, args.stampInfo);
		}, this);

		this.m_currId = bookId;

		this.addPage(bookId);		
	}

	private addPage(bookId: number){
		this.updateBtn(bookId);
		this.m_currPage && this.m_currPage.destroy();
		const bookInfo = StampDefine.StampData.STAMP_BOOK_INFO_LIST["book" + bookId];
		const page = instantiate(this.m_pagePrefab);
		page.getComponent(StampBookPage).initPage(bookInfo);
		page.parent = this.m_pageContent;
		this.m_currPage = page;
	}

	private updateBtn(currId: number){
		this.m_btnPre.interactable = currId != 1;
		this.m_btnNext.interactable = StampDefine.StampData.STAMP_BOOK_INFO_LIST["book" + (currId+1)];
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.STAMPS_LIST_VIEW);
	}
	
	private onClickTurnUp(){
		this.m_currId--;
		this.addPage(this.m_currId);
	}

	private onClickTurnDown(){
		this.m_currId++;
		this.addPage(this.m_currId);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("show_stamp_info", this);
	}
}
