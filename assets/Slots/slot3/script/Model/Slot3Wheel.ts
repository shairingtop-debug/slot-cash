
import { _decorator, Component, Node, instantiate, tween, v3, AudioClip, Tween, UITransform } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot3WheelItem } from './Slot3WheelItem';
import { Slot3SuperStack } from './Slot3SuperStack';
import { Slot3WinIconItem } from './Slot3WinIconItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot3Wheel
 * DateTime = Mon Dec 27 2021 18:52:32 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot3Wheel.ts
 * FileBasenameNoExtension = Slot3Wheel
 * URL = db://assets/Slots/slot3/script/Model/Slot3Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot3Wheel')
export class Slot3Wheel extends SlotWheel {
	@property(Slot3SuperStack)
	private m_superStack: Slot3SuperStack = null;

	@property(AudioClip)
	private m_offsetClip: AudioClip = null;

	@property(Slot3WinIconItem)
	private m_winItem: Slot3WinIconItem = null;

	private m_isWin: boolean = false;
	private m_moveOffset: number = 0;
	private m_isSingleMove: boolean = true;	//是否为按顺序播放滚轮移动效果
	private m_isAllSuperStack: boolean = false;			//三个滚轮是否都为SuperStack

	readonly m_specialNames: string[] = ["S7", "2x", "5x", "10x", "20x", "100x", "Wild"];
	readonly m_superStackNames: string[] = ["2x", "5x", "10x", "20x", "100x", "Wild"];
	readonly m_superStackZorder: number[] = [201, 202, 203, 204, 205, 200];

	onLoad() {
		super.onLoad();
		NotificationCenter.getInstance().onEvent("wheel_move_complete", (wheelIndex: number)=>{
			if(wheelIndex==this.m_wheelIndex){
				this.doOffset();
				return;
			}
			if (this.m_wheelIndex==2 && wheelIndex==3){
				NotificationCenter.getInstance().emitEvent("all_wheels_move_complete");
			}
		}, this);

		NotificationCenter.getInstance().onEvent("wheel_move_single", (wheelIndex: number) => {
			if (wheelIndex == this.m_wheelIndex) {
				this.doOffset();
				return;
			}
			if (this.m_wheelIndex == 2 && wheelIndex == 3) {
				NotificationCenter.getInstance().emitEvent("wheel_move_complete", 0);
			}
		}, this);
	}

	setIsAllSuperStack(isAll: boolean){
		this.m_isAllSuperStack = isAll;
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot3WheelItem).setItem(name, true);
	}

	startRun(isReverse: boolean = false) {
		this.closeAllLight();
		this.m_winItem.hideItem();
		super.startRun(isReverse);
	}

	setResultItems(index: number, isWin: boolean = false) {
		this.m_isWin = isWin;
		this.m_isSingleMove = true;
		this.m_resultItemContent.position = v3(0, 0, 0);
		const targetName = this.m_nameList[index];
		this.m_name = targetName;
		this.m_moveOffset = 0;
		if (this.m_superStackNames.indexOf(targetName)>=0) {
			const offset = this.findBlank(index);
			if (isWin) {
				this.m_moveOffset = offset;
				if (this.m_wheelIndex == 1 || (this.m_isAllSuperStack && this.m_wheelIndex == 2)) {
					this.m_moveOffset += offset > 0 ? -1 : 1;
				}
			} else {
				this.m_moveOffset = offset > 0 ? 1 : -1;
				if (this.m_wheelIndex == 1 && targetName=="Wild") {
					this.m_moveOffset = 0;
				}
			}
		}
		index += this.m_moveOffset;

		const count = this.m_nameList.length;
		for (let i = index - 7, j = 0; i < index + 8; i++, j++) {
			let tempIndex = i;
			if (tempIndex < 0) {
				tempIndex = count + tempIndex;
			} else if (tempIndex >= count) {
				tempIndex -= count;
			}
			const name = this.m_nameList[tempIndex];
			const parent = this.m_resultItemContent.getChildByName("result"+(j+1));
			let wheelItem: Slot3WheelItem = parent.getComponentInChildren(Slot3WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot3WheelItem);
				item.parent = parent;
			}
			const superStackIndex = this.m_superStackNames.indexOf(name);
			if (superStackIndex>=0){
				parent.getComponent(UITransform).priority = this.m_superStackZorder[superStackIndex];
			} else {
				parent.getComponent(UITransform).priority = 1;
			}
			wheelItem.setItem(name, false);
			if (i == index) {
				this.m_currItem = wheelItem;
			}
		}
		if (!this.m_isInit) {
			if (this.m_wheelIndex == 0) {
				tween(this.node).delay(SlotCommon.SlotConfig.AUTO_STOP_TIME).call(this.stopWheelRun.bind(this)).start();
			}
		}
		this.m_isInit = false;
	}

	protected stopWheelRun() {
		if (!this.m_isRunning) {
			return;
		}
		if (!this.m_isAllSuperStack || this.m_wheelIndex != 2){
			super.stopWheelRun();
			if (this.m_moveOffset == 0 && this.m_specialNames.indexOf(this.m_name) >= 0) {
				this.showSpecialLight();
			}
			return;
		}
		this.m_isRunning = false;
		this.closeWish();
		Tween.stopAllByTarget(this.node);
		Tween.stopAllByTarget(this.m_blurItemContent);
		this.m_blurItemContent.position = v3(0, this.m_blurTargetY);
		this.m_blurItemContent.active = false;
		this.m_resultItemContent.active = true;
		const isUp = this.m_moveOffset < 0;
		tween(this.m_resultItemContent).repeat(2, tween().by(0.6, { position: v3(0, (isUp ? 1 : -1) * 560) }).by(0.6, { position: v3(0, (isUp ? -1 : 1) * 560) })).call(() => {
			AudioManager.getInstance().playSound(this.m_stopClip);
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this.m_wheelIndex + 1);
		}).start();
	}

	doOffset() {
		if(!this.m_isWin){
			if (this.m_moveOffset == 0){
				NotificationCenter.getInstance().emitEvent("wheel_move_complete", this.m_wheelIndex + 1);
				return;
			} else {
				AudioManager.getInstance().playSound(this.m_offsetClip);
				const isUp = this.m_moveOffset < 0;
				tween(this.m_resultItemContent).by(0.2, { position: v3(0, isUp ? 80 : -80) }, { easing: "backIn" }).delay(0.4).call(() => {
					NotificationCenter.getInstance().emitEvent("wheel_move_complete", this.m_wheelIndex + 1);
				}).start();
			}
			return
		}

		const isUp = this.m_moveOffset < 0;
		if (this.m_moveOffset == 0) {
			if(!this.m_isAllSuperStack){
				NotificationCenter.getInstance().emitEvent("wheel_move_complete", this.m_wheelIndex + 1);
			} else {
				tween(this.m_resultItemContent).repeat(6, tween().by(0.1, { position: v3(0, 10) }).by(0.1, { position: v3(0, -5) })).by(0.1, {position: v3(0, -30)}).call(()=>{
					AudioManager.getInstance().playSound(this.m_offsetClip);
				}).delay(0.4).call(() => {
					NotificationCenter.getInstance().emitEvent("wheel_move_complete", this.m_wheelIndex + 1);
				}).start();
			}
			return;
		}

		if(!this.m_isAllSuperStack){
			let delayTime = 0;
			if (Math.abs(this.m_moveOffset)<4){
				delayTime = 1.2;
			}
			this.m_superStack.setAnimation(Math.abs(this.m_moveOffset), isUp);
			tween(this.m_resultItemContent).delay(delayTime).call(()=>{
				this.m_superStack.stopAnimation();
				AudioManager.getInstance().playSound(this.m_offsetClip);
			}).by(0.2, { position: v3(0, isUp ? 80 : -80)}, {easing: "backIn"}).delay(0.4).call(()=>{
				this.m_moveOffset += isUp ? 1 : -1;
				this.doOffset();
			}).start();
			return;
		}

		if(this.m_isSingleMove){
			this.m_isSingleMove = false;
			tween(this.m_resultItemContent).delay(0.4).call(() => {
				AudioManager.getInstance().playSound(this.m_offsetClip);
			}).by(0.2, { position: v3(0, isUp ? 80 : -80) }, { easing: "backIn" }).delay(0.4).call(() => {
				this.m_moveOffset += isUp ? 1 : -1;
				NotificationCenter.getInstance().emitEvent("wheel_move_single", this.m_wheelIndex + 1);
			}).start();
		} else {
			let delayTime = 0;
			if (Math.abs(this.m_moveOffset) < 4) {
				delayTime = 1.2;
			}
			this.m_superStack.setAnimation(Math.abs(this.m_moveOffset), isUp);
			tween(this.m_resultItemContent).delay(delayTime).call(() => {
				this.m_superStack.stopAnimation();
				AudioManager.getInstance().playSound(this.m_offsetClip);
			}).by(0.2, { position: v3(0, isUp ? 80 : -80) }, { easing: "backIn" }).delay(0.4).call(() => {
				this.m_moveOffset += isUp ? 1 : -1;
				this.doOffset();
			}).start();
		}
	}

	private setResultIconBlack(){
		for(let i=0, count=this.m_resultItemContent.children.length; i<count; i++){
			const iconNode = this.m_resultItemContent.children[i].children[0];
			if(iconNode){
				iconNode.getComponent(Slot3WheelItem).setBlack();
			}
		}
	}

	showLowLight() {
		super.showLowLight();
		if(this.m_superStackNames.indexOf(this.m_name)>=0){
			this.m_winItem.showItem(this.m_name);
			this.setResultIconBlack();
		} else {
			this.m_currItem.showLight();
		}
	}

	showHighLight() {
		super.showHighLight();
		if (this.m_superStackNames.indexOf(this.m_name) >= 0) {
			this.m_winItem.showItem(this.m_name);
			this.setResultIconBlack();
		} else {
			this.m_currItem.showLight();
		}
	}

	private findBlank(index: number): number{
		let offsetUp = 0, offsetDown = 0, offset = 0;
		let tempIndex = index;
		while (tempIndex>=0){
			tempIndex--;
			offsetUp--;
			if (this.m_nameList[tempIndex] == "Blank"){
				break;
			}
		}
		tempIndex = index;
		while (tempIndex<this.m_nameList.length) {
			tempIndex++
			offsetDown++;
			if (this.m_nameList[tempIndex] == "Blank") {
				break;
			}
		}
		offset = Math.abs(offsetUp) > Math.abs(offsetDown) ? offsetDown : offsetUp;
		return offset;
	}

	onDestroy(){
		super.onDestroy();
		NotificationCenter.getInstance().offEvent("wheel_move_complete", this);
		NotificationCenter.getInstance().offEvent("wheel_move_single", this);
	}
}
