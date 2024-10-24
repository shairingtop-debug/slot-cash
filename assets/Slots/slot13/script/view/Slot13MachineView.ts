
import { _decorator, Component, Node, Prefab, instantiate, Vec3, tween, v3, ParticleSystem2D, Animation, find, Label, NodePool, AudioClip, Camera, view, color, SpriteFrame, Sprite } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import ConsoleLog from '../../../../Main/script/Utils/ConsoleLog';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { BONUS_ITEM_STATUS, Slot13BonusItem } from '../Model/Slot13BonusItem';
import { Slot13FlyHeart } from '../Model/Slot13FlyHeart';
import { Slot13Wheel } from '../Model/Slot13Wheel';
import { Slot13SpecialExitView } from './Slot13SpecialExitView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot13MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot13MachineView.ts
 * FileBasenameNoExtension = Slot13MachineView
 * URL = db://assets/Slots/slot13/script/view/Slot13MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot13MachineView')
export class Slot13MachineView extends SlotMachineView {
	readonly m_wishNames: string[][] = [
		["Wild", "S7", "100x", "10x", "5x", "3x", "2x"],
		["Wild", "S7", "100x", "10x", "5x", "3x", "2x"]
	];

	readonly m_multipleList: {[name: string]: number} = {
		"2x": 2,
		"3x": 3,
		"5x": 5,
		"10x": 10,
		"100x": 100
	}

	@property(Node)
	private m_bonusLayout: Node = null;

	@property(Prefab)
	private m_bonusItemPrefab: Prefab = null;

	@property(Node)
	private m_flyEffect: Node = null;

	@property(Animation)
	private m_wheelLightAni: Animation = null;

	@property(Prefab)
	private m_enterSpecialPrefab: Prefab = null;

	@property(Prefab)
	private m_exitSpecialPrefab: Prefab = null;

	@property(Animation)
	private m_lockAni: Animation = null;

	@property(Label)
	private m_lblLockTimes: Label = null;

	@property(Node)
	private m_flyHeartRootNode: Node = null;

	@property(Prefab)
	private m_flyHeartPrefab: Prefab = null;

	@property(Label)
	private m_lblBonus: Label = null;

	@property(AudioClip)
	private m_specialBigWin: AudioClip = null;

	@property(SpriteFrame)
	private m_rectFrames: SpriteFrame[] = [];

	@property(Sprite)
	private m_wheelRect1: Sprite = null;

	@property(Sprite)
	private m_wheelRect2: Sprite = null;

	@property(Node)
	private m_wheelRectEffectNode: Node = null;

	@property(Animation)
	private m_heartFlyEffectAni: Animation = null;

	@property(SpriteFrame)
	private m_wheelBgFrames: SpriteFrame[] = [];

	@property(Sprite)
	private m_wheelsBg: Sprite[] = [];

	@property(AudioClip)
	private m_specialBgmClip: AudioClip = null;

	@property(AudioClip)
	private m_respinClip: AudioClip = null;

	@property(AudioClip)
	private m_useBonusClip: AudioClip = null;

	@property(AudioClip)
	private m_moveBonusClips: AudioClip[] = [];

	@property(AudioClip)
	private m_bonusAddClip: AudioClip = null;

	private m_isWish: boolean = false;
	private m_bonusItemArr: Slot13BonusItem[] = [];
	private m_flyHeartPool: NodePool = null;

	private m_specialWinCount: number = 0;
	private m_specialWinMultiple: number = 0;
	private m_specialCount: number = 0;
	private m_isExitSpecial: boolean = false;

	onLoad() {
		super.onLoad();

		NotificationCenter.getInstance().onEvent("enter_special", this.enterSpecial.bind(this), this);
		NotificationCenter.getInstance().onEvent("exit_special", this.exitSpecial.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_LIST, this.showBonusItems.bind(this), this);

		this.m_flyHeartPool = new NodePool();
	}

	protected startRunSlot() {
		this.m_wheelLightAni.play("wheel_light_reset");
		this.m_wheelRectEffectNode.active = false;
		super.startRunSlot();
		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot13Wheel);
			wheel && wheel.closeAllLight();

			wheel = this.m_wheelContents[i];
			wheel && wheel.startRun();
		}
	}

	start() {
		super.start();
		this.showBonusItems();
	}

	private showBonusItems(){
		AudioManager.getInstance().playSound(this.m_useBonusClip);
		for (let i = 1, count = this.m_bonusLayout.children.length; i<count; i++){
			const item = this.m_bonusLayout.children[i];
			item.destroy();
		}
		this.m_bonusItemArr = [];
		this.m_bonusLayout.position = v3(-510, 0);
		
		for (let data of SlotCommon.SlotConfig.SPECIAL_LIST){
			ConsoleLog.getInstance().info(this, data.symbol);
			const item = instantiate(this.m_bonusItemPrefab);
			item.parent = this.m_bonusLayout;
			const bonus = item.getComponent(Slot13BonusItem);
			bonus.showBonusItem(data.symbol);
			this.m_bonusItemArr.push(bonus);
		}
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (this.m_spinResult && this.m_spinResult.enter_special){
			this.m_spinResult = msg;
			this.m_isExitSpecial = !msg.enter_special;
		} else {
			super.onRecvSpinResult(msg);
			this.m_isExitSpecial = false;
		}
		const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
		const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
		const wheels = msg.wheels;
		this.m_isWish = this.m_wishNames[0].indexOf(wheelName1) >= 0 && this.m_wishNames[1].indexOf(wheelName2) >= 0;
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			const wheel: Slot13Wheel = this.m_wheelContents[i].getComponent(Slot13Wheel);
			if (i == 2) {
				wheel.setResultItems(wheels[i]);
				wheel.setIsWish(this.m_isWish);
			} else {
				wheel.setResultItems(wheels[i]);
			}
		}
	}

	private addBonusItem(name: string){
		const item = instantiate(this.m_bonusItemPrefab);
		item.parent = this.m_bonusLayout;
		const bonus = item.getComponent(Slot13BonusItem);
		this.m_bonusItemArr.push(bonus);

		this.m_flyEffect.getComponent(ParticleSystem2D).resetSystem();
		this.m_flyEffect.active = true;
		tween(this.m_flyEffect).delay(0.4).by(0.4, { position: v3(330, this.m_bonusLayout.worldPosition.y - this.m_wheelContents[1].node.worldPosition.y-80) }).call(()=>{
			bonus.showBonusItem(name);
		}).delay(0.4).call(()=>{
			this.m_flyEffect.active = false;
			this.m_flyEffect.position = Vec3.ZERO;
		}).start();
		tween(this.m_bonusLayout).delay(0.4).by(0.4, { position: v3(-101, 0)}).start();

		AudioManager.getInstance().playSound(this.m_bonusAddClip);
	}

	protected onStopWheel() {
		if (this.m_isWish){
			if (this.m_wheelStopCount == 1) {
				this.m_wheelLightAni.play("wheel_light_wish");
			}

			if (this.m_wheelStopCount == 2) {
				this.m_wheelLightAni.play("wheel_light_reset");
			}
		}
		super.onStopWheel();
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if (!msg) {
			return;
		}
		if(this.m_spinResult.enter_special || this.m_isExitSpecial){
			if (this.m_spinResult.multiple > 0) {
				AudioManager.getInstance().playSound(this.m_winClip);
			}
			AudioManager.getInstance().closeSound(this.m_audioSource);
			this.m_audioSource.clip = null;
			this.m_audioSource.clip = null;
		} else {
			super.showResult(msg);
		}

		const wheelName3: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[2][msg.wheels[2]];
		const wheelName2: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[1][msg.wheels[1]];
		const wheelName1: string = SlotCommon.SlotConfig.WHEEL_CONFIGS[0][msg.wheels[0]];
		const isBonusItem = this.m_wishNames[0].indexOf(wheelName2)>1;
		isBonusItem && this.addBonusItem(wheelName2);

		this.showResultLight(msg.multiple, wheelName1, wheelName2, wheelName3);

		if (msg.enter_special) {
			this.m_specialCount++;
			SlotCommon.SlotConfig.SPIN_BTN_ENABLE = false;
			SlotCommon.SlotConfig.WHEEL_CONFIGS = SlotCommon.SlotConfig.WHEEL_SPECIAL_CONFIGS;
			if (wheelName3 == "Bonus"){
				this.m_isFree = true;
				isBonusItem && this.destroyBonusItem();
				tween(this.node).delay(1).call(this.showEnterSpecialView.bind(this)).start();
				AudioManager.getInstance().playSound(this.m_respinClip);
			} else {
				this.showSpecialResult();
			}
			return;
		} else {
			SlotCommon.SlotConfig.WHEEL_CONFIGS = SlotCommon.SlotConfig.WHEEL_NORMAL_CONFIGS;
			isBonusItem && this.destroyBonusItem();
			if(this.m_isExitSpecial){
				this.showSpecialResult();
				return;
			}
		}
		this.showResultBigWin(msg.win_coin, msg.multiple);
	}

	private showResultLight(multiple: number, wheelName1: string, wheelName2: string, wheelName3: string){
		if(multiple==0){
			return;
		}
		this.m_wheelRectEffectNode.active = multiple >= 10;
		if (wheelName1 == "Wild" && wheelName3 == "Wild") {
			switch (wheelName2) {
				case "100x":
					this.showJackpotFire(0);
					break;
				case "10x":
					this.showJackpotFire(1);
					break;
				case "5x":
					this.showJackpotFire(2);
					break;
				case "3x":
					this.showJackpotFire(3);
					break;
			}
		}
		for (let i = 0; i < 3; i++) {
			const wheel = this.m_wheelContents[i].getComponent(Slot13Wheel);
			wheel.closeAllLight();
			if (multiple>=10) {
				wheel.showHighLight();
				this.m_wheelLightAni.play("wheel_light_high");
			} else {
				wheel.showLowLight();
			}
			if (wheelName1 == wheelName2 && wheelName2 == wheelName3) {
				this.m_wheelLightAni.play("wheel_light_breathe2");
			} else {
				this.m_wheelLightAni.play("wheel_light_breathe1");
			}
		}
	}

	private showResultBigWin(winCoin: number, multiple: number){
		let autoTime: number = 0;
		let index = -1;
		if (multiple >= SlotCommon.MULTIPLE.BIG_WIN) {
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
		this.showBigWin(index, winCoin, autoTime);
	}

	private showEnterSpecialView(){
		const canvas = find("Canvas");
		const view = instantiate(this.m_enterSpecialPrefab);
		view.parent = canvas;
	}

	private enterSpecial(){
		AudioManager.getInstance().playMusic(this.m_specialBgmClip, true);
		if(!this.m_lockAni.node.active){
			const lockPosX = this.m_lockAni.node.position.x;
			this.m_lockAni.node.position = v3(lockPosX, -500);
			this.m_lblLockTimes.string = "7";
			this.m_lockAni.node.active = true;
			tween(this.m_lockAni.node).to(0.4, { position: v3(lockPosX, 62) }).call(() => {
				this.m_lockAni.play();
			}).start();
		}
		this.showSpecialResult();

		for(let i=0; i<3; i++){
			this.m_wheelsBg[i].spriteFrame = this.m_wheelBgFrames[i+3];
		}
	}

	private showSpecialResult(){
		let bonusItemIndex = this.findFirstBonusIndex();
		if (this.m_spinResult.multiple == 0){
			tween(this.node).delay(1).call(()=>{
				if (this.m_isExitSpecial) {
					tween(this.node).delay(1).call(() => {
						this.showExitSpecialView();
					}).start();

					return;
				}
				this.updateBonusStatus(bonusItemIndex);
				this.autoSpin(1, true);
			}).start();
			return;
		}
		this.m_lblBonus.node.scale = Vec3.ZERO;
		this.m_lblBonus.color = color(255, 255, 255, 0);
		this.m_lblBonus.node.active = true;
		tween(this.m_lblBonus.node).to(1, {scale: Vec3.ONE}).start();
		tween(this.m_lblBonus).to(1, { color: color(255, 255, 255, 255) }).start();
		const tempBonusNum = this.m_multipleList[this.m_spinResult.symbolTimesList[bonusItemIndex].symbol];
		const tempNum = this.m_spinResult.win_coin / tempBonusNum;
		CustomTools.updateLabelNum(this.m_lblBonus, this.m_specialWinCount, this.m_specialWinCount+tempNum);
		tween(this.node).delay(3).call(()=>{
			this.m_lblBonus.node.scale = v3(1.2, 1.2, 1);
			CustomTools.updateLabelNum(this.m_lblBonus, this.m_specialWinCount + tempNum, this.m_specialWinCount + this.m_spinResult.win_coin);
			if(this.m_isExitSpecial){
				bonusItemIndex = this.m_bonusItemArr.length;
			}
			this.flyHeart(this.m_bonusItemArr[bonusItemIndex-1].node.worldPosition);
			this.showFlyEffect(this.m_bonusItemArr[bonusItemIndex-1].node.worldPosition);
			if (this.m_spinResult.multiple >= 10) {
				AudioManager.getInstance().playSound(this.m_specialBigWin, this.m_audioSource);

				const canvas = find("Canvas");
				const camera = canvas.getComponentInChildren(Camera);
				const wheelsY = this.m_wheelContents[0].node.worldPosition.y - view.getDesignResolutionSize().height * 0.5;
				tween(camera.node).repeat(12, tween().by(0.02, { position: v3(10, 10) }).by(0.04, { position: v3(-20, -20) }).by(0.02, { position: v3(10, 10) })).call(() => {
					tween(camera.node).by(0.4, { position: v3(0, wheelsY) }).delay(1).by(0.4, { position: v3(0, -wheelsY) }).start();
					tween(camera).to(0.4, { orthoHeight: 480 }).delay(1).to(0.4, { orthoHeight: 540 }).call(()=>{
						tween(this.node).delay(1).call(() => {
							if (this.m_isExitSpecial) {
								tween(this.node).delay(2).call(() => {
									this.showExitSpecialView();
								}).start();

								return;
							}
							this.updateBonusStatus(bonusItemIndex);
							this.autoSpin(1, true);
						}).start();
					}).start();
				}).start();
			} else {
				tween(this.node).delay(1).call(() => {
					if (this.m_isExitSpecial) {
						tween(this.node).delay(2).call(() => {
							this.showExitSpecialView();
						}).start();

						return;
					}
					this.updateBonusStatus(bonusItemIndex);
					this.autoSpin(1, true);
				}).start();
			}
		}).delay(2.5).call(()=>{
			CustomTools.updateLabelNum(this.m_lblWin, this.m_specialWinCount, this.m_specialWinCount + this.m_spinResult.win_coin);
			this.m_specialWinCount += this.m_spinResult.win_coin;
			this.m_specialWinMultiple += this.m_spinResult.multiple;
			this.m_lblBonus.node.active = false;
		}).start();
	}

	private showFlyEffect(startPos: Vec3) {
		this.m_heartFlyEffectAni.node.worldPosition = startPos;
		let offsetRotate: number = 90;
		if (Math.abs(startPos.x - this.m_lblBonus.node.worldPosition.x) < 50) {
			offsetRotate = 90;
		} else {
			offsetRotate = 90 - Math.atan2(startPos.x - this.m_lblBonus.node.worldPosition.x, startPos.y-this.m_lblBonus.node.worldPosition.y)*360/(2*Math.PI);
		}
		this.m_heartFlyEffectAni.node.angle = offsetRotate;
		this.m_heartFlyEffectAni.node.active = true;
		this.m_heartFlyEffectAni.play();
	}

	private findFirstBonusIndex(): number{
		for(let i=0, count=this.m_spinResult.symbolTimesList.length; i<count; i++){
			const bonus = this.m_spinResult.symbolTimesList[i];
			if(!bonus.useFlag){
				return i;
			}	
		}
		return 0;
	}

	private updateBonusStatus(index: number){
		this.m_lblLockTimes.string = String(this.m_spinResult.symbolTimesList.length-index-1);
		const currItem = this.m_bonusItemArr[index];
		currItem && currItem.setStatus(BONUS_ITEM_STATUS.USING);

		const preItem = this.m_bonusItemArr[index-1];
		preItem && preItem.setStatus(BONUS_ITEM_STATUS.USED);

		let rectFrameIndex = 0;
		let audioIndex = 0;
		switch (this.m_spinResult.symbolTimesList[index].symbol) {
			case "2x":
				rectFrameIndex = 0;
				break;
			case "3x":
				rectFrameIndex = 1;
				break;
			case "5x":
				rectFrameIndex = 2;
				break;
			case "10x":
				audioIndex = 1;
				rectFrameIndex = 3;
				break;
			case "100x":
				audioIndex = 2;
				rectFrameIndex = 4;
				break;
		}
		AudioManager.getInstance().playSound(this.m_moveBonusClips[audioIndex]);
		this.m_wheelRect1.spriteFrame = this.m_rectFrames[rectFrameIndex];
		this.m_wheelRect2.spriteFrame = this.m_rectFrames[rectFrameIndex];
	}

	protected autoSpin(time: number, isAuto: boolean = false) {
		SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
		if (SlotCommon.SlotConfig.IS_AUTO_SPIN || isAuto) {
			tween(this.node).delay(time + 0.5).call(() => {
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE);
				// Modify By Zack@20230718
				if (SlotCommon.SlotConfig.IS_SPECIAL) {
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
					WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
				}
			}).start();
		}
	}

	private flyHeart(startPos: Vec3){
		this.m_flyHeartRootNode.worldPosition = startPos;
		for(let i=0; i<15; i++){
			let heart = this.m_flyHeartPool.get();
			if(!heart){
				heart = instantiate(this.m_flyHeartPrefab);
			}
			heart.parent = this.m_flyHeartRootNode;
			const func = (heartNode: Node)=>{
				tween(this.node).delay(i * 0.1).call(()=>{
					heartNode.getComponent(Slot13FlyHeart).initHeart(this.m_lblBonus.node.worldPosition, ()=>{
						this.m_flyHeartPool.put(heartNode);
					});
				}).start();
			}
			func(heart);
		}
	}

	private showExitSpecialView() {
		const canvas = find("Canvas");
		const view = instantiate(this.m_exitSpecialPrefab);
		view.getComponent(Slot13SpecialExitView).initView(this.m_specialWinCount, this.m_specialCount);
		view.parent = canvas;

		this.m_specialCount = 0;

		this.m_wheelRect1.spriteFrame = this.m_rectFrames[0];
		this.m_wheelRect2.spriteFrame = this.m_rectFrames[0];

		tween(this.m_lockAni.node).by(0.4, { position: v3(0, -500) }).call(() => {
			this.m_lockAni.node.active = false;
		}).start();
	}

	private exitSpecial() {
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
		this.m_isFree = false;

		AudioManager.getInstance().playMusic(this.m_bgmClip, true);

		for (let i = 0; i < 3; i++) {
			this.m_wheelsBg[i].spriteFrame = this.m_wheelBgFrames[i];
		}

		SlotCommon.SlotConfig.SPECIAL_LIST = this.m_spinResult.symbolTimesList;
		this.showBonusItems();

		this.showResultBigWin(this.m_specialWinCount, this.m_specialWinMultiple);
		this.m_specialWinCount = 0;
		this.m_specialWinMultiple = 0;
	}

	private destroyBonusItem(){
		// const item = this.m_bonusItemArr.shift();
		// item.node.destroy();

		this.m_bonusItemArr.shift();
	}

	onDestroy() {
		super.onDestroy();

		NotificationCenter.getInstance().offEvent("enter_special", this);
		NotificationCenter.getInstance().offEvent("exit_special", this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_LIST, this);
	}
}
