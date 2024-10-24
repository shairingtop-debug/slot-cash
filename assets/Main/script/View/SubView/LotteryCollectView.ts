
import { _decorator, Component, Node, Label, v3, Vec3, tween, find } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = LotteryCollectView
 * DateTime = Thu Aug 18 2022 17:02:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = LotteryCollectView.ts
 * FileBasenameNoExtension = LotteryCollectView
 * URL = db://assets/Main/script/View/SubView/LotteryCollectView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('LotteryCollectView')
export class LotteryCollectView extends Component {
    // @property(Label)
	// private m_lblLotteryBonus: Label = null;

	@property(Label)
	private m_lblVipBonus: Label = null;

	@property(Label)
	private m_lblTotalBonus: Label = null;

	// @property(Node)
	// private m_vipTipNode: Node = null;

	@property(Node)
	private m_showNode = null;

	@property(Node)
	private m_btnCollect: Node = null;

	showView(lottery: number, vip: number){
		// this.m_lblLotteryBonus.string = lottery?CustomTools.bigNumber2Short(lottery, 1) : "0";
		this.m_lblVipBonus.string = vip ? vip.toFixed(2) : "0";

		// const total = lottery+vip|0;
		this.m_lblTotalBonus.string = lottery.toFixed(2);

		this.m_showNode.scale = Vec3.ZERO;
		this.node.active = true;
		tween(this.m_showNode).to(0.4, {scale: Vec3.ONE}, {easing: "backOut"}).start();
	}

	// private onClickInfo(){
	// 	if(this.m_vipTipNode.active){
	// 		this.m_vipTipNode.active = false;
	// 		return;
	// 	}
	// 	this.m_vipTipNode.scale = Vec3.ZERO;
	// 	this.m_vipTipNode.active = true;
	// 	tween(this.m_vipTipNode).to(0.2, {scale:Vec3.ONE}, {easing: "backOut"}).start();
	// }

	private onClickCollect(){
		UIManager.getInstance().showCoinEffect(this.m_btnCollect.worldPosition);
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.COLLECT_LOTTERY_VIEW);
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.BIGWIN_LOTTERY_VIEW);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
	}
	
}
