
import { _decorator, Component, Node, Label, ProgressBar, tween, AudioClip, AudioSource } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import WSManager from '../../Controller/network/WSManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import CustomTools from '../../Utils/CustomTools';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotSettleAlertView
 * DateTime = Wed Sep 07 2022 18:28:52 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotSettleAlertView.ts
 * FileBasenameNoExtension = AdSlotSettleAlertView
 * URL = db://assets/Main/script/View/SubView/AdSlotSettleAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('AdSlotSettleAlertView')
export class AdSlotSettleAlertView extends AlertView {
    @property(Label)
	private m_lblJackpot: Label = null;

	@property(Label)
	private m_lblTotal: Label = null;

	@property(ProgressBar)
	private m_progressList: ProgressBar[] = [];

	@property(AudioClip)
	private m_viewShowClip: AudioClip = null;

	@property(AudioClip)
	private m_progressClip: AudioClip = null;

	@property(AudioSource)
	private m_audioSource: AudioSource = null;

	showView(args: any, cb: () => void) {
		AudioManager.getInstance().playSound(this.m_viewShowClip);

		this.m_lblTotal.string = CustomTools.bigNumber2Str(args['totalWin']);

		const jackpotNum = args['jackpotWin'];
		this.m_lblJackpot.string = CustomTools.bigNumber2Str(jackpotNum);
		this.m_lblJackpot.node.parent.active = jackpotNum != 0;
		
		const symbolWinList: number[] = args['symbolWinList'];
		let symbolMax = 0;
		for (let symbolNum of symbolWinList){
			symbolNum > symbolMax && (symbolMax = symbolNum);
		}
		AudioManager.getInstance().playMusic(this.m_progressClip, true, this.m_audioSource);
		for(let i=0; i<10; i++){
			const progressBar = this.m_progressList[i];
			const symbolNum = symbolWinList[i];
			const lblSymbol = progressBar.getComponentInChildren(Label);
			lblSymbol.string = CustomTools.bigNumber2Str(symbolNum);
			tween(progressBar).to(3, { progress: symbolNum / symbolMax}).call(()=>{
				AudioManager.getInstance().stopMusic(this.m_audioSource);
			}).start();
		}
	}

	private onClickCollect(){
		UIManager.getInstance().showCoinEffect(this.m_lblTotal.node.worldPosition);
		this.scheduleOnce(()=>{
			UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.AD_SLOT_SETTLE_VIEW);
			WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_GET_COINS);
		}, 1);
	}
}
