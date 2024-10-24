import { _decorator, Component, Node, v3, Vec3, UITransform, EventTouch, Tween, tween } from 'cc';
import { List3DViewItem } from './List3DViewItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = List3DView
 * DateTime = Tue Apr 19 2022 11:41:21 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = List3DView.ts
 * FileBasenameNoExtension = List3DView
 * URL = db://assets/Main/script/Model/List3DView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
const CALC_A: number = 1;
const ANIMATION_DURATION: number = 0.3;
const MENU_SCALE: number = 0.6;
const ITEM_SIZE_SCALE: number = 0.25;
 
@ccclass('List3DView')
export class List3DView extends Component {
	@property(Node)
	private m_content: Node = null;

	private m_index: number = 0;
	private m_touchStartIndex: number = 0;
	private m_currItem: Node = null;

	private m_items: Node[] = [];

	private onTouch(){
		const touchNode = this.m_content.parent;
		touchNode.on(Node.EventType.TOUCH_START, this.onTouchStart.bind(this), this, true);
		touchNode.on(Node.EventType.TOUCH_MOVE, this.onTouchMoved.bind(this), this, true);
		touchNode.on(Node.EventType.TOUCH_END, this.onTouchEnded.bind(this), this, true);
		touchNode.on(Node.EventType.TOUCH_CANCEL, this.onTouchCancel.bind(this), this, true);
	}

	start(){
		// const pages = this.m_content.children;
		// for (let i = 0, count = pages.length; i<count; i++){
		// 	this.m_items.push(pages[i]);
		// }
		// this.updatePosition();
		this.onTouch();
	}

	public addItem(item: Node) {
		item.position = Vec3.ZERO;
		item.parent = this.m_content;
		this.m_items.push(item);
		this.updatePositionWithAnimation();
		return;
	}

	public addItems(items: Node[]){
		const count = items.length;
		let maxIndex = count / 2;
		let minIndex = -maxIndex;
		if (count % 2 != 0) {
			maxIndex = Math.ceil(maxIndex);
			minIndex = -maxIndex + 1;
		}
		this.setIndex(Math.abs(minIndex));
		for (let i = minIndex; i < maxIndex; i++) {
			let index = i;
			if (index < 0) {
				index += count;
			}
			const item = items[index];
			item.parent = this.m_content;
			this.m_items.push(item);
		}
		this.updatePositionWithAnimation();
	}

	private updatePosition() {
		const contentSize = this.m_content.getComponent(UITransform).contentSize;
		for (let i = 0, count = this.m_items.length; i < count; i++) {
			const item = this.m_items[i];
			Tween.stopAllByTarget(item);	//先停止所有可能存在的动作
			const x = this.calcFunction(i - this.m_index, contentSize.width * 0.5);
			item.position = v3(x, 0);
			item.getComponent(UITransform).priority = -Math.abs((i - this.m_index) * 100);
			const scale = 1 - Math.abs(this.calcFunction(i - this.m_index, MENU_SCALE));
			item.scale = v3(scale, scale, 1);
		}
	}

	private updatePositionWithAnimation() {
		const contentSize = this.m_content.getComponent(UITransform).contentSize;
		for (let i = 0, count=this.m_items.length; i < count; i++){
			const item = this.m_items[i];
			Tween.stopAllByTarget(item);	//先停止所有可能存在的动作
			item.getComponent(UITransform).priority = -Math.abs((i - this.m_index) * 100);
			const x = this.calcFunction(i - this.m_index, contentSize.width*0.5);
			const scale = 1-Math.abs(this.calcFunction(i - this.m_index, MENU_SCALE));
			tween(item).to(ANIMATION_DURATION, { position: v3(x, 0), scale: v3(scale, scale, 1)}).call(()=>{
				this.m_currItem = this.getCurrentItem();
				if (this.m_currItem){
					const currItem = this.m_currItem.getComponent(List3DViewItem);
					currItem && currItem.setIsCurrItem(true);
				}
			}).start();
		}
	}

	private setIndex(index: number) {
		this.m_index = index;
	}

	private getCurrentItem(): Node{
		if (this.m_items.length == 0)
			return null;
		return this.m_items[this.m_index];
	}

	private calcFunction(index: number, width: number): number{
		return width * index / (Math.abs(index) + CALC_A);
	}

	private onTouchStart(event: EventTouch){
		this.m_touchStartIndex = this.m_index;
		//先停止所有可能存在的动作
		for (let i = 0, count = this.m_items.length; i < count; i++) {
			const item = this.m_items[i];
			Tween.stopAllByTarget(item);
		}
		if(this.m_currItem){
			const currItem = this.m_currItem.getComponent(List3DViewItem);
			currItem && currItem.setIsCurrItem(false);
		}
	}

	private onTouchMoved(event: EventTouch){
		const xDelta = event.getDelta().x;
		const contentSize = this.m_content.getComponent(UITransform).contentSize;
		this.m_index -= xDelta / (contentSize.width * ITEM_SIZE_SCALE);
		this.updatePosition();
	}

	private onTouchEnded(event: EventTouch){
		const contentSize = this.m_content.getComponent(UITransform).contentSize;
		const xDelta = event.getLocation().x - event.getStartLocation().x;
		this.rectify(xDelta > 0);
		if (Math.abs(xDelta) < contentSize.width / 24 && this.m_currItem){
			const currItem = this.m_currItem.getComponent(List3DViewItem);
			currItem && currItem.setIsCurrItem(true);
		}
		this.updatePositionWithAnimation();
	}

	private onTouchCancel(event: EventTouch){
		this.m_index = this.m_touchStartIndex;
		this.updatePositionWithAnimation();
	}

	private rectify(forward: boolean) {
		let index = this.m_index;
		if (index < 0)
			index = 0;
		if (index > this.m_items.length - 1)
			index = this.m_items.length - 1;
		if (forward) {
			index = index + 0.4;
		}
		else
			index = index + 0.6;
		this.setIndex(Math.floor(index));
	}
}
