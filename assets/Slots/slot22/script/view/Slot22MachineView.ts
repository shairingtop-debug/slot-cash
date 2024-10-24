
import { _decorator, Component, Node, tween, Prefab, NodePool, instantiate, Animation, sp, Label, v3, Vec3, find, Camera, view, Sprite, AudioClip, ParticleSystem2D, Material, UIOpacity } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { SlotMachineView } from '../../../../Main/script/View/SubView/SlotMachineView';
import { Slot22BonusItem } from '../Model/Slot22BonusItem';
import { Slot22Wheel } from '../Model/Slot22Wheel';
import { Slot22ExitSpecialView } from './Slot22ExitSpecialView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot22MachineView
 * DateTime = Fri Dec 17 2021 15:03:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot22MachineView.ts
 * FileBasenameNoExtension = Slot22MachineView
 * URL = db://assets/Slots/slot22/script/view/Slot22MachineView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot22MachineView')
export class Slot22MachineView extends SlotMachineView {
	@property(Prefab)
	private m_bonusItemFab: Prefab = null;

	@property(Node)
	private m_bonusItemContent: Node = null;

	private m_bonusPool: NodePool = new NodePool();

	@property(Animation)
	private m_enterWishAni: Animation = null;

	@property(Prefab)
	private m_enterFreespinFab: Prefab = null;

	@property(Prefab)
	private m_enterSpecialFab: Prefab = null;

	@property(Prefab)
	private m_exitSpecialFab: Prefab = null;

	@property(Animation)
	private m_lockAni: Animation = null;

	@property(Label)
	private m_lblLockTimes: Label = null;

	@property(Label)
	private m_lblBonus: Label = null;

	@property(AudioClip)
	private m_startBgmClip: AudioClip = null;

	@property(AudioClip)
	private m_specialBgmClip: AudioClip = null;

	@property(AudioClip)
	private m_allWishClip: AudioClip = null;

	@property(AudioClip)
	private m_changeItemsClip: AudioClip = null;

	@property(AudioClip)
	private m_addBonusClip: AudioClip = null;

	@property(Prefab)
	private m_coffinBatFab: Prefab = null;

	@property(AudioClip)
	private m_specialBigWin: AudioClip = null;

	@property(AudioClip)
	private m_specialWin: AudioClip = null;

	@property(Sprite)
	private m_wheelRects: Sprite[] = [];

	@property(Material)
	private m_wheelLight: Material = null;

	@property(Node)
	private m_bonusCoverNode: Node = null;

	@property(Prefab)
	private m_flyBatFab: Prefab = null;
	private m_flyBatPool: NodePool = new NodePool();

	@property(Node)
	private m_bonusBatContent: Node = null;

	readonly m_wishNames: string[] = ["Coffin", "Bonus"];
	private m_resultNames: string[][] = null;
	private m_bonusItemArr: Slot22BonusItem[] = [];
	private m_isEnterSpecial: boolean = false;
	private m_isExitSpecial: boolean = false;
	private m_specialWinCount: number = 0;
	private m_specialWinMultiple: number = 0;
	private m_specialCount: number = 0;

	onLoad() {
		super.onLoad();

		NotificationCenter.getInstance().onEvent("enter_special", this.enterSpecial.bind(this), this);
		NotificationCenter.getInstance().onEvent("start_special", this.startSpecial.bind(this), this);
		NotificationCenter.getInstance().onEvent("exit_special", this.exitSpecial.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_LIST, this.showBonusItems.bind(this), this);
		NotificationCenter.getInstance().onEvent("wheel_open_coffin", (pos: Vec3)=>{
			tween(this.node).delay(0.6).call(()=>{
				const coffinBat = instantiate(this.m_coffinBatFab);
				coffinBat.once(Animation.EventType.FINISHED, () => {
					coffinBat.destroy();
				})
				coffinBat.parent = this.node;
				coffinBat.worldPosition = pos;
			}).start();
		}, this);
		NotificationCenter.getInstance().onEvent("wheel_show_coffin", (wheelIndex)=>{
			if(wheelIndex<1 || wheelIndex>3){
				return;
			}
			if (this.m_resultNames[wheelIndex - 1].indexOf("Coffin")<0){
				return;
			}
			const updateInfo = this.m_spinResult.batUpdateList.shift();
			if (!updateInfo){
				return;
			}
			const bonus = updateInfo.batTimes;
			if (updateInfo.newBatFlag){
				let addNode = this.m_bonusPool.get();
				if (!addNode) {
					addNode = instantiate(this.m_bonusItemFab);
				}
				addNode.parent = this.m_bonusItemContent;
				const addNodeItem = addNode.getComponent(Slot22BonusItem);
				addNodeItem.showItem(1);
				this.m_bonusItemArr.push(addNodeItem);
			}
			const index = (!this.m_isEnterSpecial && this.m_spinResult.enter_special) ? updateInfo.index + 1 : updateInfo.index;
			let bonusItem: Slot22BonusItem = this.m_bonusItemArr[index];
			AudioManager.getInstance().playSound(this.m_addBonusClip);
			bonusItem.showItem(bonus);
			this.m_lblLockTimes.string = String(this.m_bonusItemArr.length-1);                                     
		}, this);
		NotificationCenter.getInstance().onEvent("show_slot22_spin_result", this.showSpinResult.bind(this), this);
		NotificationCenter.getInstance().onEvent("end_move_bonus_item", ()=>{
			this.m_bonusItemArr[0] && this.m_bonusItemArr[0].showCurr();
		}, this);
	}

	private setWheelLight(isOpenLight: boolean){
		for(let sprite of this.m_wheelRects){
			sprite.customMaterial = isOpenLight?this.m_wheelLight: null;
		}
	}

	private showSpinResult(){
		if(this.m_spinResult && this.m_spinResult.multiple>0){
			this.setWheelLight(true);
		}
		if(this.m_isEnterSpecial){
			this.showSpecialResult();
		} else {
			if(this.m_spinResult.enter_special){
				this.showSpecialResult();
			} else{
				if (this.m_isExitSpecial) {
					this.showSpecialResult();
				} else {
					this.showResultBigWin(this.m_spinResult.win_coin, this.m_spinResult.multiple);
				}
			}
		}
	}

	protected startRunSlot() {
		this.setWheelLight(false);
		this.m_lblLockTimes.string = String(this.m_bonusItemArr.length-1);
		super.startRunSlot();
		const audioIndex = Math.floor(Math.random() * this.m_spinClips.length);
		AudioManager.getInstance().playMusic(this.m_spinClips[audioIndex], true, this.m_audioSource);
		for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
			let wheel: any = this.m_wheelContents[i].getComponent(Slot22Wheel);
			wheel && wheel.closeAllLight();

			wheel = this.m_wheelContents[i];
			wheel && wheel.startRun();
		}
	}

	private resetBonusItems(){
		const coverBats: Node[] = this.m_bonusCoverNode.children;
		for (let i = 0, count = coverBats.length; i < count; i++) {
			const flyBat = coverBats[i];
			const posY = (Math.random() > 0.5 ? -1 : 1) * Math.random() * 40;
			flyBat.position = v3(-600, posY)
			tween(flyBat).delay(i * 0.06).to(1.2, { position: v3(600, posY) }).start();
		}

		for (let item of this.m_bonusItemArr) {
			item.node.removeFromParent();
			this.m_bonusPool.put(item.node);
		}
		this.m_bonusItemArr = [];

		let delayTime = 0.3;
		for (let data of SlotCommon.SlotConfig.SPECIAL_LIST) {
			if (data.useFlag) {
				continue;
			}
			const func = (dt: number)=>{
				tween(this.node).delay(dt).call(()=>{
					let itemNode = this.m_bonusPool.get();
					if (!itemNode) {
						itemNode = instantiate(this.m_bonusItemFab);
					}
					itemNode.parent = this.m_bonusItemContent;
					const bonus = itemNode.getComponent(Slot22BonusItem);
					bonus.showItem(data.symbolTimes);
					this.m_bonusItemArr.push(bonus);
				}).start();
			}
			func(delayTime);
			delayTime+=0.1;
		}

		AudioManager.getInstance().playSound(this.m_changeItemsClip);
	}

	private showBonusItems() {
		for (let item of this.m_bonusItemArr){
			item.node.removeFromParent();
			this.m_bonusPool.put(item.node);
		}
		this.m_bonusItemArr = [];

		for (let data of SlotCommon.SlotConfig.SPECIAL_LIST) {
			if(data.useFlag){
				continue;
			}
			let itemNode = this.m_bonusPool.get();
			if(!itemNode){
				itemNode = instantiate(this.m_bonusItemFab);
			}
			itemNode.parent = this.m_bonusItemContent;
			const bonus = itemNode.getComponent(Slot22BonusItem);
			bonus.showItem(data.symbolTimes);
			this.m_bonusItemArr.push(bonus);
		}

		AudioManager.getInstance().playSound(this.m_changeItemsClip);
	}

	start() {
		super.start();
		this.showBonusItems();
		AudioManager.getInstance().playMusic(this.m_startBgmClip, false, this.m_audioSource);
	}

	private enterSpecial() {
		this.node.getComponent(Animation).play("turn_special");
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = false;
		this.m_isFree = true;
		this.enterFreeSpin();
	}

	private updateBonusStatus(bonusItem: Slot22BonusItem){
		bonusItem.removeItem(()=>{
			bonusItem.node.removeFromParent();
			this.m_bonusPool.put(bonusItem.node);
		});
	}

	private showSpecialResult() {
		this.m_specialCount++;
		const bonusItem = this.m_bonusItemArr.shift();
		const tempBonusNum = Number(bonusItem.bonusNum);
		if (this.m_spinResult.multiple == 0) {
			tween(this.node).delay(1).call(() => {
				this.updateBonusStatus(bonusItem);
				if (this.m_isExitSpecial) {
					tween(this.node).delay(1).call(() => {
						this.exitFreeSpin();
					}).start();
					return;
				}
				this.specialAutoSpin(1, true);
			}).start();
			return;
		}
		this.m_lblBonus.node.scale = Vec3.ZERO;
		this.m_lblBonus.node.active = true;
		tween(this.m_lblBonus.node).to(1, { scale: Vec3.ONE }).start();
		let tempNum = this.m_spinResult.win_coin;
		if (tempBonusNum > 1){
			tempNum /= tempBonusNum;
		}
		CustomTools.updateLabelNum(this.m_lblBonus, 0, tempNum);

		const showBigWin = () => {
			if (this.m_spinResult.multiple >= 10) {
				AudioManager.getInstance().playSound(this.m_specialBigWin, this.m_audioSource);
				const canvas = find("Canvas");
				const camera = canvas.getComponentInChildren(Camera);
				const wheelsY = this.m_wheelContents[0].node.worldPosition.y - view.getDesignResolutionSize().height * 0.5;
				tween(camera.node).repeat(12, tween().by(0.02, { position: v3(10, 10) }).by(0.04, { position: v3(-20, -20) }).by(0.02, { position: v3(10, 10) })).call(() => {
					tween(camera.node).by(0.4, { position: v3(0, wheelsY) }).delay(1).by(0.4, { position: v3(0, -wheelsY) }).start();
					tween(camera).to(0.4, { orthoHeight: 480 }).delay(1).to(0.4, { orthoHeight: 540 }).call(() => {
						tween(this.node).delay(1.4).call(() => {
							this.updateBonusStatus(bonusItem);
							if (this.m_isExitSpecial) {
								tween(this.node).delay(2).call(() => {
									this.exitFreeSpin();
								}).start();

								return;
							}
							this.specialAutoSpin(1, true);
						}).start();
					}).start();
				}).start();
			} else {
				tween(this.node).delay(1.4).call(() => {
					this.updateBonusStatus(bonusItem);
					if (this.m_isExitSpecial) {
						tween(this.node).delay(2).call(() => {
							this.exitFreeSpin();
						}).start();

						return;
					}
					this.specialAutoSpin(1, true);
				}).start();
			}
		}

		if (tempBonusNum > 1){
			AudioManager.getInstance().playSound(this.m_specialWin, this.m_audioSource);
			tween(this.node).delay(3).call(() => {
				this.m_lblBonus.node.scale = v3(1.2, 1.2, 1);
				CustomTools.updateLabelNum(this.m_lblBonus, tempNum, this.m_spinResult.win_coin);
				showBigWin();
				bonusItem.showUseBonus();
				this.bonusBatFly(bonusItem.node.worldPosition, this.m_lblBonus.node.worldPosition);
			}).delay(2.5).call(() => {
				CustomTools.updateLabelNum(this.m_lblWin, this.m_specialWinCount, this.m_specialWinCount + this.m_spinResult.win_coin);
				this.m_specialWinCount += this.m_spinResult.win_coin;
				this.m_specialWinMultiple += this.m_spinResult.multiple;
				this.m_lblBonus.node.active = false;
			}).start();
		} else {
			showBigWin();
			tween(this.node).delay(2.5).call(()=>{
				CustomTools.updateLabelNum(this.m_lblWin, this.m_specialWinCount, this.m_specialWinCount + this.m_spinResult.win_coin);
				this.m_specialWinCount += this.m_spinResult.win_coin;
				this.m_specialWinMultiple += this.m_spinResult.multiple;
				this.m_lblBonus.node.active = false;
			}).start();
		}
	}

	private startSpecial(){
		SlotCommon.SlotConfig.WHEEL_CONFIGS = SlotCommon.SlotConfig.WHEEL_SPECIAL_CONFIGS;
		this.m_bonusItemArr[0].showCurr();
		if (!this.m_lockAni.node.active) {
			const lockPosX = this.m_lockAni.node.position.x;
			this.m_lockAni.node.position = v3(lockPosX, -500);
			this.m_lblLockTimes.string = "7";
			this.m_lockAni.node.active = true;
			tween(this.m_lockAni.node).to(0.4, { position: v3(lockPosX, 62) }).call(() => {
				this.m_lockAni.play();
			}).start();
		}
		this.specialAutoSpin(1, true);
	}

	protected onRecvSpinResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		this.m_isEnterSpecial = false;
		this.m_isExitSpecial = false;
		if (this.m_spinResult) {
			if (this.m_spinResult.enter_special){
				this.m_isExitSpecial = !msg.enter_special;
			} else {
				this.m_isEnterSpecial = msg.enter_special;
			}
			this.m_spinResult = msg;
		} else {
			super.onRecvSpinResult(msg);
		}

		let isOpenAllWish = Math.random() <= 0.4;
		if (this.m_spinResult && this.m_spinResult.enter_special) {
			isOpenAllWish = false;
		}


		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = false;
		const resultNames: string[][] = [];
		const hasWishNameList: boolean[] = [];
		let hasWish: boolean = false;
		let isAllWish: boolean = true;

		for(let i=0; i<3; i++){
			const nameList: string[] = SlotCommon.SlotConfig.WHEEL_CONFIGS[i];
			const centerIndex = msg.wheels[i];
			const preIndex = centerIndex - 1 < 0 ? nameList.length - 1 : centerIndex - 1;
			const nextIndex = centerIndex + 1 > nameList.length - 1 ? 0 : centerIndex + 1;
			const preName = nameList[preIndex];
			const centerName = nameList[centerIndex];
			const nextName = nameList[nextIndex];
			const wheelNames = [preName, centerName, nextName];
			resultNames.push(wheelNames);

			const hasCoffin = wheelNames.indexOf(this.m_wishNames[0]) >= 0;
			const hasBonus = wheelNames.indexOf(this.m_wishNames[1]) >= 0;
			const wheelHasWish = hasCoffin || hasBonus;
			hasWishNameList.push(wheelHasWish);
			if (wheelHasWish) {
				hasWish = true;
			}
			if (i == 2 && hasCoffin) {
				if (!hasWishNameList[0] && !hasWishNameList[1]) {
					isAllWish = false;
				}
			}
		}

		this.m_resultNames = resultNames;

		const wheelWishRun = ()=>{
			for (let i = 0, count = this.m_wheelContents.length; i < count; i++) {
				const wheel: Slot22Wheel = this.m_wheelContents[i].getComponent(Slot22Wheel);
				if (hasWish) {
					if (isAllWish) {
						if (isOpenAllWish) {
							SlotCommon.SlotConfig.WISH_STOP_TIME = 3;
							wheel.setResultItems(msg.wheels[i], true);
							wheel.setIsWish(true);
						} else {
							SlotCommon.SlotConfig.WISH_STOP_TIME = 6;
							wheel.setResultItems(msg.wheels[i], false);
						}
					} else {
						SlotCommon.SlotConfig.WISH_STOP_TIME = 6;
						wheel.setResultItems(msg.wheels[i], i == 2);
					}
				} else {
					SlotCommon.SlotConfig.WISH_STOP_TIME = 6;
					wheel.setResultItems(msg.wheels[i], false);
				}
			}
		}

		if(!hasWish){
			if(resultNames[0].indexOf("Wild")>=0){
				const centerNames = resultNames[1];
				if (centerNames.indexOf("100x") >= 0 || centerNames.indexOf("10x") >= 0 || centerNames.indexOf("5x") >= 0 || centerNames.indexOf("2x") >= 0){
					hasWish = true;
				}
			}
		}

		if (isOpenAllWish && isAllWish){
			if(!this.m_isEnterSpecial && this.m_spinResult.enter_special){
				isAllWish = true;
				wheelWishRun();
			} else{
				AudioManager.getInstance().playSound(this.m_allWishClip, this.m_audioSource);
				this.m_enterWishAni.node.active = true;
				const spine = this.m_enterWishAni.node.getComponentInChildren(sp.Skeleton);
				spine && spine.setAnimation(0, "anim_Special", false);
				this.m_enterWishAni.play("enter_wish");
				this.m_enterWishAni.once(Animation.EventType.FINISHED, () => {
					wheelWishRun();
				}, this);
			}
		} else {
			wheelWishRun();
		}
	}

	protected showResult(msg: SlotCommon.SPIN_RESULT_DATA) {
		if(msg.enter_special && !this.m_isEnterSpecial){
			if (this.m_spinResult.multiple > 0) {
				AudioManager.getInstance().playSound(this.m_winClip);
			}
			AudioManager.getInstance().closeSound(this.m_audioSource);
			this.m_audioSource.clip = null;
		} else {
			super.showResult(msg);
		}
		

		NotificationCenter.getInstance().emitEvent("wheel_show_coffin", 0);
	}

	private enterFreeSpin(){
		AudioManager.getInstance().playMusic(this.m_specialBgmClip, true);
		const enterNode = instantiate(this.m_enterFreespinFab);
		enterNode.getComponent(Animation).on(Animation.EventType.FINISHED, ()=>{
			enterNode.destroy();
			const enterView = instantiate(this.m_enterSpecialFab);
			enterView.parent = this.node;
		}, this);
		enterNode.parent = this.node;
	}

	private exitSpecial() {
		SlotCommon.SlotConfig.WHEEL_CONFIGS = SlotCommon.SlotConfig.WHEEL_NORMAL_CONFIGS;
		this.m_isFree = false;

		this.node.getComponent(Animation).play("turn_normal");

		AudioManager.getInstance().playMusic(this.m_bgmClip, true);

		this.resetBonusItems();

		this.showResultBigWin(this.m_specialWinCount, this.m_specialWinMultiple);
		this.m_specialWinCount = 0;
		this.m_specialWinMultiple = 0;
		this.m_specialCount = 0;

		tween(this.m_lockAni.node).by(0.4, { position: v3(0, -500) }).call(() => {
			this.m_lockAni.node.active = false;
		}).start();
	}

	private exitFreeSpin(){
		const exitNode = instantiate(this.m_exitSpecialFab);
		exitNode.getComponent(Slot22ExitSpecialView).initView(this.m_specialWinCount, this.m_specialCount)
		exitNode.parent = this.node;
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
		SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
	}

	protected specialAutoSpin(time: number, isAuto: boolean = false) {
		SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
		if (SlotCommon.SlotConfig.IS_AUTO_SPIN || isAuto) {
			tween(this.node).delay(time + 0.5).call(() => {
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SHOW_SPIN_RESULT_COMPLETE);
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, 0);
				WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
			}).start();
		}
	}

	private bonusBatFly(startPos: Vec3, endPos: Vec3){
		for(let i=0; i<16; i++){
			const func = (dt: number)=>{
				tween(this.node).delay(dt).call(()=>{
					let batNode = this.m_flyBatPool.get();
					if (!batNode) {
						batNode = instantiate(this.m_flyBatFab);
					}
					batNode.scale = v3(2, 2, 1);
					batNode.getComponent(UIOpacity).opacity = 255;
					batNode.parent = this.m_bonusBatContent;
					batNode.worldPosition = startPos;
					tween(batNode).to(0.6, {worldPosition: endPos}).to(0.4, {scale: v3(12, 12, 1)}).start();
					tween(batNode.getComponent(UIOpacity)).delay(0.6).to(0.4, { opacity: 80 }).call(()=>{
						batNode.removeFromParent();
						this.m_flyBatPool.put(batNode);
					}).start();
				}).start();
			}
			func(i*0.1);
		}
	}

	onDestroy() {
		super.onDestroy();

		NotificationCenter.getInstance().offEvent("enter_special", this);
		NotificationCenter.getInstance().offEvent("start_special", this);
		NotificationCenter.getInstance().offEvent("exit_special", this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_LIST, this);
		NotificationCenter.getInstance().offEvent("wheel_show_coffin", this);
		NotificationCenter.getInstance().offEvent("show_slot22_spin_result", this);
		NotificationCenter.getInstance().offEvent("wheel_open_coffin", this);
		NotificationCenter.getInstance().offEvent("end_move_bonus_item", this);
	}
}
