
import { _decorator, Component, Node, SpriteFrame, Button, tween, Tween } from 'cc';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import ConsoleLog from "../Utils/ConsoleLog";
import ResourcesManager from "../Controller/ResourcesManager";
import {HttpManager} from "../Controller/network/HttpManager";
import {HallSocketManager} from "../Controller/network/HallSocketManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SpinButton
 * DateTime = Mon Nov 29 2021 17:17:23 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SpinButton.ts
 * FileBasenameNoExtension = SpinButton
 * URL = db://assets/Slots/Common/script/SpinButton.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('SpinButton')
export class SpinButton extends Component {
	@property(SpriteFrame)
	private m_autoFrame: SpriteFrame = null;

	@property(SpriteFrame)
	private m_autoPressFrame: SpriteFrame = null;

	private m_normalFrame: SpriteFrame = null;
	private m_normalPressFrame: SpriteFrame = null;
	private m_btn: Button = null;
	private m_isAuto: boolean = false;
	private m_isEnableClick: boolean = true;
	private m_isCanSpin: boolean = true;

	onLoad() {
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, ()=>{
			this.m_btn.interactable = true;
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_ERROR, ()=>{
			this.m_btn.interactable = true;
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.CLOSE_AUTO_SPIN, () => {
			this.closeAuto();
		}, this);

		this.m_btn = this.node.getComponent(Button);
		this.m_normalFrame = this.m_btn.normalSprite;
		this.m_normalPressFrame = this.m_btn.pressedSprite;

		let time: number = 0;
		this.node.on(Node.EventType.TOUCH_START, () => {
			if (!SlotCommon.SlotConfig.SPIN_BTN_ENABLE) {
				return;
			}
			if (SlotCommon.HallConfig.USER_INFO_DATA.coins < SlotCommon.SlotConfig.BET_DATA.bet) {
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SHOP_VIEW);
				return;
			}
			this.schedule(() => {
				time += 0.1;
				if (time >= SlotCommon.SlotConfig.AUTO_SPIN_TIME) {
					let slotBundle = ResourcesManager.getInstance().getSlotBundle();
					if (slotBundle) {
						HttpManager.uploadEvent(slotBundle.name + "_spin_auto");
					}
					this.unscheduleAllCallbacks();
					time = 0;
					this.m_isEnableClick = false;
					this.openAuto();
				}
			}, 0.1);
		}, this);

		this.node.on(Node.EventType.TOUCH_END, () => {
			time = 0;
			this.unscheduleAllCallbacks();
		}, this);
	}

	onDisable(){
		this.closeAuto();
	}

	private onClick() {
		if(!this.m_isCanSpin){
			return;
		}
		if (!this.m_isEnableClick) {
			this.m_isEnableClick = true;
			return;
		}
		if (this.m_isAuto) {
			this.closeAuto();
			return;
		}
		if (!SlotCommon.SlotConfig.SPIN_BTN_ENABLE) {
			return;
		}
		this.setCD();
		if(!SlotCommon.SlotConfig.SLOT_IS_RUNNING){
			if (SlotCommon.HallConfig.USER_INFO_DATA.coins < SlotCommon.SlotConfig.BET_DATA.bet) {
				//货币不足弹出商店界面
				// UIManager.getInstance().addView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW);
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SHOP_VIEW);
				return;
			}
			this.m_btn.interactable = false;
			// this.scheduleOnce(()=>{
			// 	this.m_btn.interactable = true;
			// }, 1);
			let slotBundle = ResourcesManager.getInstance().getSlotBundle();
			if (slotBundle) {
				HttpManager.uploadEvent(slotBundle.name + "_spin");
			}
			ConsoleLog.getInstance().info(this, `send start_slot1`);
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
			ConsoleLog.getInstance().info(this, `send cs_machine_spin1`);
			const slotIsConnected = WSManager.getInstance().getSlotIsConnected();
			if (!slotIsConnected) {
				this.scheduleOnce(() => {
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT);
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_ERROR);
					if(SlotCommon.SlotConfig.IS_AUTO_SPIN) {
						NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.CLOSE_AUTO_SPIN);
					}
					if (!SlotCommon.SlotConfig.SPIN_BTN_ENABLE) {
						SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
					}
					if (SlotCommon.SlotConfig.SLOT_IS_RUNNING) {
						SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
					}
				}, 1);
			} else {
				WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
			}
		} else {
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT);
		}
	}

	setCD(){
		Tween.stopAllByTarget(this.node);
		this.m_isCanSpin = false;
		tween(this.node).delay(0.5).call(()=>{
			this.m_isCanSpin = true;
		}).start();
	}

	private openAuto() {
		ConsoleLog.getInstance().info(this, `openAuto ${this.m_isAuto}`);
		this.m_isAuto = true;
		this.m_btn.normalSprite = this.m_autoFrame;
		this.m_btn.hoverSprite = this.m_autoFrame;
		this.m_btn.pressedSprite = this.m_autoPressFrame;
		SlotCommon.SlotConfig.IS_AUTO_SPIN = true;
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE, () => {
			ConsoleLog.getInstance().info(this, `openAuto recv show_spin_result_complete`);
			if (!SlotCommon.SlotConfig.SPIN_BTN_ENABLE) {
				return;
			}
			if (SlotCommon.HallConfig.USER_INFO_DATA.coins < SlotCommon.SlotConfig.BET_DATA.bet){
				this.closeAuto();
				// Add By Zack@20230724
				if (SlotCommon.HallConfig.VIP_INFO_DATA.vipLevel > 1) {
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SHOP_VIEW);
				} else {
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_FIRST_RECHARGE);
				}
				return;
			}
			if (this.m_isAuto) {
				ConsoleLog.getInstance().info(this, `send start_slot3`);
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
				ConsoleLog.getInstance().info(this, `send cs_machine_spin3`);
				WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
			}
		}, this);
		if(!SlotCommon.SlotConfig.SLOT_IS_RUNNING){
			ConsoleLog.getInstance().info(this, `send start_slot2`);
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
			ConsoleLog.getInstance().info(this, `send cs_machine_spin2`);
			WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
		}
	}

	getIsAuto(): boolean {
		ConsoleLog.getInstance().info(this, `getIsAuto ${this.m_isAuto}`);
		return this.m_isAuto;
	}

	closeAuto() {
		ConsoleLog.getInstance().info(this, `closeAuto ${this.m_isAuto}`);
		SlotCommon.SlotConfig.IS_AUTO_SPIN = false;
		this.m_isAuto = false;
		this.m_btn.normalSprite = this.m_normalFrame;
		this.m_btn.hoverSprite = this.m_normalFrame;
		this.m_btn.pressedSprite = this.m_normalPressFrame;
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE, this);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_ERROR, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.CLOSE_AUTO_SPIN, this);
	}
}
