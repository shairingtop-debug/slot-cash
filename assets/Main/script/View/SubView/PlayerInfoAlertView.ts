
import { _decorator, Component, Node, Label, Sprite, SpriteFrame, Prefab } from 'cc';
import { LocalConfigManager } from '../../Controller/LocalConfigManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import ResourcesManager from '../../Controller/ResourcesManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
import { AlertView } from './AlertView';
import WSManager from "../../Controller/network/WSManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = PlayerInfoAlertView
 * DateTime = Wed Dec 15 2021 18:14:35 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = PlayerInfoAlertView.ts
 * FileBasenameNoExtension = PlayerInfoAlertView
 * URL = db://assets/Main/script/View/SubView/PlayerInfoAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('PlayerInfoAlertView')
export class PlayerInfoAlertView extends AlertView {
	@property({ type: Prefab, displayName:'' })
	private shopView: Prefab = null;
	
	@property({ type: Prefab, displayName:'' })
	private vipInfoAlertView: Prefab = null;

	@property(Sprite)
	private m_head: Sprite = null;

	@property(Label)
	private m_lblLevel: Label = null;

	@property(Label)
	private m_lblName: Label = null;

	@property(Label)
	private m_lblPlayerId: Label = null;

	@property(Label)
	private m_lblCoins: Label = null;

	@property(Node)
	private m_btnFb: Node = null;

	@property(Node)
	private m_vipNode: Node = null;

	@property(Label)
	private m_lblVip: Label = null;

	@property(Sprite)
	private m_vipIcon: Sprite = null;

	@property(SpriteFrame)
	private m_vipFrames: SpriteFrame[] = [];

	@property(Label)
	private m_lblVipPercent: Label = null;


	showView(args: any, cb: () => void) {
		
	}

	onLoad(){
		super.onLoad();

		const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
		if (!vipInfo) {
			NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this.updateVipView.bind(this), this);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_VIP_INFO);
		} else {
			this.updateVipView(vipInfo);
		}

		const info = SlotCommon.HallConfig.USER_INFO_DATA;
		this.m_lblCoins.string = String(info.coins);
		this.m_lblLevel.string = "LEVEL " + info.level;
		this.initInfo();
	}

	private initInfo(){
		const playerInfo = LocalConfigManager.getInstance().getPlayerInfo();
		playerInfo.headImg && ResourcesManager.getInstance().loadFrameWithUrl(playerInfo.headImg, (frame: SpriteFrame) => {
			this.m_head.spriteFrame = frame;
		});
		if (playerInfo.facebookId && playerInfo.facebookId.length > 0) {
			this.m_btnFb.active = false;
		}
		const nickName = playerInfo.nickName;
		const playerId = CustomTools.subStringShow(String(playerInfo.playerId), 12);
		this.m_lblName.string = nickName ? CustomTools.subStringShow(nickName, 18) : CustomTools.subStringShow("Player" + playerId, 18);
		this.m_lblPlayerId.string = playerId;
	}

	private updateVipView(vipInfo: SlotCommon.VIP_INFO){
		const vipIndex = (vipInfo && vipInfo.vipLevel) ? vipInfo.vipLevel : 1;
		if(vipIndex==0){
			return;
		}
		this.m_vipIcon.spriteFrame = this.m_vipFrames[vipIndex-1];
		const progress = vipInfo ? (vipInfo.currentStars / vipInfo.totalStars) : 0;
		this.m_lblVipPercent.string = `${Math.floor(progress * 100)}%`;
		this.m_lblVip.string = SlotCommon.HallConfig.VIP_NAMES[vipIndex-1];
		this.m_vipNode.active = true;
	}

	private onClickBindFb(){
		// Delete By Zack@20230530
		// UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// PlatformManager.getInstance().bindFacebook((isSuccess: boolean, msg?: string)=>{
		// 	UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		// 	ConsoleLog.getInstance().info(this, msg);
		// 	if(isSuccess){
		// 		this.m_btnFb.active = false;
		// 		this.initInfo();
		// 	}
		// });
	}

	private onClickAddCoin(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYER_INFO_VIEW);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.shopView);
	}

	private onClickClose() {
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYER_INFO_VIEW);
	}

	private onClickVip(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PLAYER_INFO_VIEW);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.VIP_INFO_VIEW, this.vipInfoAlertView, false);
	}

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this);
	}
}
