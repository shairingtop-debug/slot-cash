
import { _decorator, Component, Node, Label, tween, v3, Tween } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager, REWARD_VIDEO_AD_ID } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { GAME_DEFINE } from '../../Utils/GameDefine';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SubToolsView
 * DateTime = Fri Aug 26 2022 15:47:42 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SubToolsView.ts
 * FileBasenameNoExtension = SubToolsView
 * URL = db://assets/Main/script/View/SubView/SubToolsView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SubToolsView')
export class SubToolsView extends Component {
	@property(Node)
	private m_pushAdNode: Node = null;

	@property(Label)
	private m_lblPushAdCoins: Label = null;

	@property(Label)
	private m_lblAdTime: Label = null;

	private m_adTime: number = 5;
	private m_isPushAdStart: boolean = false;

	onLoad(){
		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, (coinsNum: number) => {
		// 	this.checkUserCoinNum(coinsNum);			
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, (time: number) => {
		// 	this.checkUserCoinNum(SlotCommon.HallConfig.USER_INFO_DATA.coins);
		// }, this);

		// NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PUSH_AD_REWARD_RESULT, (data: any) => {
		// 	if(data['result'] == 1){
		// 		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		// 		const label = this.m_pushAdNode.getChildByName("lblCoins");
		// 		label && UIManager.getInstance().showCoinEffect(label.worldPosition);
		// 	}
		// }, this);
	}

    onEnable(){
		// if(SlotCommon.HallConfig.PUSH_AD_REWARD_COINS == 0){
		// 	NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PUSH_AD_REWARD, ()=>{
		// 		this.m_lblPushAdCoins.string = CustomTools.bigNumber2Str(SlotCommon.HallConfig.PUSH_AD_REWARD_COINS);
		// 	}, this);
		// 	WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PUSH_AD_REWARD);
		// } else {
		// 	this.m_lblPushAdCoins.string = CustomTools.bigNumber2Str(SlotCommon.HallConfig.PUSH_AD_REWARD_COINS);
		// }

		// this.checkUserCoinNum(SlotCommon.HallConfig.USER_INFO_DATA.coins);
	}

	// private checkUserCoinNum(coinsNum: number){
	// 	if(this.m_isPushAdStart){
	// 		return;
	// 	}
	// 	if (coinsNum < 5000000) {
	// 		this.m_isPushAdStart = true;
	// 		this.scheduleOnce(() => {
	// 			this.showPushAd();
	// 		}, 300);
	// 	}
	// }

	// private showPushAd(){
	// 	Tween.stopAllByTarget(this.m_pushAdNode);
	// 	this.m_pushAdNode.active = true;
	// 	this.m_adTime = 5;
	// 	this.m_lblAdTime.string = String(this.m_adTime);
	// 	this.schedule(() => { 
	// 		this.m_lblAdTime.string = String(this.m_adTime);
	// 		this.m_adTime--;
	// 	}, 1, 5, 0.4);
	// 	tween(this.m_pushAdNode).to(0.4, { position: v3(-353, 0)}, {easing: "backOut"}).delay(5).to(0.4, {position:v3(60, 0)}, {easing:"backIn"}).call(()=>{
	// 		this.m_pushAdNode.active = false;
	// 		this.m_isPushAdStart = false;
	// 		this.checkUserCoinNum(SlotCommon.HallConfig.USER_INFO_DATA.coins);
	// 	}).start();
	// }

	onDisable(){
		this.unscheduleAllCallbacks();
		// this.m_isPushAdStart = false;
	}

	// private onClickPushAd(){
	// 	PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.CLICKED_GP_PUSHAD);
	// 	this.m_pushAdNode.active = false;
	// 	NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_ALERT_VIEW, true);			//为了暂停机台相关逻辑
	// 	UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
	// 	PlatformManager.getInstance().showRewardVideoAd(REWARD_VIDEO_AD_ID.SLOT_PUSH_COIN, (isSuccess: boolean, msg?: string)=>{
	// 		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_ALERT_VIEW, false);		//为了恢复机台相关逻辑
	// 		if(!isSuccess){
	// 			UIManager.getInstance().showToast(msg);
	// 			return;
	// 		}
	// 		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.SHOWED_GP_PUSHAD);
	// 		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PUSH_AD_REWARD_FINISH);
	// 	});
	// 	// WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_PUSH_AD_REWARD_FINISH);
	// }

	onDestroy(){
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_PUSH_AD_REWARD, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, this);
		// NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, this);
	}
}
