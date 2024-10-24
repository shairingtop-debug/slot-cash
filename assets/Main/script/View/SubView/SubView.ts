
import { _decorator, Component, Node, find, Camera, instantiate, UIOpacity, Vec3, tween, Label } from 'cc';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { UIManager } from '../../Controller/UIManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SubView
 * DateTime = Tue Dec 14 2021 14:55:14 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SubView.ts
 * FileBasenameNoExtension = SubView
 * URL = db://assets/Main/script/View/SubView/SubView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('SubView')
export abstract class SubView extends Component {
	private m_topCoinNode: Node = null;

	protected m_lblUserCoins: Label = null;

	onLoad(){
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SUB_VIEW, true);
	};
	abstract showView(args: any, cb: () => void);

	protected initTopCoinNode(){
		const canvas = find("Canvas");
		const camera = canvas.getComponentInChildren(Camera);
		const coinNode = canvas.getChildByName("topNode").getChildByName("coinInfo");
		const tempCoinNode = instantiate(coinNode);
		const nodeOpacity = tempCoinNode.addComponent(UIOpacity);
		nodeOpacity.opacity = 0;

		let out = new Vec3();
		camera.convertToUINode(coinNode.worldPosition, this.node, out);
		tempCoinNode.position = out;
		tempCoinNode.parent = this.node;
		tempCoinNode.layer = this.node.layer;
		for (let i = 0; i < tempCoinNode.children.length; i++){
			tempCoinNode.children[i].layer = this.node.layer;
		}
		tempCoinNode.active = false;
		this.m_topCoinNode = tempCoinNode;
		this.m_lblUserCoins = this.m_topCoinNode.getComponentInChildren(Label);
	}

	protected showCoinCollect(startPos?: Vec3){
		this.m_topCoinNode.active = true;
		let opacityCpt = this.m_topCoinNode.getComponent(UIOpacity);
		if (!opacityCpt){
			opacityCpt = this.m_topCoinNode.addComponent(UIOpacity);
		}
		tween(opacityCpt).to(0.2, { opacity: 255 }).delay(2.2).to(0.2, { opacity: 0 }).call(() => {
			this.m_topCoinNode.active = false;
		}).start();
		startPos && UIManager.getInstance().showCoinEffect(startPos, this.m_topCoinNode.worldPosition, this.node.parent);
	}

	onDestroy(){
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SUB_VIEW, false);
	}
}
