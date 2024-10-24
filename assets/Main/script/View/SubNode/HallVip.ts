
import { _decorator, Component, SpriteFrame, Sprite, Prefab } from 'cc';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import {HttpManager} from "../../Controller/network/HttpManager";
import {SlotCommon} from "../../Controller/SlotCommon";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = HallVip
 * DateTime = Fri Nov 26 2021 13:50:19 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HallVip.ts
 * FileBasenameNoExtension = HallVip
 * URL = db://assets/Main/script/View/SubView/HallVip.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('HallVip')
export class HallVip extends Component {
	@property({ type: Prefab, displayName:'' })
	private vipInfoAlertView: Prefab = null;

    @property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	setVipLevel(vipLevel: number){
		this.node.getComponent(Sprite).spriteFrame = this.m_iconFrames[vipLevel-1];
	}

	private onClick(){
		HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_CLICK_VIP);
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.VIP_INFO_VIEW, this.vipInfoAlertView);
	}
}
