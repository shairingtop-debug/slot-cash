
import { _decorator, Component, Node, Prefab, Toggle, instantiate, Sprite, SpriteFrame, EventHandler, Button, LabelOutline, color } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import ResourcesManager from '../../Controller/ResourcesManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { StampWildExchangeStampList } from '../../Model/StampWildExchangeStampList';
import { StampDefine, STAMP_BOOK_INFO, STAMP_ITEM_INFO } from '../../Utils/StampDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampWildExchangeView
 * DateTime = Tue May 24 2022 18:09:30 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampWildExchangeView.ts
 * FileBasenameNoExtension = StampWildExchangeView
 * URL = db://assets/Main/script/View/SubView/StampWildExchangeView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampWildExchangeView')
export class StampWildExchangeView extends Component {
    @property(Prefab)
	private m_tabPrefab: Prefab = null;

	@property(Prefab)
	private m_stampListPrefab: Prefab = null;

	@property(Toggle)
	private m_btnCheck: Toggle = null;

	@property(Node)
	private m_tabContent: Node = null;

	@property(Node)
	private m_stampListContent: Node = null;

	@property(Button)
	private m_btnBuy: Button = null;

	@property(Node)
	private m_btnTurnUp: Node = null;

	@property(Node)
	private m_btnTurnDown: Node = null;

	private m_selectedStampId: number = -1;
	private m_tabList: { [key: string]: Toggle } = {};
	private m_stampListViews: {[key: string]: Node} = {};
	private m_keyList: string[] = [];
	private m_keyIndex: number = 0;

	onLoad(){
		NotificationCenter.getInstance().onEvent("stamp_wild_exchange_selected", (stampId: number)=>{
			this.m_selectedStampId = stampId;
			this.setButBtnStatus(true);
		}, this);
	}

	initView(price: number){
		StampDefine.StampData.IS_SHOW_ALL_STAMPS = true;
		for (let key in StampDefine.StampData.STAMP_BOOK_INFO_LIST){
			const bookInfo: STAMP_BOOK_INFO = StampDefine.StampData.STAMP_BOOK_INFO_LIST[key];
			const tabNode = instantiate(this.m_tabPrefab);
			const logo = tabNode.getChildByName("logo").getComponent(Sprite);
			this.initTabLogo(logo, bookInfo.id);
			tabNode.parent = this.m_tabContent;
			let check = new EventHandler();                // 创建一个新的事件回调
			check.target = this.node;                                   // 绑定回调方法所在的节点
			check.component = "StampWildExchangeView";                                // 绑定回调方法所在的脚本名字
			check.handler = "onClickTab";                           // 绑定的回调方法的名字
			check.customEventData = key;  
			const toggle = tabNode.getComponent(Toggle);
			toggle.checkEvents.push(check);
			this.m_tabList[key] = toggle;
			this.m_keyList.push(key);

			const stampList: STAMP_ITEM_INFO[] = [];
			for (let i = 0, count = bookInfo.items.length; i<count; i++){
				const stampInfo = bookInfo.items[i];
				if(stampInfo.lp == price){
					stampList.push(stampInfo);
				}
			}
			const stampListView = instantiate(this.m_stampListPrefab);
			stampListView.getComponent(StampWildExchangeStampList).initList(stampList);
			stampListView.parent = this.m_stampListContent;
			this.m_stampListViews[key] = stampListView;
		}
	}

	async initTabLogo(logo: Sprite, bookId: number){
		logo.spriteFrame = await ResourcesManager.getInstance().getResWithPath(`texture/stamps/logos/logo${bookId}/spriteFrame`, SpriteFrame);
	}

	private onClickCheck(e){
		StampDefine.StampData.IS_SHOW_ALL_STAMPS = !this.m_btnCheck.isChecked;
		NotificationCenter.getInstance().emitEvent("stamp_wild_exchange_dont_have", StampDefine.StampData.IS_SHOW_ALL_STAMPS);
	}

	private onClickBuy(){
		if(this.m_selectedStampId < 0){
			return;
		}
		this.node.destroy();
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STAMP_BUY, { stampId: this.m_selectedStampId });
	}

	private setButBtnStatus(isEnable: boolean){
		this.m_btnBuy.interactable = isEnable;
		const img = this.m_btnBuy.getComponent(Sprite);
		const outLine = this.m_btnBuy.getComponentInChildren(LabelOutline);
		if(isEnable){
			img.grayscale = false;
			outLine.color = color(45, 80, 2);
		} else {
			img.grayscale = true;
			outLine.color = color(99, 99, 99);
		}
	}

	private onClickTurnPage(e, index: number){
		if(index==0){
			this.m_keyIndex--;
		} else{
			this.m_keyIndex++;
		}
		if (this.m_keyIndex<0){
			this.m_keyIndex = 0;
			return;
		}

		if (this.m_keyIndex >= this.m_keyList.length) {
			this.m_keyIndex = this.m_keyList.length-1;
			return;
		}
		const key = this.m_keyList[this.m_keyIndex];
		this.m_tabList[key].isChecked = true;
	}

	private updateTurnBtn(){
		this.m_btnTurnUp.active = this.m_keyIndex != 0;
		this.m_btnTurnUp.active = this.m_keyIndex < this.m_keyList.length;
	}

	private onClickTab(toggle: Toggle, key: string){
		if (toggle.isChecked){
			this.m_keyIndex = this.m_keyList.indexOf(key);
			const view: Node = this.m_stampListViews[key];
			view && (view.active = true);
			this.updateTurnBtn();
		} else {
			const view: Node = this.m_stampListViews[key];
			view && (view.active = false);
		}
		this.setButBtnStatus(false);
	}

	private onClickClose(){
		this.node.destroy();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("stamp_wild_exchange_selected", this);
	}
}