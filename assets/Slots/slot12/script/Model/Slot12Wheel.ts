
import { Animation, Color, instantiate, Node, Sprite, SpriteFrame, tween, Tween, Vec3, _decorator, log, assert, AnimationState, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { SlotWheel } from '../../../../Main/script/Model/SlotWheel';
import { Slot12WheelItem } from './Slot12WheelItem';
const { ccclass, property, type } = _decorator;

/**
 * Predefined variables
 * Name = Slot12Wheel
 * DateTime = Fri Dec 17 2021 17:02:53 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot12Wheel.ts
 * FileBasenameNoExtension = Slot12Wheel
 * URL = db://assets/Slots/slot12/script/Model/Slot12Wheel.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

export enum EdgeEffectType {
	none = 0,
	noraml = 1,
	lock = 2,
	wish = 3,
}
 
@ccclass('Slot12Wheel')
export class Slot12Wheel extends SlotWheel {
	private m_isX2: boolean = false;

	private m_curEdgeEffectType = EdgeEffectType.none;

	//是否在锁定状态
	private _islocking = false;

	@property({
		type : Node,
		group: {name:"闪电特效",id:"1"},
		displayName: "左",
		displayOrder: 6
	})
	private effect_shandian_left : Node;

	@property({
		type : Node,
		group: {name:"闪电特效",id:"1"},
		displayName: "左",
		displayOrder: 6
	})
	private effect_shandian_right : Node;

	@property({
		type: Node,
		group: "两边灯特效",
		displayName: "左边"
	})
	private left_light : Node;
	@property({
		type: Node,
		group: "两边灯特效",
		displayName: "左边"
	})
	private right_light : Node;

	@property({
		type : Animation,
		group: {name: "边框特效",id:"2"},
		displayName: "流光特效",
		displayOrder: 5
	})
	private effect_edge : Animation;

	@property({
		type : Animation,
		displayName: "上下扫光特效",
	})
	private effect_movelightupdown : Animation;

	@property({
		type : Sprite,
		displayName: "背景精灵",
		displayOrder: 7
	})
	private bg_sprite : Sprite

	@property({
		type : Sprite,
		displayName: "上面灯精灵",
		displayOrder: 7
	})
	private bg_uplight : Sprite

	@property({
		type : SpriteFrame,
		group:{name:"绿色背景图", id:"3"},
		displayName: "背景",
		displayOrder: 8
	})
	private bg_green : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"绿色背景图", id:"3"},
		displayName: "灯",
		displayOrder: 8
	})
	private light_green : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"黄色背景图", id:"3"},
		displayName: "背景",
		displayOrder: 8
	})
	private bg_yellow : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"黄色背景图", id:"3"},
		displayName: "灯",
		displayOrder: 8
	})
	private light_yellow : SpriteFrame;

	@property({
		type : SpriteFrame,
		group:{name:"紫色背景图", id:"3"},
		displayName: "背景",
		displayOrder: 8
	})
	private bg_purple : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"紫色背景图", id:"3"},
		displayName: "灯",
		displayOrder: 8
	})
	private light_purple : SpriteFrame;

	@property({
		type : SpriteFrame,
		group:{name:"蓝色背景图", id:"3"},
		displayName: "背景",
		displayOrder: 8
	})
	private bg_blue : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"蓝色背景图", id:"3"},
		displayName: "灯",
		displayOrder: 8
	})
	private light_blue : SpriteFrame;

	@property({
		type : SpriteFrame,
		group:{name:"淡蓝背景图", id:"3"},
		displayName: "背景",
		displayOrder: 8
	})
	private bg_lblue : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"深蓝背景图", id:"3"},
		displayName: "背景",
		displayOrder: 8
	})
	private bg_hblue : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"深紫背景图", id:"3"},
		displayName: "背景",
		displayOrder: 8
	})
	private bg_hpurple : SpriteFrame;

	@property({
		type : AudioClip,
		group : {name:"wish音效",id:"wishaudios"},
		displayName:"钻石wish"
	})
	private audiocli_wish_diamond : AudioClip;
	@property({
		type : AudioClip,
		group : {name:"wish音效",id:"wishaudios"},
		displayName:"奖励wish"
	})
	private audioclip_wish_bonus : AudioClip;

	private _curResultIndex : number = -1; //虽然肯定是中间的那个，但这里还是保存下，防止逻辑默认更改
	private _req_locking = false; //请求锁定滚轮,在结果返回时立即设置，但在滚轮停止才会处理
	private _req_unlocking = false;//请求结算滚轮,在结果返回时立即设置，但在滚轮停止才会处理

    onLoad(){
		super.onLoad();

		this.effect_shandian_left.active = false;
		this.effect_shandian_right.active = false;

		this.left_light.active = false;
		this.right_light.active = false;

		this.bg_uplight.node.active = false;

		if(this.effect_movelightupdown) {
			this.effect_movelightupdown.node.active = false;
		}
	}

	start(){
		super.start?.call(this);

		this.effect_edge.play("hide");
	}

	onDestroy(){
		super.onDestroy();

		Tween.stopAllByTarget(this._lightBlinkColor);
	}

	protected setItemIcon(item: Node, name: string) {
		item.getComponent(Slot12WheelItem).setItem(name, true);
	}

	startRun(isReverse: boolean = false) {
		if (this.m_isRunning) {
			return;
		}
		if(this._islocking) {
			return;
		}

		super.startRun(isReverse);
	}

	//中了bonus
	public get hitBonus() : boolean {
		return this.getCurResultItem().isBonus;
	}
	//中了加倍
	public get hitDiamond() : boolean {
		return this.getCurResultItem().isDiamond;
	}

	//滚动完全停止后触发
	protected onWheelRunStoped() { //override
		super.onWheelRunStoped();

		let curWhellItem = this.getCurResultItem() as Slot12WheelItem;
		let curItemType = curWhellItem.curType;

		if(curItemType === "Wild" 
			|| curItemType === "2x"
			|| curItemType === "5x"
			|| curItemType === "10x"
			|| curItemType === "100x"
			|| curItemType === "Bonus"
			){
				//播放辉光效果
				this.playRollLight();
		}

		if(curItemType === "Wild" 
			|| curItemType === "2x"
			|| curItemType === "5x"
			|| curItemType === "10x"
			|| curItemType === "100x"
			){
				//钻石转动效果
				curWhellItem.hintEffect();
		}

		assert(!(this._req_locking && this._req_unlocking)) //不能同时出现
		if(this._req_locking) {
			this._req_locking = false;
			this.lockWheel();
		}

		if(this._req_unlocking) {
			this._req_unlocking = false;
			this.unlockWheel();
		}

	}

	setResultItems(index: number, isX2: boolean = false) {
		this.m_isX2 = isX2;
		this._curResultIndex = index;

		this._req_locking = false;
		this._req_unlocking = false;
		this._islocking = false;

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
			let wheelItem: Slot12WheelItem = parent.getComponentInChildren(Slot12WheelItem);
			if (!wheelItem) {
				const item = instantiate(this.m_wheelItemPrefab);
				wheelItem = item.getComponent(Slot12WheelItem);
				item.parent = parent;
			}
			wheelItem.setItem(name, false);
			wheelItem.indexInList = i; //设置图标index
		}
		if (!this.m_isInit) {
			if (this.m_wheelIndex == 0) { //只有第一个
				this.scheduleOnce(this.stopWheelRun.bind(this), SlotCommon.SlotConfig.AUTO_STOP_TIME);
			}
		}
		this.m_isInit = false;
	}

	//获得当前的结果图标
	getCurResultItem() : Slot12WheelItem | null {
		if(this._curResultIndex > -1) {
			const resultNodes = this.m_resultItemContent.children;
			for (const node of resultNodes) {
				let wheelItem: Slot12WheelItem = node.getComponentInChildren(Slot12WheelItem);
				if(wheelItem) {
					if(this._curResultIndex === wheelItem.indexInList) {
						return wheelItem;
					}
				}
			}
		}
		return null;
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

	//请求lock 然后记录并在滚轮停止转动后lock
	public reqLockWheel() {
		this._req_locking = true;
	}

	public reqUnlockWheel() {
		this._req_unlocking = true;
	}

	//锁住滚轮
	public lockWheel(){
		this._islocking = true;
		this.showLockEffect();
	}
	
	public unlockWheel(){
		this.hideLockEffect();
		this._islocking = false;
	}
	public isLockingWheel(){
		return this._req_locking || this._islocking;
	}
	//锁住滚轮----


	public playEdgeEffect(type: EdgeEffectType) {
		if(type === EdgeEffectType.lock) {
			this.effect_edge.play("color");

			this.effect_shandian_left.active = true;
			this.effect_shandian_left.getComponent(Animation).play();
			this.effect_shandian_right.active = true;
			this.effect_shandian_right.getComponent(Animation).play();

			this.showEdgeLight();
		} else if(type === EdgeEffectType.wish) {
			this.effect_edge.play("hide")

			this.effect_shandian_left.active = false;
			this.effect_shandian_right.active = false;

			this.showEdgeLight();
		}
		else if(type === EdgeEffectType.noraml || type === EdgeEffectType.none) {
			this.effect_edge.play("hide")

			this.effect_shandian_left.active = false;
			this.effect_shandian_right.active = false;

			this.hideEdgeLight();
		} 
	}

	// 播放边缘灯，闪电，播放bonus的spine动画
	public showWishEffect() {
		this.playEdgeEffect(EdgeEffectType.wish)

		AudioManager.getInstance().playMusic(this.audioclip_wish_bonus,true,this.m_audioSource);
	}

	public closeWishEffect() {
		this.playEdgeEffect(EdgeEffectType.noraml)

		AudioManager.getInstance().stopMusic(this.m_audioSource);
	}

	//播放边缘灯 和上灯
	protected showLockEffect() {
		this.playEdgeEffect(EdgeEffectType.lock)
	}

	protected hideLockEffect() {
		this.playEdgeEffect(EdgeEffectType.noraml)
	}

	//辉光滚动效果 单次
	protected playRollLight() {
		//todo
	}

	//上下扫光效果
	public playLightUpDown(callback? : ()=>void) {
		if(this.effect_movelightupdown) {
			this.effect_movelightupdown.node.active = true;
			this.effect_movelightupdown.play();
			this.effect_movelightupdown.once(Animation.EventType.FINISHED,(type : string,state : AnimationState)=>{
				this.effect_movelightupdown.node.active = false;
				if(callback){
					callback();
				}
			})
		}
	}

	//图标闪烁的效果
	public playBlinkAnim(intervalTime : number = 0.8 ) {
		const resultNodes = this.m_resultItemContent.children;
		for (const node of resultNodes) {
			let wheelItem: Slot12WheelItem = node.getComponentInChildren(Slot12WheelItem);
			if(wheelItem) {
				wheelItem.playBlinkAnim(intervalTime)
			}
		}
	} 

	public stopBlinkAnim() {
		const resultNodes = this.m_resultItemContent.children;
		for (const node of resultNodes) {
			let wheelItem: Slot12WheelItem = node.getComponentInChildren(Slot12WheelItem);
			if(wheelItem) {
				wheelItem.stopBlinkAnim()
			}
		}
	}

	//切换背景
	public changeBgSprite(mutli : number) { //normal 淡蓝 2x(绿) 5x(蓝) 10x(紫) 100x(黄)
		if(mutli === 0 || mutli === 1) {
			this.bg_sprite.spriteFrame = this.bg_lblue;
			this.closeUpLight();
		} else if(mutli === 2) {
			this.bg_sprite.spriteFrame = this.bg_green;
			this.showUpLight();
		} else if(mutli === 5) {
			this.bg_sprite.spriteFrame = this.bg_blue;
			this.showUpLight();
		} else if(mutli === 10) {
			this.bg_sprite.spriteFrame = this.bg_purple;
			this.showUpLight();
		} else if(mutli === 100) {
			this.bg_sprite.spriteFrame = this.bg_yellow;
			this.showUpLight();
		} else { //其他默认关闭
			this.bg_sprite.spriteFrame = this.bg_lblue;
			this.closeUpLight();
		}
	}

	public showUpLight() {
		if(this.bg_sprite){
			if(this.bg_sprite.spriteFrame === this.bg_blue) {
				this.bg_uplight.spriteFrame = this.light_blue;
			} else if(this.bg_sprite.spriteFrame === this.bg_green) {
				this.bg_uplight.spriteFrame = this.light_green;
			} else if(this.bg_sprite.spriteFrame === this.bg_purple) {
				this.bg_uplight.spriteFrame = this.light_purple;
			}else if(this.bg_sprite.spriteFrame === this.bg_yellow) {
				this.bg_uplight.spriteFrame = this.light_yellow;
			}
			this.bg_uplight.node.active = true;
		}
	}

	public closeUpLight() {
		this.bg_uplight.node.active = false;
	}

	//边缘灯闪烁效果
	private readonly _lightBlinkColor : Color = new Color(Color.WHITE);
	public playEdgeLightBlink(){
		this.left_light.active = true;
		this.right_light.active = true;

		Tween.stopAllByTarget(this._lightBlinkColor);

		this._lightBlinkColor.set(Color.WHITE);

		tween(this._lightBlinkColor).
		to(0.5,{a:0},{
			onUpdate : (color : Color) => {
				this.left_light.getComponent(Sprite).color = color;
				this.right_light.getComponent(Sprite).color = color;
			}
		})
		.to(0.5,{a:255},{
			onUpdate : (color : Color) => {
				this.left_light.getComponent(Sprite).color = color;
				this.right_light.getComponent(Sprite).color = color;
			}
		}).union().repeatForever().start();
	}

	public stopEdgeLightBlink(holdActive : boolean = true){
		Tween.stopAllByTarget(this._lightBlinkColor);

		this.left_light.getComponent(Sprite).color = Color.WHITE;
		this.right_light.getComponent(Sprite).color = Color.WHITE;

		this.left_light.active = this.node.active ? holdActive : false;
		this.right_light.active = this.node.active ? holdActive : false;
	}

	public showEdgeLight(){
		this.stopEdgeLightBlink();
		this.left_light.active = true;
		this.right_light.active = true;
	}

	public hideEdgeLight(){
		this.stopEdgeLightBlink();
		this.left_light.active = false;
		this.right_light.active = false;
	}
	//边缘灯闪烁效果------------------------------
}