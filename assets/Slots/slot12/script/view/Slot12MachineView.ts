
import { _decorator, Node, Animation, AnimationState, Input, EventKeyboard, KeyCode, input, Label, Prefab, Vec3, tween, log, randomRange, randomRangeInt, AudioClip} from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import ResourcesManager from '../../../../Main/script/Controller/ResourcesManager';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { UIManager, VIEW_TYPE } from '../../../../Main/script/Controller/UIManager';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { energyController } from '../Model/energyController';
import { EnergyCollectInfo } from '../Model/energy_collect_info';
import { mutli_score } from '../Model/mutli_score';
import { Slot12Wheel,EdgeEffectType } from '../Model/Slot12Wheel';
import { Slot12WheelItem } from '../Model/Slot12WheelItem';
const { ccclass, property, type, disallowMultiple } = _decorator;

/**
 * Predefined variables
 * Name = Slot12MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot12MachineView.ts
 * FileBasenameNoExtension = Slot12MachineView
 * URL = db://assets/Slots/slot12/script/view/Slot12MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

export enum Slot12EventType {
	ResSelectMode = "ResSelectMode"
}

@ccclass('Slot12MachineView')
@disallowMultiple(true)
export class Slot12MachineView extends SlotMachineView {
	@property({
		type : Node,
		displayName: "2X jackpot effect",
		group: "jackpotEffect",
	})
	protected jackpotHintEffectNode_2 : Node;
	@property({
		type : Node,
		displayName: "5X jackpot effect",
		group: "jackpotEffect"
	})
	protected jackpotHintEffectNode_5 : Node;
	@property({
		type : Node,
		displayName: "10X jackpot effect",
		group: "jackpotEffect"
	})
	protected jackpotHintEffectNode_10 : Node;
	@property({
		type : Node,
		displayName: "100X jackpot effect",
		group: "jackpotEffect"
	})
	protected jackpotHintEffectNode_100 : Node;
	@property({
		type : Node,
		displayName: "节点",
		group: {name:"特殊玩法免费spinUI",id: "freespinui"}
	})
	protected node_superModeFreeSpinUI : Node;
	@property({
		type : Label,
		displayName: "数量",
		group: {name:"特殊玩法免费spinUI",id: "freespinui"}
	})
	protected label_superModeFreeSpinCount : Label;

	@property({
		type : energyController,
		displayName : "能量控制"
	})
	protected energyController : energyController;
	
	@property({
		type : mutli_score,
		displayName : "分数加倍的效果"
	})
	protected mutliScore : mutli_score;

	@property({
		type : AudioClip,
		group : {name:"背景音乐",id:"audio_bgms"},
		displayName : "特殊模式开始"
	})
	protected audioclip_special_begin : AudioClip;
	@property({
		type : AudioClip,
		group : {name:"背景音乐",id:"audio_bgms"},
		displayName : "特殊模式循环"
	})
	protected audioclip_special_loop : AudioClip;

	@property({
		type : AudioClip,
		group : {name : "音效", id:"auido_effects"},
		displayName : "免费spin出现"
	})
	protected audioclip_freespin_show : AudioClip;
	@property({
		type : AudioClip,
		group : {name : "音效", id:"auido_effects"},
		displayName : "免费spin消失"
	})
	protected audioclip_freespin_hide : AudioClip;

	@property({
		type : [AudioClip],
		group : {name : "音效", id:"auido_effects"},
		displayName : "spin滚动"
	})
	protected audioclip_spinroll : AudioClip[] = [];
	@property({
		type : AudioClip,
		group : {name : "音效", id:"auido_effects"},
		displayName : "spin停止"
	})
	protected audioclip_spinend: AudioClip;
	@property({
		type : [AudioClip],
		group : {name : "音效", id:"auido_effects"},
		displayName : "摇中bonus"
	})
	protected audioclip_bonus: AudioClip[] = [];
	@property({
		type : [AudioClip],
		group : {name : "音效", id:"auido_effects"},
		displayName : "摇中diamond"
	})
	protected audioclip_diamond: AudioClip[] = [];
	@property({
		type : AudioClip,
		group : {name : "音效", id:"auido_effects"},
		displayName : "diamond wish"
	})
	protected audioclip_diamondwish: AudioClip;
	@property({
		type : AudioClip,
		group : {name : "音效", id:"auido_effects"},
		displayName : "中3个bonus的音效"
	})
	protected audioclip_3bonux: AudioClip;


	//内部变量
	private _curEnergy : number = 0;//当前能量值
	private _modeFreeSpinCount : number = 0; //超级模式免费spin数量
	//内部变量----

	onLoad(){
		super.onLoad();

		//jackpot更新是的回调（用于播放动效)
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_JACKPOT, this.onJackpotUpdate.bind(this), this);

		//默认隐藏的node
		if(this.node_superModeFreeSpinUI) {
			this.node_superModeFreeSpinUI.active=false;
		}

		//预加载界面资源
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/Slot12_SelectMode");
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/Slot12_start_basic");
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/Slot12_start_super");
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/Slot12_freespin");
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/Slot12_result");
		//能量收集的prefab
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/energy_collect");
	}

	start(){
		super.start();

		if(!this.m_bgmClip) {
			AudioManager.getInstance().stopMusic();
		}
		
		//test
		input.on(Input.EventType.KEY_UP,(event : EventKeyboard)=>{
			if(event.keyCode === KeyCode.F1) {
				this.onReqOpenSeleceMode(7);
			} else if(event.keyCode === KeyCode.F2) {
				this.onAddFreeSpinCount(2);
			} else if(event.keyCode === KeyCode.F3) {
				this.mutliScore.play(3333,2);
			}
		},this)

		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: Slot12Wheel = this.m_wheelContents[i].getComponent(Slot12Wheel);
			wheel.node.on(Slot12Wheel.Event_wheel_stop,this._onWheelStoped,this);
		}
	}

	//jackpot 更新回调
	private onJackpotUpdate() {
		for (const data of SlotCommon.SlotConfig.JACKPOT_DATA) {
			let id = data.id;
			this.playJackpotHintEffect(id.toString());
		}
	}

	//播放jackpot更新特效
	public playJackpotHintEffect(type : string) {
		if(type === "2") {
			this._playJackpotHintEffect(this.jackpotHintEffectNode_2);
		} else if(type === "5") {
			this._playJackpotHintEffect(this.jackpotHintEffectNode_5);
		} else if(type === "10") {
			this._playJackpotHintEffect(this.jackpotHintEffectNode_10);
		} else if(type === "100") {
			this._playJackpotHintEffect(this.jackpotHintEffectNode_100);
		}
	}

		private _playJackpotHintEffect = (node : Node) => {
			if(!node) {
				return;
			}
			node.active = true;
			let anim = node.getComponent(Animation);
			anim.play();
			anim.on(Animation.EventType.FINISHED,()=>{
				node.active = false;
			});
		}

	//是否是特殊模式中
	private isInSpecialMode() {
		return this._modeFreeSpinCount > 0;
	}

	//点击spin开始滚动
	protected startRunSlot(){ //override
		super.startRunSlot();
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot12Wheel);
			wheel = this.m_wheelContents[i];
			wheel && wheel.startRun();
		}

		//显示上提前-1 但是扣是在停止后
		if(this.isInSpecialMode() && this._modeFreeSpinCount > 0) {
			this.setSpecialModeSpinCountView(this._modeFreeSpinCount - 1);
		}

		AudioManager.getInstance().playSound(this.audioclip_spinroll[randomRangeInt(0,this.audioclip_spinroll.length - 1)]);

		this._bonusItemIndex = -1;
		this._daimondItemIndex = -1;
	}

	private _bonusItemIndex = -1; //bonus停止时播放音效是按序列播放的，这里记录是第几个
	private _daimondItemIndex = -1; //钻石停止时播放音效是按序列播放的，这里记录是第几个

	//滚动结果停止的回调
	private _onWheelStoped(wheel : Slot12Wheel){
		if(wheel.hitBonus) {
			this._bonusItemIndex ++;
			AudioManager.getInstance().playSound(this.audioclip_bonus[this._bonusItemIndex]);
		} else if(wheel.hitDiamond) {
			this._daimondItemIndex ++;
			AudioManager.getInstance().playSound(this.audioclip_diamond[this._daimondItemIndex]);
		} else {
			AudioManager.getInstance().playSound(this.audioclip_spinend);
		}
		
	}

	//server返回结果的回调 这里设置结算显示结果
	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) { //override
		this._bonusItemIndex = -1;
		this._daimondItemIndex = -1;

		super.onRecvSpinResult(msg);
		const wheels = msg.wheels;

		//缩放有锁定的滚轮，不是锁定的滚轮是wish滚轮
		let haveLockWheel = false;
		if(msg.lockWheels) {
			for (const islock of msg.lockWheels) {
				if(islock) {
					haveLockWheel = true;
					break;
				}
			}
		}

		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot12Wheel = this.m_wheelContents[i].getComponent(Slot12Wheel);

			if(wheel.isLockingWheel()) { //滚轮位于锁定状态 解锁会在全部滚轮停止后解锁
				continue;
			}

			wheel.setResultItems(wheels[i]);

			//必须在setResultItems后面，setResultItems会清空能量节点
			if(msg.energyWheels && msg.energyWheels[i] > 0) { //有能量值
				wheel.getCurResultItem().addEnerey(msg.energyWheels[i]);
			}

			if(msg.multiple > 1 && this.isInSpecialMode()) {
				//特殊模式下滚轮背景，和上面钻石效果切换
				wheel.changeBgSprite(msg.multiple);
				this.energyController.showSuperMode(msg.multiple);
			} else {
				this.energyController.hideSuperMode();
				wheel.changeBgSprite(1);
			}

			if(msg.lockWheels && msg.lockWheels[i] && wheel.isLockingWheel() === false) { //结果是返回是锁定的，请求锁定
				wheel.reqLockWheel();
			} else {
				//todo 有锁定的，不是锁定的就是wish状态
			}
		}
	}

	//序列播放收集能量的动效(如果没有直接调用回调)
	private _playCollectEnergyAnim(msg: SlotCommon.SPIN_RESULT_DATA, callBack? : ()=>void) {
		let alreadyRun = false;
		let onceCallback = ()=>{
			if(!alreadyRun) {
				alreadyRun = true;
				if(callBack){
					callBack();
				}
			}
		}

		let haveEnereyItem = false;
		for (const wheel of this.m_wheelContents) {
			const wheel12 = wheel as Slot12Wheel;
			const wheelItem = wheel12.getCurResultItem() as Slot12WheelItem;
			let i = 1;
			if(wheelItem && wheelItem.haveEnerey()) {
				this.energyController.collectEnergy(wheelItem.getEnereyNodeAndOwnIt(),()=>{
					//onceCallback(); 不等动画结束返回
				})
			}
			i++;
		}
		if(!haveEnereyItem) {
			if(callBack) {
				callBack();
			}
		} else { //不等动画结束返回
			if(callBack) {
				callBack();
			}
		}
	}
	//序列播放特殊模式下摇中免费次数的动效和界面(如果没有直接调用回调)
	private _playFreeSpinAnim(msg: SlotCommon.SPIN_RESULT_DATA, callback? : ()=>void){
		if(this.isInSpecialMode()) {
			let bonusCount = 0;
			for (const index in this.m_wheelContents) {
				const wheel = this.m_wheelContents[index];
				const wheel12 = wheel as Slot12Wheel;
				const wheelItem = wheel12.getCurResultItem() as Slot12WheelItem;
				if(wheel12.getNameByItemIndex(msg.wheels[index]) === "Bonus") {
					bonusCount ++;
				}
			}

			if(bonusCount === 2) {//+2
				this.onAddFreeSpinCount(2,()=>{
					if(callback){
						callback();
					}
				});
			} else if(bonusCount === 3) {//+5
				this.onAddFreeSpinCount(5,()=>{
					if(callback){
						callback();
					}
				})
			} else {
				if(callback) {
					callback();
				}
			}
		} else {
			if(callback) {
				callback();
			}
		}
	}

	//序列播放特殊模式下多倍的效果
	private _playMutliScoreAnim(msg: SlotCommon.SPIN_RESULT_DATA, callback? : ()=>void){
		
		if(msg.multiple > 1 && this.isInSpecialMode()) {
			this.mutliScore.play(msg.win_coin,msg.multiple, callback); //todo win_coin是基础分？
		} else {
			if(callback) {
				callback();
			}
		}
	}

	//播放bouns相关动效，lock 等待的动画，或者中的动画(打开关闭wish动效的逻辑也在这里)  type 3是bonus中间，2是wish ,其他是0
	private _checkAndPlayBonusAnims(msg: SlotCommon.SPIN_RESULT_DATA, callback? : (type? : number)=>void) : boolean{
		//todo bonus动画播放
		let bonusCount = 0;
		for (let index = 0,count = msg.wheels.length; index < count; index ++) {
			let slot12Wheel = this.m_wheelContents[index] as Slot12Wheel;
			if(slot12Wheel) {
				let itemName = slot12Wheel.getNameByItemIndex(msg.wheels[index]);
				if(itemName === "Bonus") {
					bonusCount ++;
				}
			}
		}

		if(bonusCount === 3) {
			for (let wheel of this.m_wheelContents) {
				let wheel12 = wheel as Slot12Wheel;

				wheel12.playEdgeEffect(EdgeEffectType.noraml);
				
				AudioManager.getInstance().playSound(this.audioclip_3bonux);//播放3个bonus的音效，后续要打开模式选择界面，

				wheel12.getCurResultItem().boundsEffect(false,()=>{
					if(callback) {
						callback(3);
					}
				});
			}

			return true;
		} if(bonusCount ==  2) { //wish
			for (let wheel of this.m_wheelContents) {
				let wheel12 = wheel as Slot12Wheel;
				
				if(wheel12.isLockingWheel()) {
					wheel12.getCurResultItem().boundsEffect(true); //后续循环播放，然后再后面重置或者播放中了效果时覆盖
				} else {
					wheel12.showWishEffect();
				}

				if(callback) {
					callback(2)
				}
			}
			//todo 这里可以用假的，一次消息获取wish的结果 或者 自动请求一次spin
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
			WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
			return true;
		}
		else {
			for (let wheel of this.m_wheelContents) {
				let wheel12 = wheel as Slot12Wheel;
				
				wheel12.playEdgeEffect(EdgeEffectType.noraml);
			}
			if(callback) {
				callback(0);
			}
			return false;
		}
	}

	//全部停止后，在回调里调用的
	//1.处理能量增加
	//2.特殊模式bonus增加免费次数
	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) { //override
		if(!msg){
			return;
		}

		//super.showResult(msg); 和基类的行为有冲突，覆盖不调用

		//如果返回结果滚轮不是锁定的，解锁锁定的滚轮
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot12Wheel = this.m_wheelContents[i].getComponent(Slot12Wheel);
			if((!msg.lockWheels || msg.lockWheels[i] === false) && wheel.isLockingWheel()) {
				wheel.unlockWheel();
			}

			if(wheel.isLockingWheel()) { //锁定滚轮播放一次上下扫光效果
				wheel.playLightUpDown();
			}

			//todo 中奖的图标播放，这里不对!
			// if(this.isInSpecialMode()) { //特殊模式item要闪烁
			// 	wheel.playBlinkAnim();
			// }
		}
		
		if(this._checkAndPlayBonusAnims(msg,(type : number)=>{
			if(type === 3) {
				this.onReqOpenSeleceMode(7);//todo 固定7或者服务器下发

				CustomTools.updateLabelNum(this.m_lblWin, 0, msg.win_coin); //最后在更新赢的分数
	
				SlotCommon.SlotConfig.SLOT_IS_RUNNING = false; //直接设false，后面已经是模式选择界面了
			}	
		})) {
			return; //后面无需进行，后面要弹出模式选择界面
		}

		//能量收集 -> 免费spin -> 多倍积分动画  //没有的阶段会过掉
		this._playCollectEnergyAnim(msg,()=>{ //能量收集
			this._playFreeSpinAnim(msg,()=>{ //免费spin
				this._playMutliScoreAnim(msg,()=>{ //多倍积分动画
					//这里是结算动效和UI展示完成后执行

					CustomTools.updateLabelNum(this.m_lblWin, 0, msg.win_coin); //最后在更新赢的分数

					//特殊模式spin返回扣除免费次数
					if(this._modeFreeSpinCount > 0){ //todo ？  && msg.enter_special enter_special是状态？
						this._modeFreeSpinCount--;

						this.setSpecialModeSpinCountView(this._modeFreeSpinCount);

						if(this._modeFreeSpinCount === 0) { //免费次数没有了，关闭特殊模式
							this.hideSpecialModeSpinUI();
							this.energyController.hideSuperMode();
							for (const wheel of this.m_wheelContents) {
								const wheel12: Slot12Wheel = wheel.getComponent(Slot12Wheel);
								wheel12.changeBgSprite(1);
								wheel12.stopBlinkAnim();
							}

							//todo 分数要客户端累加？
							this.openSpecialModeResult(msg.total_coin,()=>{
								SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;

								AudioManager.getInstance().stopMusic();
								AudioManager.getInstance().playMusic(this.m_bgmClip, true);
							});
							return;
						}
					}

					if (SlotCommon.SlotConfig.IS_AUTO_SPIN) { //care 如果不需要停止自动，这里需要执行（摇中特殊时，需要停止自动）
						let autoTime = (msg.win_coin > 0) ? 3 : 1;
						this.scheduleOnce(() => {
							NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE); 
						}, SlotCommon.SlotConfig.AUTO_SPIN_INTERVAL + autoTime);
					}
					SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
				})
			})
		});
	}

	//服务端请求和返回

	//需要打开模式选择界面
	onReqOpenSeleceMode(freeSpinCount : number) {
		this._modeFreeSpinCount = freeSpinCount; //先加数据层的 表现层后续刷新
		this.openModeSelect(this._modeFreeSpinCount);
	}

	//请求进什么模式，super时如果能量值不是满的，会返回是否是否能进去super模式，和进去basic时返还的能量值
	reqSelectMode(basicMode : boolean){
		//test
		tween(this.node)
			.delay(0.3)
			.call(()=>{
				if(basicMode) {
					this.onResSelectMode(2);
				} else {
					this.onResSelectMode(1);
				}
			})
			.start();
	}

	protected onResSelectMode(modeType : number , returnEnery? : number){ //1 super 2 basic
		if(modeType === 1) {
			this._curEnergy = 0; //进入超级模式能量清空
		} else if(modeType === 2) {
			if(returnEnery !== undefined) { //如果返还能量有值说明是是没有摇中super
				this._curEnergy = returnEnery;
			} else { //没有值
				//do nothing
			}
		}

		//事件通知
		this.node.emit(Slot12EventType.ResSelectMode,modeType,returnEnery);
	}

	//在特殊模式下增加free spin次数
	onAddFreeSpinCount(count : number, callback? : ()=>void){
		this._modeFreeSpinCount += count; //先加数据层的 表现层后续刷新
		this.openFreeSpinView(count, callback);
	}

	//服务端请求和返回---


	//上方钻石位置的能量刷新（不是在返回时刷新的，要在特效播放后的时间点刷新）
	private _refreshEnergyControllerData(curEnergy : number) {
		this.energyController.setEnergy(this._curEnergy);
	}


	//下方特殊玩法免费spin UI
	showSpecialModeSpinUI(freeSpineCount? : number){
		if(this.node_superModeFreeSpinUI) {
			AudioManager.getInstance().playSound(this.audioclip_freespin_show);
			let freeSpinCount = freeSpineCount ? freeSpineCount : this._modeFreeSpinCount;
			this.node_superModeFreeSpinUI.active = true;
			this.label_superModeFreeSpinCount.string = freeSpinCount.toString();
			let anim = this.node_superModeFreeSpinUI.getComponent(Animation);
			anim?.play("show_free_spin_info");
		}
	}

	hideSpecialModeSpinUI(){
		if(this.node_superModeFreeSpinUI) {
			let anim = this.node_superModeFreeSpinUI.getComponent(Animation);
			if(anim) {
				let state = anim.getState("hide_free_spin_info");
				if(state && !state.isPlaying) {
					anim.play("hide_free_spin_info");
					AudioManager.getInstance().playSound(this.audioclip_freespin_hide);
					anim.once(Animation.EventType.FINISHED,(type : Animation.EventType, state : AnimationState)=>{
						this.node_superModeFreeSpinUI.active = false;
					});
				}
			}
		}
	}

	////显示
	setSpecialModeSpinCountView(count : number){
		if(this.label_superModeFreeSpinCount) {
			this.label_superModeFreeSpinCount.string = count.toString();
		}
	}
	//下方特殊玩法免费spin UI ------------------


	//打开模式选择界面
	public openModeSelect(freeSpinCount : number , callback? : (args?: any)=>void){
		AudioManager.getInstance().playSequenceMusic(this.audioclip_special_begin,this.audioclip_special_loop,true); //播放特殊模式背景音效

		ResourcesManager.getInstance().getSlotBundle().load("res/prefab/views/Slot12_SelectMode",(_:Error,prefab : Prefab) => {
			UIManager.getInstance().addViewByPrefab(
				VIEW_TYPE.ALERT_VIEW,
				"Slot12_SelectMode",
				prefab,
				true,
				{
					type : this.energyController.energy <= 0 ? 1 : 2, ///1 basic and super 2 only basic
					freeSpin : freeSpinCount,
					energy : this.energyController.energy,
					diamondNode : this.energyController.diamondNode,
					machineView : this,
				},
				(args : any)=>{
					if(callback) {
						callback(args);
					}

					//这里刷新能量显示
					this._refreshEnergyControllerData(this._curEnergy);

					//打开机台下面的免费spin界面
					this.openSpecialModeStartView(args.type,freeSpinCount);
					//展开当前的机台显示的item 多倍效果
					for (const wheel of this.m_wheelContents) {
						const wheel12 = wheel as Slot12Wheel;
						wheel12.getCurResultItem().showExpandEffect();
					}
				}
			);
		});
	}
	//打开free spin界面
	public openFreeSpinView(freeSpinCount : number,callback? : ()=>void){
		ResourcesManager.getInstance().getSlotBundle().load("res/prefab/views/Slot12_freespin",(_:Error,prefab : Prefab) => {
			UIManager.getInstance().addViewByPrefab(
				VIEW_TYPE.ALERT_VIEW,
				"Slot12_freespin",
				prefab,
				true,
				{
					freeSpin : freeSpinCount,
				},
				(args : any)=>{
					this.collectFreeSpin(args.node,args.freespinCount,callback);
				}
			);
		});
	}

	collectFreeSpin(node : Node, freespinCount : number, callback? : ()=>void) {
		if(this.node_superModeFreeSpinUI && this.node_superModeFreeSpinUI.active) {
			node.setParent(this.label_superModeFreeSpinCount.node.parent,true);
			node.addComponent(AutoStopTweenOfNode);
			tween(node)
				.to(0.15,{scale:new Vec3(1.3,1.3,1)})
				.parallel(
					tween(node)
						.to(0.8,{position:this.label_superModeFreeSpinCount.node.position})
					,
					tween(node)
						.to(0.8,{scale:new Vec3(0.35,0.35,1)})
				)
				.call(()=>{
					//this._modeFreeSpinCount += freespinCount 已经加过了
					this.setSpecialModeSpinCountView(this._modeFreeSpinCount);
					node.destroy();
					if(callback) {
						callback();
					}
				})
				.start();
		}
	}

	//打开特殊模式开始界面
	public openSpecialModeStartView(type : number ,freeSpinCount : number){
		let viewName = "";

		if(type === 1) {
			viewName = "Slot12_start_basic";
		} else if(type === 2) {
			viewName = "Slot12_start_super";
		}
		
		ResourcesManager.getInstance().getSlotBundle().load("res/prefab/views/" + viewName,(_:Error,prefab : Prefab) => {
			UIManager.getInstance().addViewByPrefab(
				VIEW_TYPE.ALERT_VIEW,
				viewName,
				prefab,
				true,
				{
					freeSpinCount : freeSpinCount,
				},
				(args : any)=>{
					this.showSpecialModeSpinUI(freeSpinCount);
				}
			);
		});
	}

	//打开特殊模式结算界面
	public openSpecialModeResult(score : number, callback? : ()=>void) {
		ResourcesManager.getInstance().getSlotBundle().load("res/prefab/views/Slot12_result",(_:Error,prefab : Prefab) => {
			UIManager.getInstance().addViewByPrefab(
				VIEW_TYPE.ALERT_VIEW,
				"Slot12_result",
				prefab,
				true,
				{
					score : score,
				},
				(args : any)=>{
					if(callback) {
						//todo 打开bigwin
						callback();
					}
				}
			);
		});
	}

	////显示----

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_JACKPOT, this);
	}
}
