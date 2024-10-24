
import { _decorator, Component, Node, Prefab, instantiate, Vec3, tween, Tween, UITransform, AudioClip, AudioSource, Animation, Material, Sprite, dynamicAtlasManager } from 'cc';
import { AudioManager } from '../Controller/AudioManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { SlotCommon } from '../Controller/SlotCommon';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotWheel
 * DateTime = Tue Dec 28 2021 10:03:10 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotWheel.ts
 * FileBasenameNoExtension = SlotWheel
 * URL = db://assets/Main/script/Model/SlotWheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

const ITEM_HEIGHT: number = 240;
const BLANK_HEIGHT: number = 40;
 
@ccclass('SlotWheel')
export abstract class SlotWheel extends Component {
	@property(Prefab)
	protected m_wheelItemPrefab: Prefab = null;

	@property(Node)
	protected m_blurItemContent: Node = null;

	@property(Node)
	protected m_resultItemContent: Node = null;

	@property(AudioSource)
	protected m_audioSource: AudioSource = null;

	@property(AudioClip)
	protected m_stopClip: AudioClip = null;

	@property(AudioClip)
	protected m_wishClip: AudioClip = null;

	@property(AudioClip)
	protected m_specialClip: AudioClip = null;

	private m_specialLightAni: Animation = null;

	protected m_name: string = "";

	protected m_currItem: any = null;

	protected m_wheelIndex: number = 0;				//当前滚轮的序号
	protected m_isInit: boolean = true;				//是否为初始化滚轮, init刚进去机台时的状态

	protected m_nameList: string[] = null;			//滚轮所有图标名称的列表
	protected m_blurItemArr: Node[] = [];				//滚轮所有虚化图标节点的列表
	protected m_downY: number = 0;					//滚轮排列最下方下个位置的y坐标
	protected m_upY: number = 0;						//滚轮排列最上方下个位置的y坐标

	protected m_isRunning: boolean = false;			//当前滚轮是否在运动中
	protected m_isReverse: boolean = false;			//是否反向滚动
	protected m_blurTargetY: number = 0;				//虚化图标滚动位置的y坐标记录

	protected abstract setResultItems(index: number, args?: any);
	protected abstract setItemIcon(item: Node, name: string);

	private m_isWish: boolean = false;
	protected m_rectMaterial: Material = null;

	onLoad() {
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this.onRecvStopWheel.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT, this.stopWheelRun.bind(this), this);
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, this.startRun.bind(this), this);

		const maskNode = this.node.getChildByName("mask");
		if(maskNode){
			const specialLightNode = maskNode.getChildByName("specialLight");
			this.m_specialLightAni = specialLightNode ? specialLightNode.getComponent(Animation) : null;
		}

		const wheelRect = this.node.getChildByName("wheel_rect");
		if(wheelRect){
			this.m_rectMaterial = wheelRect.getComponent(Sprite).customMaterial;
			dynamicAtlasManager.enabled = false;
		}
		
		this.m_rectMaterial && this.m_rectMaterial.setProperty("lightType", 0);

		if(this.m_specialLightAni){
			this.m_specialLightAni.on(Animation.EventType.STOP, ()=>{
				this.m_specialLightAni.node.active = false;
			})
		}
	}

	setIsWish(isWish: boolean) {
		this.m_isWish = isWish;
	}

	public getNameByItemIndex(itemindex : number) {
		return this.m_nameList[itemindex];
	}

	protected onRecvStopWheel(index: number) {
		if (index == this.m_wheelIndex) {
			let stopTime = SlotCommon.SlotConfig.AUTO_STOP_TIME;
			if (this.m_isWish) {
				this.showWish();
				stopTime = SlotCommon.SlotConfig.WISH_STOP_TIME;
			}
			if (this.m_isRunning) {
				tween(this.node).delay(stopTime).call(this.stopWheelRun.bind(this)).start();
			} else {
				NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this.m_wheelIndex + 1);
			}
		}
	}

	//获取的滚轮的编号
	public get wheelIndex() {
		return this.m_wheelIndex;
	}

	initReels(index: number, names: string[]) {
		this.m_wheelIndex = index;
		this.m_nameList = names;
		const count = names.length;
		for (let i = 0; i < count; i++) {
			const name = names[i];
			const isBlank: boolean = name == "Blank";
			let height: number = isBlank?BLANK_HEIGHT:ITEM_HEIGHT;
			if (i == 0) {
				this.setResultItems(isBlank?1:0);
			}
			const item = instantiate(this.m_wheelItemPrefab);
			item.position = new Vec3(0, this.m_downY - height * 0.5);
			item.parent = this.m_blurItemContent;
			item.getComponent(UITransform).height = height;
			this.setItemIcon(item, name);
			this.m_blurItemArr.push(item);
			this.m_downY -= height;
		}
		this.m_blurItemContent.position = new Vec3(0, this.m_blurItemContent.position.y + 500);	//高度任意增加一个数，为了保证滚轮上下都有图标
	}

	startRun(isReverse: boolean = false) {
		if (this.m_isRunning) {
			return;
		}
		this.closeAllLight();
		this.m_isReverse = isReverse;
		this.m_isRunning = true;
		this.m_resultItemContent.active = false;
		this.m_blurItemContent.active = true;
		this.wheelRun(isReverse);
	}

	private wheelRun(isReverse: boolean) {
		let offset: number = 0;
		if (!isReverse) {
			const tempItem = this.m_blurItemArr.pop();
			const height = tempItem.getComponent(UITransform).height;
			tempItem.position = new Vec3(0, this.m_upY + height * 0.5);
			this.m_blurItemArr.unshift(tempItem);
			this.m_upY += height;
			offset = -height;
		} else {
			const tempItem = this.m_blurItemArr.shift();
			const height = tempItem.getComponent(UITransform).height;
			tempItem.position = new Vec3(0, this.m_downY - height * 0.5);
			this.m_blurItemArr.push(tempItem);
			this.m_downY -= height;
			offset = height;
		}
		const speed = Math.abs(offset) / 200 * SlotCommon.SlotConfig.WHEEL_SPEED;
		this.m_blurTargetY = this.m_blurItemContent.position.y + offset;
		tween(this.m_blurItemContent).to(speed, { position: new Vec3(0, this.m_blurTargetY) }).call(() => {
			this.wheelRun(isReverse);
		}).start();
	}

	protected stopWheelRun() {
		if (!this.m_isRunning) {
			return;
		}
		if(this.m_isWish){
			this.closeWish();
		}
		AudioManager.getInstance().playSound(this.m_stopClip);
		this.m_isRunning = false;
		Tween.stopAllByTarget(this.node);
		Tween.stopAllByTarget(this.m_blurItemContent);
		this.m_blurItemContent.position = new Vec3(0, this.m_blurTargetY);
		this.m_blurItemContent.active = false;
		this.m_resultItemContent.active = true;
		if (this.m_isReverse) {
			tween(this.m_resultItemContent)
				.by(0.1, { position: new Vec3(0, -20) })
				.by(0.1, { position: new Vec3(0, 20) })
				.call(()=>{
					this.onWheelRunStoped();
				})
				.start();
		} else {
			tween(this.m_resultItemContent)
				.by(0.1, { position: new Vec3(0, 20) })
				.by(0.1, { position: new Vec3(0, -20) })
				.call(()=>{
					this.onWheelRunStoped();
				})
				.start();
		}
		NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this.m_wheelIndex + 1);
	}

	protected onWheelRunStoped() {
		this.node.emit(SlotWheel.Event_wheel_stop,this);
	}

	protected showWish(){
		AudioManager.getInstance().playMusic(this.m_wishClip, true, this.m_audioSource);
		this.m_rectMaterial && this.m_rectMaterial.setProperty("lightType", 2);
	}

	protected closeWish(){
		AudioManager.getInstance().stopMusic(this.m_audioSource);
		this.m_audioSource.clip = null;
		this.m_rectMaterial && this.m_rectMaterial.setProperty("lightType", 0);
	}

	showLowLight() {
		this.m_rectMaterial && this.m_rectMaterial.setProperty("lightType", 1);
	}

	showHighLight() {
		this.m_rectMaterial && this.m_rectMaterial.setProperty("lightType", 1);
	}

	protected showSpecialLight() {
		if(this.m_wheelIndex == 2){
			return;
		}
		AudioManager.getInstance().playSound(this.m_specialClip);
		if (this.m_specialLightAni){
			this.m_specialLightAni.node.active = true;
			this.m_specialLightAni.play();
		}
	}

	closeAllLight() {
		this.m_rectMaterial && this.m_rectMaterial.setProperty("lightType", 0);
		this.m_specialLightAni && (this.m_specialLightAni.node.active = false);
	}

	onDestroy() {
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_WHEEL, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.START_SLOT, this);
	}
}
export namespace SlotWheel {
	export const Event_wheel_stop = "event_wheel_stop";
}