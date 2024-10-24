
import { _decorator, Component, Node, Label } from 'cc';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = DebugSlotAlertView
 * DateTime = Wed Dec 01 2021 16:17:48 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = DebugSlotAlertView.ts
 * FileBasenameNoExtension = DebugSlotAlertView
 * URL = db://assets/Main/script/View/SubView/DebugSlotAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('DebugSlotAlertView')
export class DebugSlotAlertView extends AlertView {
	@property(Label)
	private m_lblReelSpeed: Label = null;

	@property(Label)
	private m_lblAutoStopTime: Label = null;

	@property(Label)
	private m_lbl2xStopTime: Label = null;

	@property(Label)
	private m_lblAutoSpinTime: Label = null;

	onLoad(){
		super.onLoad();
		this.m_lblReelSpeed.string = String(SlotCommon.SlotConfig.WHEEL_SPEED);
		this.m_lblAutoStopTime.string = String(SlotCommon.SlotConfig.AUTO_STOP_TIME);
		this.m_lbl2xStopTime.string = String(SlotCommon.SlotConfig.WISH_STOP_TIME);
		this.m_lblAutoSpinTime.string = String(SlotCommon.SlotConfig.AUTO_SPIN_TIME);
	}

	showView(){
		this.node.active = true;
	}

    private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.DEBUG_VIEW);
	}

	private onClickReelSpeed(event: Event, clickType: number){
		SlotCommon.SlotConfig.WHEEL_SPEED += (0.001 * clickType);
		if (SlotCommon.SlotConfig.WHEEL_SPEED < 0.001){
			SlotCommon.SlotConfig.WHEEL_SPEED = 0.001;
		}
		SlotCommon.SlotConfig.WHEEL_SPEED = CustomTools.toDecimal(SlotCommon.SlotConfig.WHEEL_SPEED, 3);
		this.m_lblReelSpeed.string = String(SlotCommon.SlotConfig.WHEEL_SPEED);
	}

	private onClickAutoStop(event: Event, clickType: number) {
		SlotCommon.SlotConfig.AUTO_STOP_TIME += (0.1 * clickType);
		if (SlotCommon.SlotConfig.AUTO_STOP_TIME < 0.1) {
			SlotCommon.SlotConfig.AUTO_STOP_TIME = 0.1;
		}
		SlotCommon.SlotConfig.AUTO_STOP_TIME = CustomTools.toDecimal(SlotCommon.SlotConfig.AUTO_STOP_TIME, 1);
		this.m_lblAutoStopTime.string = String(SlotCommon.SlotConfig.AUTO_STOP_TIME);
	}

	private onClick2xStop(event: Event, clickType: number) {
		SlotCommon.SlotConfig.WISH_STOP_TIME += (0.1 * clickType);
		if (SlotCommon.SlotConfig.WISH_STOP_TIME < 0.1) {
			SlotCommon.SlotConfig.WISH_STOP_TIME = 0.1;
		}
		SlotCommon.SlotConfig.WISH_STOP_TIME = CustomTools.toDecimal(SlotCommon.SlotConfig.WISH_STOP_TIME, 1);
		this.m_lbl2xStopTime.string = String(SlotCommon.SlotConfig.WISH_STOP_TIME);
	}

	private onClickAutoSpinTime(event: Event, clickType: number) {
		SlotCommon.SlotConfig.AUTO_SPIN_TIME += (0.1 * clickType);
		if (SlotCommon.SlotConfig.AUTO_SPIN_TIME < 0.1) {
			SlotCommon.SlotConfig.AUTO_SPIN_TIME = 0.1;
		}
		SlotCommon.SlotConfig.AUTO_SPIN_TIME = CustomTools.toDecimal(SlotCommon.SlotConfig.AUTO_SPIN_TIME, 1);
		this.m_lblAutoSpinTime.string = String(SlotCommon.SlotConfig.AUTO_SPIN_TIME);
	}
}
