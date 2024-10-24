
import { _decorator, Component, Node, TextAsset, Label, ProgressBar, tween, Tween, Button, v3, AudioClip, Animation, Vec3 } from 'cc';
import { EventType } from '../../../../Slots/slot16/script/logic/special_block_controller';
import { AudioManager } from '../../Controller/AudioManager';
import { LocalConfigManager } from '../../Controller/LocalConfigManager';
import { HttpManager } from '../../Controller/network/HttpManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import ResourcesManager from '../../Controller/ResourcesManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AdSlotDoor } from '../../Model/AdSlotDoor';
import { AdSlotWheelRow } from '../../Model/AdSlotWheelRow';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotMachineView
 * DateTime = Mon Sep 05 2022 15:50:05 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotMachineView.ts
 * FileBasenameNoExtension = AdSlotMachineView
 * URL = db://assets/Main/script/View/SubView/AdSlotMachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
interface AD_SLOT_SPIN_RESULT{
	rowIndex: number,
	reward: number,
	jackpotType: number,
	symbolRewards: number[] 
}
 
@ccclass('AdSlotMachineView')
export class AdSlotMachineView extends Component {
	@property(Label)
	private m_lblUpgrade: Label = null;

	@property(Label)
	private m_lblProgress: Label = null;

	@property(ProgressBar)
	private m_progress: ProgressBar = null;

	@property(Label)
	private m_lblSpinTime: Label = null;

	@property(Label)
	private m_lblWin: Label = null;

	@property(Button)
	private m_btnSpin: Button = null;

	@property(Label)
	private m_lblJackpotArr: Label[] = [];

	@property(AdSlotDoor)
	private m_door: AdSlotDoor = null;

	@property(Node)
	private m_wheelContent: Node = null;

	@property(AdSlotWheelRow)
	private m_wheelRows: AdSlotWheelRow[] = [];

	@property(AudioClip)
	private m_wheelStopClip: AudioClip = null;

	@property(AudioClip)
	private m_bgmClip: AudioClip = null;

	@property(AudioClip)
	private m_bgmStartClip: AudioClip = null;

	@property(Node)
	private m_tipView: Node = null;

	@property(Animation)
	private m_startAni: Animation = null;

	@property(AudioClip)
	private m_startClip: AudioClip = null;

	@property(AudioClip)
	private m_jackpotClips: AudioClip[] = [];

	@property(Node)
	private m_spinLight: Node = null;

	@property(Label)
	private m_lblSingleWin: Label = null;

	@property(Node)
	private m_guideSpinBtn: Node = null;

	@property(Animation)
	private m_flyEffAni: Animation = null;

	private m_wheelConfig: string[][] = [];
	private m_spinTimes: number = 0;		//spin次数
	private m_spinTime: number = 30;		//spin倒计时
	private m_currUpgradeCoin: number = 0;
	private m_currPower: number = 0;
	private m_totalPower: number = 0;
	private m_jackpotNum: number[] = [0, 0, 0];

	private m_wheelConfigRowIndex: number = 0;			//滚轮当前使用配置表的最大行数下标

	private m_spinResultList: AD_SLOT_SPIN_RESULT[] = [];

	private m_wheelIsRunning: boolean = false;

	private m_totalWin: number = 0;
	private m_jackpotTotalWin: number = 0;
	private m_symbolCountList: number[] = [];

	private m_symbolLevelList: number[] = [];

	start(){
		UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		AudioManager.getInstance().playMusic(this.m_bgmClip, true);
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_AD_SLOT_VIEW);
		NotificationCenter.getInstance().onEvent("unlock_ad_slot", ()=>{
			this.m_btnSpin.interactable = true;
			this.m_spinLight.active = true;
			this.m_lblSpinTime.string = "30";
		}, this);
		NotificationCenter.getInstance().onEvent("lock_ad_slot", ()=>{
			this.m_btnSpin.interactable = false;
			this.m_spinLight.active = false;
		}, this);

		this.m_startAni.on(Animation.EventType.FINISHED, ()=>{
			this.m_startAni.node.active = false;
			this.startTime();
		}, this);

		if(LocalConfigManager.getInstance().isFirstPlayAdSlot()){
			this.m_tipView.active = true;
			this.m_tipView.getComponent(Animation).on(Animation.EventType.FINISHED, ()=>{
				tween(this.m_guideSpinBtn).repeatForever(tween().to(0.6, {scale: v3(1.2, 1.2, 1)}).to(0.3, {scale: Vec3.ONE})).start();
			}, this);
		}
	}

	initAdSlot(data: any){
		this.initConfig(data);
	}

	private async initConfig(data: any){
		const asset = await ResourcesManager.getInstance().getResWithPath("configs/ad_slot_wheels" , TextAsset);
		let configArr: string[] = asset.text.split("\r\n");
		if (configArr.length === 0) {
			ConsoleLog.getInstance().error(this, "parse csv config file error:" + name);
			return;
		}

		for (let i = 1, count = configArr.length; i < count; i++) {
			const rowStr = configArr[i];
			this.m_wheelConfig.push(rowStr.split(","));
		}

		this.initUI(data);
	}

	private initUI(data: any){
		const symbolInfos = data['adSlotSymbols'];
		for(let i=0; i<symbolInfos.length; i++){
			const symbolInfo = symbolInfos[i];
			if (symbolInfo){
				this.m_symbolLevelList.push(symbolInfo.symbolLevel);
			}
		}

		const info = data['adSlotPlayerInfo'];
		this.m_door.initDoor(data['countDown'], info['unlockDiamondCount']);
		this.m_currUpgradeCoin = info['gameCoins'];
		this.m_lblUpgrade.string = String(this.m_currUpgradeCoin);

		this.m_currPower = info['currentExperienceCount'];
		this.m_totalPower = info['experienceCount'];
		this.m_lblProgress.string = `${this.m_currPower}/${this.m_totalPower}`;
		this.updateProgress(this.m_currPower / this.m_totalPower);

		const jackpotConfig = data['adSlotJackPotConfig'];
		this.startJackpot(jackpotConfig);

		this.m_wheelConfigRowIndex = data['startIndex'];

		this.initWheel();
	}

	private updateProgress(progress: number){
		if (this.m_progress.progress > progress){
			tween(this.m_progress).to(1, { progress: 1 }).call(()=>{
				this.m_progress.progress = 0;
			}).start();
		} else {
			tween(this.m_progress).to(1, { progress: progress }).start();
		}
	}

	private initWheel(){
		for(let i=0; i<6; i++){
			const wheelRow = this.m_wheelRows[i];
			const config = this.m_wheelConfig[this.m_wheelConfigRowIndex];
			wheelRow.setItems(this.m_wheelConfigRowIndex, config);
			this.m_wheelConfigRowIndex ++;
			if (this.m_wheelConfigRowIndex>=this.m_wheelConfig.length){
				this.m_wheelConfigRowIndex = 0;
			}
		}
	}

	private startJackpot(jackpotConfig: any){
		if (!jackpotConfig || jackpotConfig.length!=3){
			return;
		}

		for(let i=0; i<3; i++){
			const lable = this.m_lblJackpotArr[i];
			const jackpotGrandInfo = jackpotConfig[i];
			this.m_jackpotNum[i] = jackpotGrandInfo['rewardCoin'];
			const time = jackpotGrandInfo['growthTime'];
			const max = this.m_jackpotNum[i] * (1 + jackpotGrandInfo['growthRate']);
			lable.string = CustomTools.bigNumber2Str(this.m_jackpotNum[i]);
			const action = tween({ num: this.m_jackpotNum[i] }).to(time, { num: max }, {
				onStart: () => {
					lable.string = CustomTools.bigNumber2Str(this.m_jackpotNum[i]);
				},
				progress: (start: number, end: number, current: number, ratio: number) => {
					const offset = start + (end - start) * ratio;
					lable.string = CustomTools.bigNumber2Str(Math.floor(offset));
					return offset;
				},
				onComplete: () => {
					lable.string = CustomTools.bigNumber2Str(max);
					this.m_jackpotNum[i] = jackpotGrandInfo['rewardCoin'];
					this.startJackpot(jackpotConfig);
				}
			}).tag(10000+i);
			action.start();
		}
	}

	private onClickUpgrade(){
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.AD_SLOT_UPGRADE_VIEW, false, this.m_symbolLevelList, (num: number)=>{
			this.m_currUpgradeCoin -= num;
			this.m_lblUpgrade.string = String(this.m_currUpgradeCoin);
		});
	}

    private onClickJackpot(){
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.AD_SLOT_JACKPOT_INFO_VIEW, false);
	}

	private onClickSpin(){
		if (this.m_wheelIsRunning){
			return;
		}
		if (this.m_spinTimes >= 30){
			this.m_door.resetDoor();
			return;
		}
		if(this.m_spinTimes == 0){
			UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			HttpManager.adSlotSpin((isSuccess: boolean, data: any)=>{
				UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
				if(isSuccess){
					this.initSpinResult(data);
				}
			});
			return;
		}
		this.startSpin(false);
	}

	private initSpinResult(data: any){
		this.m_currUpgradeCoin = data['gameCoins'];
		this.m_lblUpgrade.string = String(this.m_currUpgradeCoin);

		this.m_currPower = data['currentExperienceCount'];
		this.m_totalPower = data['experienceCount'];
		this.m_lblProgress.string = `${this.m_currPower}/${this.m_totalPower}`;

		this.m_spinResultList = [];
		const resultDataList = data['adSlotSymbolsRewardList'];
		for (let resultData of resultDataList){
			const symbolData = resultData['adSlotSymbolCountRewards'];
			const symbolRewards: number[] = [];
			for (let symbolReward of symbolData){
				symbolRewards.push(symbolReward['reward']);
			}
			this.m_spinResultList.push({
				rowIndex: resultData['index'],
				reward: resultData['reward'],
				jackpotType: resultData['jackPotType'],
				symbolRewards: symbolRewards
			})
		}

		this.startSpin(true);
	}

	private startSpin(isFirst: boolean){
		if(isFirst){
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_ADSLOT_TIME, 3610);
			this.m_flyEffAni.node.active = true;
			this.m_flyEffAni.play("adslot_eff_fly");
			this.scheduleOnce(()=>{
				this.m_flyEffAni.node.active = false;
				this.m_startAni.node.active = true;
				this.m_startAni.play();
				this.updateProgress(this.m_currPower / this.m_totalPower);
				AudioManager.getInstance().playMusic(this.m_startClip, false);
			}, 1);
		} else {
			this.wheelRun();
		}
	}

	private startTime(){
		AudioManager.getInstance().playMusic(this.m_bgmStartClip, true);
		this.m_spinTime = 30;
		this.m_lblSpinTime.string = String(this.m_spinTime);
		this.schedule(()=>{
			this.m_spinTime--;
			this.m_lblSpinTime.string = String(this.m_spinTime);
			if(this.m_spinTime == 0){
				if(!this.m_wheelIsRunning){
					this.m_btnSpin.interactable = false;
					this.m_spinLight.active = false;
					this.gameOver();
				}
			}
		}, 1, 29, 1);
		this.wheelRun();
	}

	private wheelRun(){
		this.m_wheelIsRunning = true;
		tween(this.m_wheelContent).by(0.07, {position:v3(0, -205)}).call(()=>{
			const rowItem = this.m_wheelRows.shift();
			const config = this.m_wheelConfig[this.m_wheelConfigRowIndex];
			rowItem.setItems(this.m_wheelConfigRowIndex, config);
			this.m_wheelConfigRowIndex++;
			if (this.m_wheelConfigRowIndex >= this.m_wheelConfig.length) {
				this.m_wheelConfigRowIndex = 0;
			}
			rowItem.setToLastRow();
			this.m_wheelRows.push(rowItem);
			if (this.m_wheelRows[0].configIndex == this.m_spinResultList[this.m_spinTimes].rowIndex){
				this.wheelStop();
			} else {
				this.wheelRun();
			}
		}).start();
	}

	private wheelStop(){
		AudioManager.getInstance().playSound(this.m_wheelStopClip);
		for(let i=0; i<4; i++){
			const rowItem = this.m_wheelRows[i];
			rowItem.wheelStop();
		}
		const spinResult = this.m_spinResultList[this.m_spinTimes];
		const winNum = spinResult.reward;
		CustomTools.updateLabelNum(this.m_lblWin, this.m_totalWin, this.m_totalWin + winNum, 2, false);
		this.m_totalWin += winNum;

		const jackpotType = spinResult.jackpotType;
		if (jackpotType>0){
			AudioManager.getInstance().playSound(this.m_jackpotClips[jackpotType - 1]);
			const jackpotNum = this.m_jackpotNum[jackpotType - 1];
			if (jackpotNum){
				this.m_jackpotTotalWin += jackpotNum;
				this.m_totalWin += jackpotNum;
			}
		}

		this.showSingleWin(winNum, jackpotType);

		const symbolRewards = spinResult.symbolRewards;
		for (let i = 0, count = symbolRewards.length; i<count; i++){
			if(!this.m_symbolCountList[i]){
				this.m_symbolCountList[i] = symbolRewards[i];
			} else {
				this.m_symbolCountList[i] += symbolRewards[i];
			}
		}

		this.m_spinTimes++;
		this.scheduleOnce(()=>{
			this.m_wheelIsRunning = false;
			if (this.m_spinTime <= 0) {
				this.m_btnSpin.interactable = false;
				this.m_spinLight.active = false;
				this.scheduleOnce(this.gameOver.bind(this), 0.5);
			}
		}, 0.5);
	}

	private showSingleWin(winNum: number, jackpotType: number){
		this.m_lblSingleWin.node.position = v3(0, -480);
		switch(jackpotType){
			case 0:
				this.m_lblSingleWin.string = "+" +CustomTools.bigNumber2Str(winNum);
				break;
			case 1:
				this.m_lblSingleWin.string = "MINOR JACKPOT\n"+"+"+CustomTools.bigNumber2Str(winNum);
				break;
			case 2:
				this.m_lblSingleWin.string = "MAJOR JACKPOT\n" + "+" + CustomTools.bigNumber2Str(winNum);
				break;
			case 3:
				this.m_lblSingleWin.string = "GRAND JACKPOT\n" + "+" +CustomTools.bigNumber2Str(winNum);
				break;
		}
		this.m_lblSingleWin.node.scale = Vec3.ONE;
		this.m_lblSingleWin.node.active = true;
		tween(this.m_lblSingleWin.node).to(0.3, {position:v3(0, -200), scale: v3(2, 2, 1)}).delay(0.5).to(0.2, {position:v3(0, -100), scale:Vec3.ZERO}).call(()=>{
			this.m_lblSingleWin.node.active = false;
		}).start();
	}

	private gameOver(){
		AudioManager.getInstance().playMusic(this.m_bgmClip, true);
		this.m_door.resetDoor();
		this.scheduleOnce(()=>{
			UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			HttpManager.adSlotSettle(this.m_spinTimes, this.m_jackpotTotalWin, (isSuccess: boolean) => {
				UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
				if (isSuccess) {
					UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.AD_SLOT_SETTLE_VIEW, false, {
						totalWin: this.m_totalWin,
						jackpotWin: this.m_jackpotTotalWin,
						symbolWinList: this.m_symbolCountList
					});
				}
				this.m_spinTimes = 0;
				this.m_totalWin = 0;
				this.m_symbolCountList = [];
				this.m_jackpotTotalWin = 0;
			});
		}, 1);
	}

	private onClickTipSpin(){
		LocalConfigManager.getInstance().setNotFirstPlayAdSlot();
		this.m_tipView.destroy();
	}

	onDestroy(){
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW);
		for (let i = 0; i < 3; i++) {
			Tween.stopAllByTag(10000 + i);
		}
		NotificationCenter.getInstance().offEvent("unlock_ad_slot", this);
		NotificationCenter.getInstance().offEvent("lock_ad_slot", this);
	}
}
