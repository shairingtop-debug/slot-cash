
import { _decorator, assetManager, Animation, AnimationClip, Component, Label, Button, Prefab } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import ResourcesManager from "../../Controller/ResourcesManager";
import {HttpManager} from "../../Controller/network/HttpManager";
import ConsoleLog from "../../Utils/ConsoleLog";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotBottomView
 * DateTime = Tue Dec 21 2021 11:25:26 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotBottomView.ts
 * FileBasenameNoExtension = SlotBottomView
 * URL = db://assets/Main/script/View/SubView/SlotBottomView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SlotBottomView')
export class SlotBottomView extends Component {
	@property({ type: Prefab, displayName:'' })
	private shopView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private betAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private slotInfoAlertView: Prefab = null;
	
	@property(Label)
	private m_lblBet: Label = null;

	@property(Label)
	private m_lblWin: Label = null;

	@property(Button)
	private m_btnBetReduce: Button = null;

	@property(Button)
	private m_btnBetPlus: Button = null;

	private m_maxBet: number = 0;

	onLoad(){
		this.initBuyEffect();
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, (num: number) => {
			CustomTools.updateLabelNum(this.m_lblWin, 0, num);
		}, this);
		
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_BET_NUM, (info: SlotCommon.BET_INFO) => {
			if (this.m_maxBet != 0 && this.m_maxBet!=info.maxBet){
				UIManager.getInstance().showToast(`UNLOCKED BETMAX ${(info.maxBet / 100).toFixed(2)}`);
			}
			this.m_maxBet = info.maxBet;
			this.updateBtnSuatus(info);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, ()=>{
			if (SlotCommon.HallConfig.VIP_INFO_DATA.vipLevel > 1 && SlotCommon.SlotConfig.BET_DATA.step == 1) {
				this.onClickBetChange(null, 1);
			}
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SHOP_VIEW, () => {
			this.onClickBuy();
		}, this);
	}

	onEnable(){
		this.updateBtnSuatus(SlotCommon.SlotConfig.BET_DATA);
	}

	private initBuyEffect() {
		let bundle = assetManager.getBundle('Hall');
		if (bundle) {
			bundle.load(`res/common/animation/machine_buy`, AnimationClip, (error: Error, animClip:AnimationClip)=>{
				if(error){
					return;
				}
				let btnBuy = this.node.getChildByName("btnBuy");
				let btnBuyAnim = btnBuy.addComponent(Animation);
				btnBuyAnim.playOnLoad = true;
				btnBuyAnim.clips = [animClip];
				btnBuyAnim.play(animClip.name);
			});
		}
	}

	private updateBtnSuatus(info: SlotCommon.BET_INFO){
		this.m_btnBetReduce.interactable = info.step > 1;
		// Add By Zack@20230717 VIP Can't bet 0.2
		if (SlotCommon.HallConfig.VIP_INFO_DATA.vipLevel > 1) {
			this.m_btnBetReduce.interactable = info.step > 2;
			this.m_btnBetPlus.interactable = info.maxStep > info.step;
		} else {
			this.m_btnBetPlus.interactable = true;
		}
		this.m_lblBet.string = CustomTools.bigNumber2Str(info.bet);
	}

    private onClickBuy(){
		let slotBundle = ResourcesManager.getInstance().getSlotBundle();
		if (slotBundle) {
			HttpManager.uploadEvent(slotBundle.name + "_buy");
		}
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.shopView); 
	}

	private onClickRule(){
		let slotBundle = ResourcesManager.getInstance().getSlotBundle();
		if (slotBundle) {
			HttpManager.uploadEvent(slotBundle.name + "_help");
		}
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SLOT_INFO_VIEW, this.slotInfoAlertView);
	}

	private onClickBetChange(e: Event, changeType:number){
		if (SlotCommon.SlotConfig.SLOT_IS_RUNNING || SlotCommon.SlotConfig.IS_AUTO_SPIN) {
			return;
		}
		// Add By Zack@20230604
		const vipInfo = SlotCommon.HallConfig.VIP_INFO_DATA;
		ConsoleLog.getInstance().info(this, `onClickBetPlus ${JSON.stringify(SlotCommon.SlotConfig.BET_DATA)}`);
		if (changeType == 1 && vipInfo.vipLevel < 2) {
			if (SlotCommon.SlotConfig.BET_DATA.step == 2) {
				UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.BET_ALERT_VIEW, this.betAlertView);
				// UIManager.getInstance().showToast("Become VIP to bet more amounts", 2);
				// this.scheduleOnce(() => {
				// 	UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SHOP_VIEW, this.shopView);
				// }, 2);
				return;
			}
		}
		WSManager.getInstance().sendSlotMsg(changeType == 1 ? SlotCommon.SLOT_CMD.BET_PLUS : SlotCommon.SLOT_CMD.BET_MINUS);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_BET_NUM, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_VIP_INFO, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SHOP_VIEW, this);
	}
}
