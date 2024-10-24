
import { _decorator, Component, Node, instantiate, Animation, AnimationState, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot5WheelItem } from './Slot5WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot5Wheel
 * DateTime = Mon Dec 27 2021 18:52:32 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot5Wheel.ts
 * FileBasenameNoExtension = Slot5Wheel
 * URL = db://assets/Slots/slot5/script/Model/Slot5Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot5Wheel')
export class Slot5Wheel extends SlotWheel {
	@property(Animation)
	private m_iceEffect: Animation = null;

	@property(Animation)
	private m_snowEffect: Animation = null;

	@property(AudioClip)
	private m_iceClip: AudioClip = null;

	@property(AudioClip)
	private m_iceBreakClip: AudioClip = null;

	private m_isLock: boolean = false;

	private m_lockedItem: Slot5WheelItem = null;
	readonly m_specialNames: string[] = ["2x", "5x", "10x", "100x", "Wild"];

	onLoad() {
		super.onLoad();
		this.m_iceEffect.on(Animation.EventType.STOP, (type: Animation.EventType, state: AnimationState)=>{
			if (state.name == "ice_break"){
				this.m_iceEffect.node.active = false;
			}
		}, this);
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot5WheelItem).setItem(name, true);
	}

	startRun(isReverse: boolean = false){
		this.m_currItem.closeLight();
		this.closeAllLight();
		if (this.m_isRunning || this.m_isLock){
			return;
		}
		super.startRun(isReverse);
	}

	getIsLocked(): boolean{
		return this.m_iceEffect.node.active;
	}

	setResultItems(index: number, isLock: boolean) {
		this.m_name = this.m_nameList[index];
		this.m_isLock = isLock;
		if (this.m_wheelIndex == 0 && this.m_iceEffect.node.active){
			return;
		}
		const count = this.m_nameList.length;
		const resultNodes = this.m_resultItemContent.children;
		for (let i = index - 2, j = 0; i < index + 3; i++, j++) {
			let tempIndex = i;
			if (tempIndex < 0) {
				tempIndex = count + tempIndex;
			} else if (tempIndex >= count) {
				tempIndex -= count;
			}
			const name = this.m_nameList[tempIndex];
			const parent = resultNodes[j];
			let wheelItem: Slot5WheelItem = parent.getComponentInChildren(Slot5WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot5WheelItem);
				item.parent = parent;
			}
			wheelItem.setItem(name, false);
			if(i == index){
				this.m_currItem = wheelItem;
				if(isLock){
					this.m_lockedItem = wheelItem;
				}
			}
		}
	}

	stopFrist(){
		if(this.m_iceEffect.node.active){
			this.stopWheelRun();
			NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this.m_wheelIndex + 1);
		} else {
			this.onRecvStopWheel(0);
		}
	}

	getIsWildType(): boolean{
		return this.m_specialNames.indexOf(this.m_name)>=0;
	}

	showIceEffect(){
		if (this.m_isLock && !this.m_iceEffect.node.active){
			AudioManager.getInstance().playSound(this.m_iceClip);
			this.m_iceEffect.node.active = true;
			const state: AnimationState = this.m_iceEffect.getState("ice");
			state && state.play();
			this.m_lockedItem && this.m_lockedItem.wildAni(true);
		}
	}

	closeEffect(){
		if (this.m_iceEffect.node.active){
			AudioManager.getInstance().playSound(this.m_iceBreakClip);
			const state: AnimationState = this.m_iceEffect.getState("ice_break");
			state && state.play();
			this.m_lockedItem && this.m_lockedItem.wildAni(false);
		}
		this.m_snowEffect.node.active = false;
		this.m_lockedItem = null;
	}

	showSnowEffect(){
		this.m_snowEffect.node.active = true;
	}

	showLowLight(){
		super.showLowLight();
		this.m_currItem.showLight();
	}

	showHighLight() {
		super.showHighLight();
		this.m_currItem.showLight();
	}

	protected showWish(){
		super.showWish();
		this.showSnowEffect();
	}

	protected closeWish(){
		super.closeWish();
		this.closeEffect();
	}


}
