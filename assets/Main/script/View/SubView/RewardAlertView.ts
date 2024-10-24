
import { _decorator, Component, Node, Label, instantiate, tween, v3, Vec3, Layout } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { RewardStampItem } from '../../Model/RewardStampItem';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
import { STAMP_ITEM_INFO } from '../../Utils/StampDefine';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = RewardAlertView
 * DateTime = Wed Apr 06 2022 18:13:56 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = RewardAlertView.ts
 * FileBasenameNoExtension = RewardAlertView
 * URL = db://assets/Main/script/View/SubView/RewardAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('RewardAlertView')
export class RewardAlertView extends AlertView {
	@property(Label)
	private m_lblCoins: Label = null;

	@property(Node)
	private m_coinNode: Node = null;

	@property(Label)
	private m_lblDiamond: Label = null;

	@property(Node)
	private m_diamondNode: Node = null;

	@property(Label)
	private m_lblLp: Label = null;

	@property(Node)
	private m_lpNode: Node = null;

	@property(Node)
	private m_stampNode: Node = null;

	@property(Node)
	private m_hammerNode: Node = null;

	@property(Label)
	private m_lblHammer: Label = null;

	private m_showCount: number = 0;

	showView(args: any, cb: () => void) {
		const coinNum = args['coin'];
		const diamondNum = args['diamond'];
		const lpNum = args['lp'];
		const hammerNum = args['hammer'];
		const stampsList = args['stamps'];

		let isShort: boolean = true;
		if(!hammerNum && (!stampsList || stampsList.length==0)){
			isShort = false;
		}

		this.showCoin(coinNum, isShort);
		this.showDiamond(diamondNum);
		this.showLp(lpNum);
		this.showHammer(hammerNum);
		this.showStamps(stampsList);

		this.scheduleOnce(()=>{
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.REWARD_VIEW);
			cb && cb();
		}, Math.ceil(this.m_showCount/5)*2.8);
	}

	private showCoin(coinNum: number, isShort: boolean){
		if (!coinNum) {
			return;
		}

		this.m_showCount++;

		CustomTools.updateLabelNum(this.m_lblCoins, 0, coinNum/100, 1, isShort, "");

		const coinShowNode = this.m_coinNode.getChildByName("show");
		const oldScale = v3(coinShowNode.scale.x, coinShowNode.scale.y, 1);
		coinShowNode.scale = Vec3.ZERO;
		this.m_coinNode.active = true;

		tween(coinShowNode).to(0.1, { scale: oldScale}).call(()=>{
			!isShort && UIManager.getInstance().showCoinEffect(this.m_lblCoins.node.worldPosition, null, this.node.parent);
		}).delay(2.5).to(0.2, {scale: Vec3.ZERO}).call(()=>{
			this.m_coinNode.active = false;
		}).start();
	}

	private showDiamond(diamondNum: number) {
		if (!diamondNum) {
			return;
		}

		this.m_showCount++;

		this.m_lblDiamond.string = CustomTools.bigNumber2Str(diamondNum);

		const diamondShowNode = this.m_diamondNode.getChildByName("show");
		const oldScale = v3(diamondShowNode.scale.x, diamondShowNode.scale.y, 1);
		diamondShowNode.scale = Vec3.ZERO;
		this.m_diamondNode.active = true;

		tween(diamondShowNode).to(0.1, { scale: oldScale }).call(() => {
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_DIAMOND);
		}).delay(2.5).to(0.2, { scale: Vec3.ZERO }).call(() => {
			this.m_diamondNode.active = false;
		}).start();
	}

	private showLp(lpNum: number) {
		if (!lpNum) {
			return;
		}

		this.m_showCount++;

		this.m_lblLp.string = String(lpNum);

		const lpShowNode = this.m_lpNode.getChildByName("show");
		const oldScale = v3(lpShowNode.scale.x, lpShowNode.scale.y, 1);
		lpShowNode.scale = Vec3.ZERO;
		this.m_lpNode.active = true;

		tween(lpShowNode).to(0.1, { scale: oldScale }).delay(2.5).to(0.2, { scale: Vec3.ZERO }).call(() => {
			this.m_lpNode.active = false;
		}).start();
	}

	private showStamps(stamps: STAMP_ITEM_INFO[]){
		if (!stamps || stamps.length == 0){
			return;
		}

		const targets: Node[] = [];
		for (let i = 0; i < stamps.length; i++){
			this.m_showCount++;
			let node: Node = null;
			if(i == 0){
				node = this.m_stampNode;
			} else {
				node = instantiate(this.m_stampNode);
			}
			node.getComponentInChildren(RewardStampItem).initItem(stamps[i]);
			node.parent = this.m_stampNode.parent;
			const stampNode = node.getChildByName("stamp");
			const delayTime = Math.floor(this.m_showCount / 6) * 2.8;
			const func = (stampNode: Node, delayTime: number)=>{
				const oldScale = v3(0.5, 0.5, 1);
				stampNode.scale = Vec3.ZERO;
				tween(stampNode.parent).delay(delayTime).call(()=>{
					stampNode.parent.active = true;
					tween(stampNode).to(0.1, { scale: oldScale }).delay(2.5).to(0.2, { scale: Vec3.ZERO }).call(() => {
						stampNode.parent.active = false;
					}).start();
				}).start();
			}
			func(stampNode, delayTime);
			targets.push(stampNode);
			targets.push(node);
		}
		this.m_stampNode.parent.getComponent(Layout).updateLayout();
	}

	private showHammer(hammerNum: number){
		if (!hammerNum) {
			return;
		}

		this.m_showCount++;
		this.m_lblHammer.string = "x" + hammerNum;

		const hammerShowNode = this.m_hammerNode.getChildByName("show");
		const oldScale = v3(hammerShowNode.scale.x, hammerShowNode.scale.y, 1);
		hammerShowNode.scale = Vec3.ZERO;
		this.m_hammerNode.active = true;

		tween(hammerShowNode).to(0.1, { scale: oldScale }).delay(2.5).to(0.2, { scale: Vec3.ZERO }).start();
	}
}
