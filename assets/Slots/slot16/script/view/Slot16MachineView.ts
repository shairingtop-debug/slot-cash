
import { _decorator, 
	Node,
	input,Input,EventKeyboard,KeyCode,
	find,log,
	Canvas,
	tween,
	Vec3,math,
	View,
	AnimationClip,Animation, 
	Prefab, instantiate, 
	AudioClip, AudioSource, Vec2
} from 'cc';
const { ccclass, property } = _decorator;
import { PREVIEW } from 'cc/env';

import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import ResourcesManager from '../../../../Main/script/Controller/ResourcesManager';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { UIManager, VIEW_TYPE } from '../../../../Main/script/Controller/UIManager';
import { SpinButton } from '../../../../Main/script/Model/SpinButton';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { SpecialGameController,EventType as SpecialEventType } from '../logic/special_game_controller';
import { Slot16Wheel } from '../Model/Slot16Wheel';
import { Slot16WheelItem } from '../Model/Slot16WheelItem';
import { JackpotType } from '../utils/typeDefine';
import { MachineTopInfo } from '../viewcomps/machineTopInfo';


const CoinCountWhenEnterSpecial = 5; //进特殊模式需要的硬币数量

@ccclass('Slot16MachineView')
export class Slot16MachineView extends SlotMachineView {

	@property({
		type : SpecialGameController,
		displayName : "特殊模式控制"
	})
	protected speicalGameController : SpecialGameController;

	@property({
		type : MachineTopInfo,
		displayName : "上方jackpot"
	})
	protected machineTopInfo : MachineTopInfo;

	@property({
		type : Prefab,
		displayName : "收集的硬币预制"
	})
	private prefab_coinForCollect : Prefab;
	@property({
		type : Node,
		displayName : "硬币移动到的节点"
	})
	private node_coinMoveto : Node;

	@property({
		type : AudioClip,
		group : {name : "收集硬币",id:"s_audios"},
		displayName : "音效"
	})
	private audioclip_collectcoin : AudioClip;
	@property({
		type : AudioSource,
		group : {name : "收集硬币",id:"s_audios"},
		displayName : "播放组件",
		tooltip:"收集硬币同时播放时保证只播放一次"
	})
	private audiosource_collectcoin : AudioSource;

	@property({
		type : [AudioClip],
		group : {name : "奖励出现",id:"s_audios"},
		displayName : "音效"
	})
	private audioclip_bonus : AudioClip[] = [];

	@property({
		type : [AudioClip],
		group : {name : "win",id:"s_audios"},
		displayName : "音效"
	})
	private audioclip_win : AudioClip[] = [];
	@property({
		type : AudioClip,
		group : {name : "进特殊模式",id:"s_audios"},
		displayName : "音效"
	})
	private audioclip_showlookup : AudioClip;
	@property({
		type : AudioClip,
		group : {name : "背景音乐",id:"s_audios"},
		displayName : "音乐"
	})
	private audioclip_bgm : AudioClip;
	@property({
		type : AudioSource,
		group : {name : "背景音乐",id:"s_audios"},
		displayName : "音乐"
	})
	private audiosource_bgm : AudioSource;

	@property({
		type : AudioClip,
		visible : false,
		override : true,
	})
	protected m_bgmClip: AudioClip = null;

	@property({
		type : SpinButton,
		displayName : "spin button组件",
		tooltip : "关闭自动spin使用"
	})
	private spinBtn : SpinButton;

	@property({
		type : Node,
		displayName : "拦截点击"
	})
	private node_blocktouch : Node;

	private _cameraOriginPos : Vec3;

	onLoad(){
		super.onLoad();

		let canvasNode = find("Canvas");
		let camera =  canvasNode.getComponent(Canvas).cameraComponent;
		this._cameraOriginPos = camera.node.position;

		View.instance.on("design-resolution-changed",this._onViewDesignResolutionChanged,this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_JACKPOT, this.updateJackpot.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_HALL_SERVER_SUCCESS, this._onReconnectSocket.bind(this), this);

		//预加载界面资源
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/special_start");
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/special_end");
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/special_jackpot_result");
		ResourcesManager.getInstance().getSlotBundle().preload("res/prefab/views/speical_lookup");

		this.speicalGameController.on(SpecialEventType.Exit_SpecialMode,this._onExitSpeicalMode,this);

		this.prefab_coinForCollect.optimizationPolicy = Prefab.OptimizationPolicy.MULTI_INSTANCE;
	}

	onEnable() {
		super.onEnable?.call(this);
	}
	
	onDisable() {
		super.onDisable?.call(this);
	}

	private _onReconnectSocket() {
        //断线重连
		if(this.speicalGameController.inSpecial) {
			let canvasNode = find("Canvas");
			let camera =  canvasNode.getComponent(Canvas).cameraComponent;
			camera.node.position = this._cameraOriginPos;
			UIManager.getInstance().closeAlertView();
			UIManager.getInstance().closeSubView(); //直接退出到大厅
		}
    }

	start(){
		super.start?.();

		AudioManager.getInstance().stopMusic();
		AudioManager.getInstance().playMusic(this.audioclip_bgm,true,this.audiosource_bgm);
		
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: Slot16Wheel = this.m_wheelContents[i].getComponent(Slot16Wheel);
			wheel.node.on(Slot16Wheel.Event_wheel_stop,this._onWheelStoped,this);
		}

		//播放金币袋的循环动画
		this.machineTopInfo.startPlayGoldbagLoop();

		if(this.node_blocktouch){
			this.node_blocktouch.active = true;
		}
		
		this.quickLook();
	}

	private _curBonusCount = 0;//当前spin bonus的个数

	protected startRunSlot(){
		this._curBonusCount = 0;

		super.startRunSlot();
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot16Wheel);
			wheel = this.m_wheelContents[i];
			wheel && wheel.startRun();
		}
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		super.onRecvSpinResult(msg);
		const wheels = msg.wheels;

		let playWish = true;
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot16Wheel = this.m_wheelContents[i].getComponent(Slot16Wheel);
			wheel.setResultItems(wheels[i]);
			if(i < 2) {
				playWish = wheel.haveBonus() && playWish;
			} else {
				wheel.setIsWish(playWish);
			}
		}
	}

	
	private _onWheelStoped(wheel : Slot16Wheel) {
		const items = wheel.getVisibleItems();
		let haveBonus = false;
		for(let item of items) {
			if(item.isBonus) {
				haveBonus = true;
				item.playBonusAnim();
			}
		}

		if(haveBonus) {
			this._curBonusCount++;
			if(this._curBonusCount <= this.audioclip_bonus.length) {
				AudioManager.getInstance().playSound(this.audioclip_bonus[this._curBonusCount-1]);
			}
		}
	}

	private _playWinAudio(win_coin : number,audios : AudioClip[]) {
		//todo 播放哪个win?
		AudioManager.getInstance().playSound(audios[0]);
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if(!msg){
			return;
		}

		//重置wheel wish状态的标志
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot16Wheel = this.m_wheelContents[i].getComponent(Slot16Wheel);
			wheel.setIsWish(false);
		}

		CustomTools.updateLabelNum(this.m_lblWin, 0, msg.win_coin);
		

		if(msg.win_coin > 0) {
			for(const wheel of this.m_wheelContents) {
				(wheel as Slot16Wheel).getCurResultItem().playBlinkAnim();
			}

			this._playWinAudio(msg.win_coin,this.audioclip_win);
		}
		
		let bonusCount = 0;
		let promises : Promise<void>[] = [];
		for(let wheel of this.m_wheelContents) {
			let visibleItems = (wheel as Slot16Wheel).getVisibleItems();
			for(let item of visibleItems) {
				if(item.isBonus) {
					bonusCount++
					promises.push(new Promise((resolve:()=>void,reject:(reason?: any)=>void)=>{
						//播放收集
						let onceSign = false;
						let doOnce = ()=>{
							if(!onceSign) {
								onceSign = true;
								this.machineTopInfo.playEffect();
							}
						}
						this.collectCoin(item, ()=>{
							doOnce();
							resolve();
						});
					}));
				}
			}
		}

		Promise.all(promises)
			.then(()=>{
				if(bonusCount >= CoinCountWhenEnterSpecial) { //进特殊模式
					let promises2 : Promise<void>[] = [];

					AudioManager.getInstance().playSound(this.audioclip_showlookup);

					for(let wheel of this.m_wheelContents) {
						let visibleItems = (wheel as Slot16Wheel).getVisibleItems();
						for(let item of visibleItems) {
							if(item.isBonus) { //是奖励item，需要播放
								promises2.push(new Promise((resolve:()=>void,reject:(reason? : any)=>void)=>{
									item.playBonusAnimFinish(resolve);
								}));
							}
						}
					}

					Promise.race(promises2)
						.then(()=>{
							return new Promise<void>((resolve : ()=>void, reject : (reason? : any)=>void)=>{
								this.showLookupView(resolve);
							});
						})
						.then(()=>{
							if(this.spinBtn?.getIsAuto()) {
								this.spinBtn.closeAuto(); //直接关闭自动spin 反正特殊模式必须要操作
							}
							this.enterSpecialMode(bonusCount);
						})
				} else {
					let autoTime: number = SlotCommon.SlotConfig.AUTO_SPIN_INTERVAL;
					// Modify By Zack@20230718
					if (SlotCommon.SlotConfig.IS_SPECIAL) {
						this.scheduleOnce(() => {
							NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE);
						}, autoTime);
					}

					SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;

					//bigwin
					this._showBigWin(msg.multiple, msg.win_coin);
				}
			})
	}

	private collectCoin(slotItem : Slot16WheelItem, callback?: ()=>void) {
		let coinNode = instantiate(this.prefab_coinForCollect);

		coinNode.addComponent(AutoStopTweenOfNode);

		coinNode.parent = this.node_coinMoveto;
		coinNode.worldPosition = slotItem.node.worldPosition;

		tween(coinNode)
			.call(()=>{
				//旋转朝向钱袋
				let rotateRangle = math.toDegree(new Vec2(coinNode.position.x,coinNode.position.y).signAngle(new Vec2(0,1)));
				let originEulerAngle = coinNode.eulerAngles.clone();
				originEulerAngle.z = rotateRangle;
				coinNode.eulerAngles = originEulerAngle
				AudioManager.getInstance().playMusic(this.audioclip_collectcoin,false,this.audiosource_collectcoin);
			})
			.delay(0.6)
			.parallel(
				tween(coinNode)
					.to(0.4,{scale:new Vec3(0.5,0.5,1)})
				,
				tween(coinNode)
					.to(0.5,{position:Vec3.ZERO})
			)
			.call(()=>{
				if(callback) {
					callback();
				}
			})
			.removeSelf()
			.start();
	}

	private _onViewDesignResolutionChanged(){
		let canvasNode = find("Canvas");
		let canvas = canvasNode.getComponent(Canvas);
		let camera =  canvasNode.getComponent(Canvas).cameraComponent;

		//view大小变更，可能会导致返回的时间camera位置不对，让camera自动调整位置
		canvas.alignCanvasWithScreen = true;
		this.scheduleOnce(()=>{
			canvas.alignCanvasWithScreen = false;
			this._cameraOriginPos = camera.node.position;
			if(!this._moveCameraing) {
				if(this._isUPView) {
					camera.node.position = this._cameraOriginPos.clone().add(new Vec3(0,View.instance.getVisibleSize().y,0));
				}
			} else {
				if(this._isUPView) { //移动到正常
					camera.node.position = this._cameraOriginPos.clone().add(new Vec3(0,View.instance.getVisibleSize().y,0));
					this._moveCameraing = false;
					this.exitSpecialMode();
				} else { //移动上方
					this._moveCameraing = false;
					this.enterSpecialMode();
				}
			}
		})
	}

	private _moveCameraing = false;
	private _isUPView = false; //是否在上面的界面
	public enterSpecialMode(coinCount? : number) { //coinCount 未定义是重进，不管逻辑 直接切换镜头
		if(!this._moveCameraing && !this._isUPView) {
			let canvasNode = find("Canvas");
			let camera =  canvasNode.getComponent(Canvas).cameraComponent;
			tween(camera.node)
				.call(()=>{
					if(coinCount) { 
						this.speicalGameController.startSpecialGame(coinCount);
					}

					AudioManager.getInstance().stopMusic(this.audiosource_bgm); //确保，在lookup界面已经关闭了，这里只是让调试时也正常
				})
				.to(1.0,{position:camera.node.position.clone().add(new Vec3(0,View.instance.getVisibleSize().y,0))})
				.tag(130)
				.call(()=>{
					this._moveCameraing = false;
					this._isUPView = true;

					this._setMainSceneTopNodeActive(false);
					if(coinCount) {
						this.speicalGameController.showStartUI();
					}
				})
				.start();

				this._moveCameraing = true;
		}
	}
	public exitSpecialMode(callback? : Function) {
		if(!this._moveCameraing && this._isUPView) {
			let canvasNode = find("Canvas");
			let camera =  canvasNode.getComponent(Canvas).cameraComponent;
			tween(camera.node)
				.call(()=>{
					this._setMainSceneTopNodeActive(true);

					AudioManager.getInstance().stopMusic(this.audiosource_bgm);
				})
				.to(1.0,{position:camera.node.position.clone().add(new Vec3(0,-View.instance.getVisibleSize().y,0))})
				.call(()=>{
					this._moveCameraing = false;
					this._isUPView = false;

					this.speicalGameController.endSpecialGame();

					if(callback) {
						callback();
					}
				})
				.tag(130)
				.start();
			
				this._moveCameraing = true;
		}
	}

	public quickLook(callback? : ()=>void) {
		let canvasNode = find("Canvas");
		let camera =  canvasNode.getComponent(Canvas).cameraComponent;
		this._setMainSceneTopNodeActive(false);
		camera.node.position = camera.node.position.clone().add(new Vec3(0,View.instance.getVisibleSize().y,0));
		this.speicalGameController.quickLook(()=>{
			tween(camera.node)
				.call(()=>{
				})
				.to(1.0,{position:camera.node.position.clone().add(new Vec3(0,-View.instance.getVisibleSize().y,0))})
				.call(()=>{
					if(this.node_blocktouch){
						this.node_blocktouch.active = false;
					}

					this.machineTopInfo.playStart();

					this._setMainSceneTopNodeActive(true);
				})
				.tag(130)
				.start();
		})
	}

	private _onExitSpeicalMode() {
		this.exitSpecialMode(()=>{
			SlotCommon.SlotConfig.SLOT_IS_RUNNING = false; //让spin可以点击

			AudioManager.getInstance().playMusic(this.audioclip_bgm,true,this.audiosource_bgm);

			//bigwin
			this._showBigWin(this.speicalGameController.getResultMutli(),this.speicalGameController.getTotalScore());
		});
	}

	private _setMainSceneTopNodeActive(active_ : boolean) {
		let node = find("Canvas/topNode"); //注意 写死的路径mainscene场景变动这里可能需要改动 #care
		if(node) {
			node.active = active_;
		}
	}

	protected showLookupView(callback : ()=>void ){
		AudioManager.getInstance().stopMusic(this.audiosource_bgm);

		ResourcesManager.getInstance().getSlotBundle().load("res/prefab/views/special_lookup",(_:Error,prefab : Prefab) => {
			UIManager.getInstance().addViewByPrefab(
				VIEW_TYPE.ALERT_VIEW,
				"special_lookup",
				prefab,
				true,
				null,
				(args : any)=>{
					callback?.();
				}
			);
		});
	}

	//服务器通知jackpot更新
	private updateJackpot(){
		const jackpotDataList = SlotCommon.SlotConfig.JACKPOT_DATA;
		if(!jackpotDataList){
			return;
		}

		for (let i = 0, count = jackpotDataList.length; i < count; i++) {
			const data = jackpotDataList[i];
			this.speicalGameController.changeJackpotNumber(data.id,data);
		}
	}

	//#copy  from other machineview
	public _showBigWin(multiple : number, win_coin : number) {
		let autoTime: number = 0;
		let index = -1;
		if (multiple != 0) {
			let isHigh: boolean = false;
			if (multiple >= SlotCommon.MULTIPLE.BIG_WIN) {
				isHigh = true;
				if (multiple < SlotCommon.MULTIPLE.HUGE_WIN) {
					index = 0;
				} else if (multiple < SlotCommon.MULTIPLE.MEGA_WIN) {
					index = 1;
				} else if (multiple < SlotCommon.MULTIPLE.MASSIVE_WIN) {
					index = 2;
				} else if (multiple < SlotCommon.MULTIPLE.EPIC_WIN) {
					index = 3;
				} else if (multiple < SlotCommon.MULTIPLE.AMAZING_WIN) {
					index = 4;
				} else if (multiple < SlotCommon.MULTIPLE.LEGENDARY) {
					index = 5;
				} else if (multiple < SlotCommon.MULTIPLE.JACKPOT) {
					index = 6;
				} else {
					index = 7;
				}
			} else {
				autoTime = 2;
			}
		}
		this.showBigWin(index, win_coin, autoTime);
	}

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_JACKPOT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_HALL_SERVER_SUCCESS, this);
		View.instance.off("design-resolution-changed",this._onViewDesignResolutionChanged,this);
	}
}
