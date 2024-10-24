
import { _decorator, Component, Node, Label, Vec3, tween, UITransform, size } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { SlotCommon } from '../Controller/SlotCommon';
import ConsoleLog from '../Utils/ConsoleLog';
import CustomTools from '../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = DailyBonusBox
 * DateTime = Mon Sep 26 2022 10:26:27 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = DailyBonusBox.ts
 * FileBasenameNoExtension = DailyBonusBox
 * URL = db://assets/Main/script/Model/DailyBonusBox.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
export interface DailyBoxInfo{
	boxIndex: number,
	needCount: number,
	isReceived: boolean,
	canReceive: boolean,
	coinNum: number,
	stampNum: number,
	diamondNum: number
}

 
@ccclass('DailyBonusBox')
export class DailyBonusBox extends Component {
    @property(Node)
	private m_rewardNode: Node = null;

	@property(Node)
	private m_boxIconNode: Node = null;

	@property(Label)
	private m_lblCoin: Label = null;

	@property(Label)
	private m_lblStamp: Label = null;

	@property(Label)
	private m_lblDiamond: Label = null;

	@property(Node)
	private m_addIcons: Node[] = [];

	@property(UITransform)
	private m_slicedBgUI: UITransform = null;

	private m_boxInfo: DailyBoxInfo = null;

	initBox(boxInfo: DailyBoxInfo){
		this.m_boxInfo = boxInfo;

		if(boxInfo.isReceived){
			this.m_boxIconNode.active = false;
			return;
		}

		let rewardNum = 0;

		const coinNum = this.m_boxInfo.coinNum;
		if (coinNum){
			this.m_lblCoin.string = CustomTools.bigNumber2Short(coinNum);
			this.m_lblCoin.node.parent.active = true;
			rewardNum++;
			if(rewardNum>1){
				this.m_slicedBgUI.contentSize = size(this.m_slicedBgUI.contentSize.width + 100, this.m_slicedBgUI.contentSize.height);
			}
		}

		const stampNum = this.m_boxInfo.stampNum;
		if (stampNum) {
			this.m_lblStamp.string = "+" + stampNum;
			this.m_lblStamp.node.parent.active = true;
			rewardNum++;
			if (rewardNum > 1) {
				this.m_slicedBgUI.contentSize = size(this.m_slicedBgUI.contentSize.width + 100, this.m_slicedBgUI.contentSize.height);
			}
		}

		const diamondNum = this.m_boxInfo.diamondNum;
		if (diamondNum) {
			this.m_lblDiamond.string = CustomTools.bigNumber2Short(diamondNum);
			this.m_lblDiamond.node.parent.active = true;
			rewardNum++;
			if (rewardNum > 1) {
				this.m_slicedBgUI.contentSize = size(this.m_slicedBgUI.contentSize.width + 100, this.m_slicedBgUI.contentSize.height);
			}
		}

		for(let i=0; i<rewardNum-1; i++){
			this.m_addIcons[i].active = true;
			this.m_slicedBgUI.contentSize = size(this.m_slicedBgUI.contentSize.width + 54, this.m_slicedBgUI.contentSize.height);
		}
	}

	updateBox(totalCount: number){
		if(this.m_boxInfo.needCount<=totalCount){
			this.m_boxInfo.canReceive = true;
		}
	}

	setReceived(){
		this.m_boxIconNode.active = false;
	}

	private onClickBox(){
		if(this.m_boxInfo.isReceived){
			return;
		}

		if (!this.m_boxInfo.canReceive) {
			this.showBoxInfo();
			return;
		}

		ConsoleLog.getInstance().info(this, this.m_boxInfo.boxIndex);

		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_RECEIVE_DAILY_BOX, { boxIndex: this.m_boxInfo.boxIndex});
	}

	private showBoxInfo(){
		if(this.m_rewardNode.active){
			this.m_rewardNode.active = false;
			return;
		}
		this.m_rewardNode.scale = Vec3.ZERO;
		this.m_rewardNode.active = true;
		tween(this.m_rewardNode).to(0.1, {scale:Vec3.ONE}).delay(1).call(()=>{
			this.m_rewardNode.active = false;
		}).start();
	}
}
