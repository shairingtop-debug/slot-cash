
import { _decorator, Component, Node, instantiate, tween, v3, Animation, AudioClip, Tween } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot6WheelItem } from './Slot6WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot6Wheel
 * DateTime = Mon Dec 27 2021 18:52:32 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot6Wheel.ts
 * FileBasenameNoExtension = Slot6Wheel
 * URL = db://assets/Slots/slot6/script/Model/Slot6Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot6Wheel')
export class Slot6Wheel extends SlotWheel {
	@property(Node)
	private m_midWildLightNode: Node = null;

	@property(Node)
	private m_arrowNode: Node = null;

	@property(AudioClip)
	private m_offsetClip: AudioClip = null;

	private m_isLock: boolean = false;
	private m_moveOffset: number = 0;

	readonly m_specialNames: string[] = ["S7", "1x", "3x", "5x"];

	onLoad() {
		super.onLoad();
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot6WheelItem).setItem(name, true);
	}

	startRun(isReverse: boolean = false) {
		this.closeAllLight();
		if (this.m_isLock) {
			return;
		}
		super.startRun(isReverse);
	}

	setResultItems(index: number, isLock: boolean = false) {
		if (this.m_isLock) {
			this.m_isLock = isLock;
			this.m_midWildLightNode && (this.m_midWildLightNode.active = true);
			this.m_midWildLightNode.getComponent(Animation).play();
			tween(this.m_midWildLightNode).delay(0.6).call(() => {
				this.m_midWildLightNode && (this.m_midWildLightNode.active = false);
			}).start();
			return;
		}
		this.m_currItem && this.m_currItem.closeLight();
		this.m_isLock = isLock;
		Tween.stopAllByTarget(this.m_resultItemContent);
		this.m_resultItemContent.position = v3(0, 0, 0);
		const targetName = this.m_nameList[index];
		this.m_name = targetName;
		this.m_moveOffset = 0;
		if (targetName == "MidWild" || targetName == "1x" || targetName == "3x" || targetName == "5x") {
			this.m_moveOffset = Math.floor(Math.random()*3)-1;
		}
		index += this.m_moveOffset;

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
			let wheelItem: Slot6WheelItem = parent.getComponentInChildren(Slot6WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot6WheelItem);
				item.parent = parent;
			}
			wheelItem.setItem(name, false);
			if (i == index - this.m_moveOffset) {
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
		super.stopWheelRun();
		if (this.m_moveOffset == 0 && this.m_specialNames.indexOf(this.m_name) >= 0) {
			this.showSpecialLight();
		}
	}

	doOffset(): boolean{
		if(this.m_moveOffset == 0){
			return false;
		}
		const isUp = this.m_moveOffset < 0;
		this.m_moveOffset = 0;
		this.m_arrowNode.scale = v3(1, isUp ? 1 : -1, 1);
		this.m_arrowNode.active = true;
		tween(this.node).delay(1).call(()=>{
			AudioManager.getInstance().playSound(this.m_offsetClip);
			this.m_arrowNode.active = false;
			tween(this.m_resultItemContent).by(0.8, { position: v3(0, isUp ? 150 : -150) }, { easing: "elasticOut" }).start();
		}).start();
		return true;
	}

	showMidWildLight(){
		this.m_currItem && this.m_currItem.showLight();
	}

	showLowLight(){
		super.showLowLight();
		this.m_currItem.showLight();
	}

	showHighLight(){
		super.showHighLight();
		this.m_currItem.showLight();
	}

	closeAllLight(){
		super.closeAllLight();
		this.m_midWildLightNode && (this.m_midWildLightNode.active = false);
	}
}
