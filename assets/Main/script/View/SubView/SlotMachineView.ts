
import { _decorator, Component, Node, AudioSource, AudioClip, Label, find, Camera, tween, v3, Tween, Layout, view, Animation, TweenSystem, UITransform, Prefab } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import ResourcesManager from '../../Controller/ResourcesManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { SlotWheel } from '../../Model/SlotWheel';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotMachineView
 * DateTime = Tue Dec 28 2021 09:58:22 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotMachineView.ts
 * FileBasenameNoExtension = SlotMachineView
 * URL = db://assets/Main/script/View/SubView/SlotMachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SlotMachineView')
export abstract class SlotMachineView extends Component {
	@property(Prefab)
	protected m_bigWinView: Prefab = null;

	@property(SlotWheel)
	protected m_wheelContents: SlotWheel[] = [];

	@property(Layout)
	private m_content: Layout = null;

	@property(AudioSource)
	protected m_audioSource: AudioSource = null;

	@property(AudioClip)
	protected m_bgmClip: AudioClip = null;

	@property(AudioClip)
	protected m_winClip: AudioClip = null;

	@property(AudioClip)
	protected m_screenShakeClip: AudioClip = null;

	@property(AudioClip)
	protected m_spinClips: AudioClip[] = [];

	@property(Node)
	private m_jackpotNodes: Node[] = [];

	@property(Label)
	protected m_lblWin: Label = null;

	@property(Animation)
	private m_spinAni: Animation = null;

	@property(Node)
	private m_winAniNode: Node[] = [];
	private m_winEffectIndex: number = 0;

	private m_heartInterval: number = -1;
	protected m_spinResult: SlotCommon.SPIN_RESULT_DATA = null;

	protected m_isUsePublic: boolean = true;

	protected m_wheelStopCount: number = 0;
	private m_wheelCount: number = 0;

	protected m_isFree: boolean = false;

	private m_jackpotFireAni: {[id:string]: Animation} = {};

	onLoad() {
		this.m_heartInterval = setInterval(() => {
			WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.HEARTBEAT);
		}, 3000);

		if(this.m_content){
			const winHeight = view.getDesignResolutionSize().height;
			const desHeight = 1080;
			if (winHeight > desHeight){
				const offset = (winHeight - desHeight-280) / (this.m_content.node.children.length-1);
				this.m_content.spacingY = offset;
			}
		}

		SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
		SlotCommon.SlotConfig.IS_SPECIAL = false;
		
		this.initJackpot(true);

		this.m_wheelCount = this.m_wheelContents.length;

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, this.onRecvSpinResult.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, this.startRunSlot.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this.onStopWheel.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_JACKPOT, this.initJackpot.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT, this.showResult.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_RECEIVE_RESULT, this.onRecvTaskRecviveResult.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SUB_VIEW, (isShow: boolean)=>{
			if(isShow){
				this.pauseSlot();
			} else {
				this.resumeSlot();
			}
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_ALERT_VIEW, (isShow: boolean) => {
			if (isShow) {
				this.pauseSlot();
			} else {
				this.resumeSlot();
			}
		}, this);

		this.m_spinAni && this.m_spinAni.on(Animation.EventType.STOP, () => {
			this.m_spinAni.node.active = false;
		});

		if(this.m_isUsePublic){
			const wheelConfigs = SlotCommon.SlotConfig.WHEEL_CONFIGS;
			for (let i = 0, count = wheelConfigs.length; i < count; i++) {
				const itemNames: string[] = wheelConfigs[i];
				const wheel: SlotWheel = this.m_wheelContents[i];
				if (!wheel) {
					ConsoleLog.getInstance().error(this, "Not find wheel content: " + i);
					continue;
				}
				wheel.initReels(i, itemNames);
			}
		} else {
			this.initWheels();
		}

		let slotBundle = ResourcesManager.getInstance().getSlotBundle();
		if (slotBundle) {
			HttpManager.uploadEvent(slotBundle.name + "_enter");
		}
	}

	private pauseSlot(){
		AudioManager.getInstance().pauseMusic(this.m_audioSource);
		const camera = find("Canvas").getComponentInChildren(Camera);
		TweenSystem.instance.ActionManager.pauseTarget(camera.node);
		this.setAllChildrenStatus(this.node, true);
	}

	private setAllChildrenStatus(node: Node, isPause: boolean){
		let ani = node.getComponent(Animation);
		if(isPause){
			TweenSystem.instance.ActionManager.pauseTarget(node);
			ani && ani.pause();
		} else {
			TweenSystem.instance.ActionManager.resumeTarget(node);
			ani && ani.resume();
		}
		const children = node.children;
		for(let i=0, count=children.length; i<count; i++){
			const child = children[i];
			this.setAllChildrenStatus(child, isPause);
		}
	}

	private resumeSlot(){
		AudioManager.getInstance().resumeMusic(this.m_audioSource);
		const camera = find("Canvas").getComponentInChildren(Camera);
		TweenSystem.instance.ActionManager.resumeTarget(camera.node);
		this.setAllChildrenStatus(this.node, false);
	}

	private initJackpot(isFirst: boolean = true){
		const jackpotDataList = SlotCommon.SlotConfig.JACKPOT_DATA;
		if(!jackpotDataList){
			return;
		}
		for (let i = 0, count = jackpotDataList.length; i < count; i++) {
			const data = jackpotDataList[i];
			const id = data.id - 1;
			const jackpotNode = this.m_jackpotNodes[id];
			if(!jackpotNode){
				continue;
			}
			let lblJackpot = jackpotNode.getComponentInChildren(Label);
			if(!lblJackpot){
				lblJackpot = jackpotNode.getComponent(Label);
			}
			if (lblJackpot) {
				this.startJackpot(data, lblJackpot);
			}
			if(isFirst){
				const fireAni = jackpotNode.getComponentInChildren(Animation);
				if (fireAni) {
					this.m_jackpotFireAni["ani_"+id] = fireAni;
					fireAni.on(Animation.EventType.STOP, ()=>{
						fireAni.node.active = false;
					});
					fireAni.node.active = true;
					fireAni.play();
				}
			}
		}
	}

	protected showJackpotFire(index: number){
		const ani = this.m_jackpotFireAni["ani_" +index];
		ani.node.active = true;
		ani && ani.play();
	}

	private startJackpot(jackpotInfo: SlotCommon.JACKPOT_INFO, label: Label) {
		Tween.stopAllByTarget(label.node);
		let num = jackpotInfo.start;
		label.string = CustomTools.bigNumber2Str(num);
		const offset = CustomTools.toDecimal((jackpotInfo.max - jackpotInfo.min) / (jackpotInfo.time / 1000), 2);
		tween(label.node).repeatForever(tween().call(()=>{
			let baseNum = num;
			num += offset;
			if (num > jackpotInfo.max) {
				num = jackpotInfo.min + offset;
				baseNum = jackpotInfo.min;
			}
			CustomTools.updateLabelNum(label, baseNum, num, 1);
		}).delay(1)).start();
	}

	protected initWheels(){

	}

	protected onStopWheel(){
		this.m_wheelStopCount++;
		if (this.m_wheelCount == this.m_wheelStopCount) {
			this.m_wheelStopCount = 0;
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT, this.m_spinResult);
			//Add By Zack@20230718 For DelayRefresh
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, 3);
		}
	}

	start() {
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SLOT_VIEW);
		NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, 0);
		AudioManager.getInstance().playMusic(this.m_bgmClip, true);
	}

	protected startRunSlot() {
		if (this.m_spinAni) {
			this.m_spinAni.node.active = true;
			this.m_spinAni.play();
		}
		this.m_winAniNode.length > 0 && (this.m_winAniNode[this.m_winEffectIndex].active = false);
		SlotCommon.SlotConfig.SLOT_IS_RUNNING = true;
		ConsoleLog.getInstance().info(this, `startRunSlot ${this.m_isFree} ${SlotCommon.HallConfig.USER_INFO_DATA.coins}`);
		if(!this.m_isFree){
			SlotCommon.HallConfig.USER_INFO_DATA.coins -= SlotCommon.SlotConfig.BET_DATA.bet;
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, 0);
		}
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_WIN_NUM, 0);
		this.m_spinResult = msg;
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA){
		CustomTools.updateLabelNum(this.m_lblWin, 0, msg.win_coin);

		if (msg.multiple > 0.0) {
			AudioManager.getInstance().playSound(this.m_winClip);
			const winAniCount = this.m_winAniNode.length;
			if (winAniCount > 0) {
				this.m_winEffectIndex = Math.floor(Math.random() * winAniCount);
				this.m_winAniNode[this.m_winEffectIndex].active = true;
			}
		}
		AudioManager.getInstance().closeSound(this.m_audioSource);
		this.m_audioSource.clip = null;
	}

	protected showBigWin(index: number, winNum: number, autoTime: number){
		ConsoleLog.getInstance().info(this, `SlotMachineShowBigWin ${index} ${winNum} ${autoTime}`);
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.UPDATE_USER_INFO, index>=0?10:3);
		if(index<0){
			ConsoleLog.getInstance().info(this, `callAutoSpin1`);
			this.autoSpin(autoTime);
		} else {
			AudioManager.getInstance().pauseMusic();
			AudioManager.getInstance().playSound(this.m_screenShakeClip);
			const canvas = find("Canvas");
			const camera = canvas.getComponentInChildren(Camera);
			const touch = canvas.getChildByName("touch");
			touch && (touch.active = true);

			const orthoHeight = camera.orthoHeight;
			const canvasSize = canvas.getComponent(UITransform).contentSize;
			const wheelsNode = this.m_wheelContents[0].node.parent;
			const wheelsNodeSize = wheelsNode.getComponent(UITransform).contentSize;
			const wheelsNodeScale = wheelsNode.scale.x;
			
			let orthoHeightOffset = 320;
			if(canvasSize.width/canvasSize.height<1920/1080){
				orthoHeightOffset = wheelsNodeSize.width * wheelsNodeScale/canvasSize.width*540*1.3;
			}
			const wheelsY = this.m_wheelContents[0].node.worldPosition.y- view.getDesignResolutionSize().height*0.5;
			tween(camera.node).repeat(12, tween().by(0.02, { position: v3(10, 10) }).by(0.04, { position: v3(-20, -20) }).by(0.02, { position: v3(10, 10) })).call(()=>{
				tween(camera.node).by(1.2, { position: v3(0, wheelsY) }).delay(2).by(1.2, {position: v3(0, -wheelsY)}).start();
				tween(camera).to(1.2, { orthoHeight: orthoHeightOffset }).call(()=>{
					UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, ALEERT_VIEW_NAME.BIG_WIN_VIEW, this.m_bigWinView, true, { num: winNum, index: index, isOpenLottery:this.m_spinResult.isOpenLottery, price:this.m_spinResult.lotteryPrice }, () => {
						AudioManager.getInstance().playMusic(this.m_bgmClip, true);
						ConsoleLog.getInstance().info(this, `callAutoSpin2`);
						this.autoSpin(autoTime);
						touch && (touch.active = false);
					});
				}).delay(2).to(1.2, { orthoHeight: orthoHeight}).start();
			}).start()
			
		}
	}

	protected autoSpin(autoTime: number){
		ConsoleLog.getInstance().info(this, `SlotMachineAutoSpin ${SlotCommon.SlotConfig.IS_AUTO_SPIN} ${autoTime}`);
		SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
		if (SlotCommon.SlotConfig.IS_AUTO_SPIN) {
			if (SlotCommon.HallConfig.USER_INFO_DATA.coins < SlotCommon.SlotConfig.BET_DATA.bet) {
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.CLOSE_AUTO_SPIN);
				// Add By Zack@20230724
				if (SlotCommon.HallConfig.VIP_INFO_DATA.vipLevel > 1) {
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SHOP_VIEW);
				} else {
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_FIRST_RECHARGE);
				}
				return;
			}
			tween(this.node).delay(autoTime + 0.5).call(()=>{
				ConsoleLog.getInstance().info(this, `SlotMachineAutoSpin send show_spin_result_complete`);
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE);
			}).start();
		}
	}

	private onRecvTaskRecviveResult(info: any) {
		// { "value": { "result": 1, "awardCoins": 10000, "taskId": 1, "awardPoints": 10 }, "command": 1000019 }
		if (info['result'] != 1) {
			//领取奖励失败
			return;
		}
		const rewardInfo: SlotCommon.REWARD_TYPE = {
			id: info['taskId'],
			coinNum: info['awardCoins'],
			ptsNum: info['awardPoints']
		}
		UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.TASK_REWARD_VIEW, true, rewardInfo);
	}

	onDestroy() {
		clearInterval(this.m_heartInterval);
		WSManager.getInstance().closeSlotSocket();
		AudioManager.getInstance().stopMusic();
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_JACKPOT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_TASK_RECEIVE_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_SUB_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_ALERT_VIEW, this);
		SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
		SlotCommon.SlotConfig.JACKPOT_DATA = null;
		let slotBundle = ResourcesManager.getInstance().getSlotBundle();
		if (slotBundle) {
			HttpManager.uploadEvent(slotBundle.name + "_close");
		}
		ResourcesManager.getInstance().releaseCurrentBundle();
		NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW);
	}
}
