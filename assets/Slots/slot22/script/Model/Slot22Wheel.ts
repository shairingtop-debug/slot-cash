
import { _decorator, Component, Node, instantiate, tween, AudioClip, Sprite, SpriteFrame } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot22WheelItem } from './Slot22WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot22Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot22Wheel.ts
 * FileBasenameNoExtension = Slot22Wheel
 * URL = db://assets/Slots/slot22/script/Model/Slot22Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot22Wheel')
export class Slot22Wheel extends SlotWheel {
	readonly m_specialNames: string[] = ["Coffin", "Bonus"];

	@property(AudioClip)
	protected m_bonusClip: AudioClip = null;

	@property(Sprite)
	private m_wheelBg: Sprite = null;

	@property(SpriteFrame)
	private m_wheelBgFrames: SpriteFrame[] = [];

	@property(Node)
	private m_wishNode: Node = null;

	@property(Node)
	private m_wishNode2: Node = null;

	@property(AudioClip)
	private m_allWishClips: AudioClip[] = [];

	@property(AudioClip)
	private m_winLineClips: AudioClip[] = [];

	@property(AudioClip)
	private m_wildClip: AudioClip = null;

	@property(AudioClip)
	private m_coffinClip: AudioClip = null;

	private m_tempBgFrame: SpriteFrame = null;
	private m_currItems: {name: string, item: Slot22WheelItem, index: number}[] = [];
	private m_winLines: number[][] = null;
	private m_isSpecial: boolean = false;

	onLoad() {
		super.onLoad();
		NotificationCenter.getInstance().onEvent("wheel_show_coffin", this.showCoffinAni.bind(this), this);
		NotificationCenter.getInstance().onEvent("wheel_item_show_win", this.showWinAni.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, (msg: SlotCommon.SPIN_RESULT_DATA)=>{
			this.m_isSpecial = msg.enter_special;
			this.m_winLines = msg.winLines;
		}, this);
	}

	private showCoffinAni(wheelIndex: number){
		if(wheelIndex != this.m_wheelIndex){
			return;
		}
		let hasCoffin: boolean = false;
		for(let item of this.m_currItems){
			if (item.name == "Coffin"){
				hasCoffin = true;
				const coffinItem = item.item;
				coffinItem.showAni(wheelIndex);
			}
		}

		if(!hasCoffin){
			if (this.m_wheelIndex == 2) {
				NotificationCenter.getInstance().emitEvent("wheel_item_show_win");
			}
			NotificationCenter.getInstance().emitEvent("wheel_show_coffin", wheelIndex + 1);
		}
	}

	private getCurrItemWithName(name: string): Slot22WheelItem{
		for (let item of this.m_currItems) {
			if (item.name == name) {
				return item.item;
			}
		}
		return null;
	}

	private getCurrItemWithIndex(index: number): Slot22WheelItem {
		for (let item of this.m_currItems) {
			if (item.index == index) {
				return item.item;
			}
		}
		return null;
	}

	private showWinAni(){
		SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
		let hasBonus: boolean = this.getCurrItemWithName("Bonus")==null?false: true;
		if (this.m_wheelIndex == 2 && !hasBonus){
			NotificationCenter.getInstance().emitEvent("show_slot22_spin_result");
		}
		const winIndexs: number[][] = this.m_winLines;
		if (winIndexs && winIndexs.length != 0){
			let index = 0;
			for (let line of winIndexs) {
				const itemIndex = line[this.m_wheelIndex];
				const itemName = this.m_nameList[itemIndex];
				const item = this.getCurrItemWithIndex(itemIndex);
				const func = (lineIndex: number, item: Slot22WheelItem) => {
					item && item.showWinLight(lineIndex, winIndexs.length);
				}
				this.m_specialNames.indexOf(itemName)<0 && func(index, item);
				index++;
			}
			tween(this.node).delay(index).call(() => {
				const bonusItem = this.getCurrItemWithName("Bonus");
				bonusItem && bonusItem.showWinLight(0, winIndexs.length);
			}).start();
			let winClipIndex = winIndexs.length;
			winClipIndex > 3 && (winClipIndex=3);
			AudioManager.getInstance().playSound(this.m_winLineClips[winClipIndex], this.m_audioSource);
		} else {
			const bonusItem = this.getCurrItemWithName("Bonus");
			bonusItem && bonusItem.showWinLight(0, winIndexs.length);
		}
	}

	onDestroy() {
		super.onDestroy();
		NotificationCenter.getInstance().offEvent("wheel_show_coffin", this);
		NotificationCenter.getInstance().offEvent("wheel_item_show_win", this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, this);
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot22WheelItem).setItem(name, true);
	}

	setResultItems(index: number, isWish: boolean = false) {
		this.m_currItems = [];
		this.m_nameList = SlotCommon.SlotConfig.WHEEL_CONFIGS[this.m_wheelIndex];
		this.setIsWish(isWish);
		const targetName = this.m_nameList[index];
		this.m_name = targetName;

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
			let wheelItem: Slot22WheelItem = parent.getComponentInChildren(Slot22WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot22WheelItem);
				item.parent = parent;
			}
			wheelItem.setItem(name, false);
			if (Math.abs(i-index)<2) {
				this.m_currItems.push({ name: name, item: wheelItem, index: tempIndex});
			}
		}
		if (!this.m_isInit) {
			if (this.m_wheelIndex == 0) {
				let stopTime = SlotCommon.SlotConfig.AUTO_STOP_TIME;
				if (isWish) {
					this.showWish();
					stopTime = SlotCommon.SlotConfig.WISH_STOP_TIME;
				}
				tween(this.node).delay(stopTime).call(this.stopWheelRun.bind(this)).start();
			}
		}
		this.m_isInit = false;
	}

	protected stopWheelRun() {
		if (!this.m_isRunning) {
			return;
		}
		super.stopWheelRun();
		this.m_wishNode.active = false;
		this.m_wheelBg.spriteFrame = this.m_tempBgFrame;
		if(this.m_wheelIndex == 2){
			this.m_wishNode2.active = false;
		}
		for (let item of this.m_currItems){
			if (item.name == "Wild"){
				const wildItem = item.item;
				wildItem.showStopAni();
				AudioManager.getInstance().playSound(this.m_wildClip, this.m_audioSource);
			}

			if (item.name == "Bonus") {
				AudioManager.getInstance().playSound(this.m_bonusClip, this.m_audioSource);
			}
		}
	}

	protected showWish(){
		// super.showWish();
		if(SlotCommon.SlotConfig.WISH_STOP_TIME == 3){
			AudioManager.getInstance().playMusic(this.m_wishClip, true, this.m_audioSource);
		} else {
			const index = Math.floor(Math.random() * 3);
			AudioManager.getInstance().playMusic(this.m_allWishClips[index], true, this.m_audioSource);
		}
		this.m_tempBgFrame = this.m_wheelBg.spriteFrame;
		this.m_wheelBg.spriteFrame = this.m_wheelBgFrames[1];
		this.m_wishNode.active = true;
		this.m_wishNode2.position = this.node.position;
		this.m_wishNode2.active = true;
	}

	protected closeWish(){
		super.closeWish();
		this.m_wheelBg.spriteFrame = this.m_tempBgFrame;
		this.m_wishNode.active = false;
		this.m_wishNode2.position = this.node.position;
		this.m_wishNode2.active = false;
	}
}
