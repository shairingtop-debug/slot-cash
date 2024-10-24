
import { _decorator, Component, Node, instantiate, AudioClip,Animation } from 'cc';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot16WheelItem } from './Slot16WheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot16Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot16Wheel.ts
 * FileBasenameNoExtension = Slot16Wheel
 * URL = db://assets/Slots/slot16/script/Model/Slot16Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

 
@ccclass('Slot16Wheel')
export class Slot16Wheel extends SlotWheel {
	private m_isX2: boolean = false;

	private _curResultIndex : number = -1;

	@property({
		type : AudioClip,
		displayName : "停止音效"
	})
	private _auidoclip_stop : AudioClip;

	@property({
		type : Animation,
		displayName : "扫光效果"
	})
	private animation_movelight : Animation;

    onLoad(){
		super.onLoad();
		if(this.animation_movelight){
			this.animation_movelight.node.active = false;
		}
	}

	onDestroy(){
		super.onDestroy();
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot16WheelItem).setItem(name, true);
	}

	startRun(isReverse: boolean = false) {
		super.startRun(isReverse);
	}

	setResultItems(index: number, isX2: boolean = false) {
		this.m_isX2 = isX2;
		this._curResultIndex = index;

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
			let wheelItem: Slot16WheelItem = parent.getComponentInChildren(Slot16WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot16WheelItem);
				item.parent = parent;
			}
			wheelItem.setItem(name, false);
			wheelItem.indexInList = i;
		}
		if (!this.m_isInit) {
			if (this.m_wheelIndex == 0) {
				this.scheduleOnce(this.stopWheelRun.bind(this), SlotCommon.SlotConfig.AUTO_STOP_TIME);
			}
		}
		this.m_isInit = false;
	}

	//获得当前的结果图标
	getCurResultItem() : Slot16WheelItem | null {
		if(this._curResultIndex > -1) {
			const resultNodes = this.m_resultItemContent.children;
			for (const node of resultNodes) {
				let wheelItem: Slot16WheelItem = node.getComponentInChildren(Slot16WheelItem);
				if(wheelItem) {
					if(this._curResultIndex === wheelItem.indexInList) {
						return wheelItem;
					}
				}
			}
		}
		return null;
	}
	//获取可见的item
	getVisibleItems() : Slot16WheelItem[] {
		const items : Slot16WheelItem[] = [];
		for(let index = 0; index < this.m_resultItemContent.children.length; index++) {
			if(index >= 1 && index < 4) { //1 2 3是可见的，中间的三个
				let wheelItem: Slot16WheelItem = this.m_resultItemContent.children[index].getComponentInChildren(Slot16WheelItem);
				if(wheelItem) {
					items.push(wheelItem);
				}	
			}
		}
		return items;
	}

	public haveBonus() {
		const items = this.getVisibleItems();
		let haveBonus = false;
		for(let item of items) {
			if(item.isBonus) {
				haveBonus = true;
			}
		}

		return haveBonus;
	}
	

	protected onRecvStopWheel(index: number) {
		if(this.m_isX2){
			if (index == this.m_wheelIndex) {
				if (this.m_isRunning) {
					this.scheduleOnce(this.stopWheelRun.bind(this), SlotCommon.SlotConfig.AUTO_STOP_TIME);
				} else {
					NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this.m_wheelIndex + 1);
				}
				this.m_isX2 = false;
			}
		} else {
			super.onRecvStopWheel(index);
		}
	}

	protected showWish() {
		super.showWish();
		if(this.animation_movelight) {
			this.animation_movelight.node.active = true;
			this.animation_movelight.play();
		}
	}

	protected closeWish(){
		super.closeWish();
		if(this.animation_movelight) {
			this.animation_movelight.stop();
			this.animation_movelight.node.active = false;
		}
	}
}
