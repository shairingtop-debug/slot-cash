
import { _decorator, Component, Node, Label, Vec3, tween, EventTouch, instantiate, v3, Prefab } from 'cc';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { StampDefine } from '../../Utils/StampDefine';
import { StampSubExtends } from './StampSubExtends';
import { StampWildExchangeView } from './StampWildExchangeView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampWildView
 * DateTime = Mon May 23 2022 15:51:01 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampWildView.ts
 * FileBasenameNoExtension = StampWildView
 * URL = db://assets/Main/script/View/SubView/StampWildView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampWildView')
export class StampWildView extends StampSubExtends {
	@property(Label)
	private m_lblLp: Label = null;

    @property(Node)
	private m_content: Node = null;

	@property(Node)
	private m_infoView: Node = null;

	@property(Node)
	private m_exchangeView: Node = null;

	@property(Label)
	private m_lblExchangeLp: Label = null;

	@property(Node)
	private m_exchangeStampNode: Node = null;

	@property(Node)
	private m_shopTipView: Node = null;

	@property(Prefab)
	private m_stampWildExchangeViewPrefab: Prefab = null;

	onEnable() {
		this.m_lblLp.string = CustomTools.bigNumber2Str(StampDefine.StampData.USER_LP_NUM);
	}

	initItems(wildList) {
		const items = this.m_content.children;
		for (let i = 0, count = wildList.length; i<count; i++){
			const item = items[i];
			const wildInfo = wildList[i];
			if(!item){
				continue;
			}
			const btnBuy = item.getChildByName("btnBuy");
			const lblLp = btnBuy.getComponentInChildren(Label);
			lblLp && (lblLp.string = wildInfo['price']);
		}
	}

	private onClickInfo(){
		this.m_infoView.active = true;
	}

	private onClickGotInfo(){
		this.m_infoView.active = false;
	}

	private onClickItem(event: EventTouch){
		const lblLp: Label = event.currentTarget.getComponentInChildren(Label);
		if(!lblLp){
			return;
		}
		const lpNum = Number(lblLp.string);
		if (lpNum <= StampDefine.StampData.USER_LP_NUM){
			const stamp: Node = event.currentTarget.parent.getChildByName("rect");
			this.showExchangeView(lpNum, stamp);
		} else {
			this.showShopTipView();
		}
	}

	private showExchangeView(lpNum: number, stamp: Node){
		this.m_lblExchangeLp.string = String(lpNum);
		const stampNode = instantiate(stamp);
		stampNode.scale = v3(0.5, 0.5, 1);
		this.m_exchangeStampNode.destroyAllChildren();
		stampNode.parent = this.m_exchangeStampNode;

		this.m_exchangeView.scale = Vec3.ZERO;
		this.m_exchangeView.parent.active = true;
		tween(this.m_exchangeView).to(0.4, { scale: Vec3.ONE }, { easing: "backOut" }).start();
	}

	private onClickCloseExchange(){
		tween(this.m_exchangeView).to(0.4, { scale: Vec3.ZERO }, { easing: "backIn" }).call(() => {
			this.m_exchangeView.parent.active = false;
		}).start();
	}

	private onClickGoExchange(){
		this.m_exchangeView.parent.active = false;
		const view = instantiate(this.m_stampWildExchangeViewPrefab);
		view.getComponent(StampWildExchangeView).initView(Number(this.m_lblExchangeLp.string));
		view.parent = this.node;
	}

	private showShopTipView(){
		this.m_shopTipView.scale = Vec3.ZERO;
		this.m_shopTipView.parent.active = true;
		tween(this.m_shopTipView).to(0.4, { scale: Vec3.ONE }, { easing: "backOut" }).start();
	}

	private onClickOpenShop(){
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.STAMP_VIEW);
		UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW);
	}

	private onClickCloseShop() {
		tween(this.m_shopTipView).to(0.4, { scale: Vec3.ZERO }, { easing: "backIn" }).call(() => {
			this.m_shopTipView.parent.active = false;
		}).start();
	}
}
