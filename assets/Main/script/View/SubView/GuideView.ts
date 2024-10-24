import { _decorator, Component, Node, Widget, sys, Button, find } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { HallSlot } from '../../Model/HallSlot';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { SubView } from './SubView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = GuideView
 * DateTime = Mon Apr 11 2022 11:53:55 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = GuideView.ts
 * FileBasenameNoExtension = GuideView
 * URL = db://assets/Main/script/View/SubView/GuideView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('GuideView')
export class GuideView extends SubView {
	@property(Node)
	private m_guideView1: Node = null;

	@property(Node)
	private m_guideView2: Node = null;
	@property(Button)
	private m_btnCollect: Button = null;

	@property(Node)
	private m_guideView3: Node = null;
	@property(HallSlot)
	private m_slot: HallSlot = null;

	@property(Node)
	private m_guideView4: Node = null;

	showView(args: any, cb: () => void) {
		if(args == 1){
			this.m_guideView4.active = true;
		} else {
			this.m_slot.initSlot(args);
			const coinNum = SlotCommon.HallConfig.USER_INFO_DATA.coins;
			if (coinNum == 2000000) {
				this.showGuide1();
			} else if (coinNum == 2200000) {
				this.showGuide3();
			}
		}
	}

	onLoad(){
		super.onLoad();
		const scale = find("Canvas").getChildByName("hallView").getChildByName("centerNode").scale;
		this.m_slot.node.parent.parent.scale = scale;
		this.m_guideView3.getComponent(Widget).left += sys.getSafeAreaRect().xMin;
	}

	private showGuide1(){
		const coin = SlotCommon.HallConfig.USER_INFO_DATA.coins;
		SlotCommon.HallConfig.USER_INFO_DATA.coins = 0;
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, 0);
		this.m_guideView1.active = true;
		this.m_guideView1.on(Node.EventType.TOUCH_END, ()=>{
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.GUIDE_STEP1);
			SlotCommon.HallConfig.USER_INFO_DATA.coins = coin;
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_COIN, coin);
			UIManager.getInstance().showCoinEffect(this.m_guideView1.getChildByName("sz").worldPosition, null, this.node);
			this.scheduleOnce(()=>{
				this.m_guideView1.active = false;
				this.showGuide2();
			}, 1.5);
		}, this);
	}

	private showGuide2() {
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_RECVIVE_RESULT, (rewardNum: number)=>{
			if (rewardNum == 0) {
				this.m_btnCollect.interactable = true;
				return;
			}
			NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ONLINE_REWARD_RECVIVE_RESULT, this);
			this.scheduleOnce(() => {
				this.m_guideView2.active = false;
				this.showGuide3();
			}, 1.5);
		}, this);
		this.m_guideView2.active = true;
	}

	private showGuide3() {
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SLOT_READY, () => {
			this.m_guideView3.active = false;
			NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SLOT_READY, this);
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.GUIDE_VIEW);
		}, this);
		this.m_guideView3.active = true;
	}

	private onClickCollect(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.GUIDE_STEP2);
		this.m_btnCollect && (this.m_btnCollect.interactable = false);
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_ONLINE_REWARD_COLLECT);
	}

	private onClickBuy(){
		UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.GUIDE_VIEW);
		UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.CREATE_GUIDE_SLOT, this);
	}
}