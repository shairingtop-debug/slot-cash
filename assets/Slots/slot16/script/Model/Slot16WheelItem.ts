
import { _decorator, UITransform, Sprite,Node, Tween, tween, assert, SpriteFrame,Animation,AnimationClip, builtinResMgr, Material, log, renderer, Vec2, Vec3, Prefab, instantiate } from 'cc';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
import { autoRotate } from '../utils/autoRotate';
const { ccclass, property,executionOrder } = _decorator;

enum IconLightType {
	dark = 1,
	normal = 2,
	light = 3,
}

@ccclass('Slot16WheelItem')
@executionOrder(110 + 1000) //需要比sprite晚（sprite 是110），不然获取sprite的材质实例会有问题
export class Slot16WheelItem extends SlotWheelItem {
	@property(SpriteFrame)
	protected m_iconEdgeFrames: SpriteFrame[] = [];

	@property({visible : false, override : true})
	protected m_iconLightMaterial: Material = null;


	@property({
		type : Sprite,
		displayName : "边缘精灵"
	})
	protected sprite_edge : Sprite;

	@property({
		type : SpriteFrame,
		displayName : "亮点图片帧"
	})
	protected spriteframe_light : SpriteFrame;
	@property({
		type : Material,
		displayName : "亮点图片材质"
	})
	protected material_light : Material;

	@property({
		type : SpriteFrame,
		displayName : "旋转图片精灵帧"
	})
	protected spriteframe_ratoteimg;

	@property({
		type : Prefab,
		displayName : "金币动画预制"
	})
	protected prefab_coinanim_1 : Prefab;



	private _itemtype : string;
	private _isblur : boolean = false;

	private _materialInstance : renderer.MaterialInstance | null;

	private _coinAnimDuration = 1.0;

	onLoad(){
		super.onLoad?.();
		let node = this.prefab_coinanim_1.data as Node;
		this._coinAnimDuration = node.getComponent(Animation).defaultClip.duration;
	}

	onEnable() {
		super.onEnable?.();
		this._materialInstance = this.m_icon.getMaterialInstance(0);
		this._materialInstance.setProperty("mutliFactor",1.0);
	}

	setItem(frameName: string, isBlur: boolean = true) {
		this.stopBlinkAnim();
		this.resetBounusAnimState();

		this._itemtype = frameName;
		this._isblur = isBlur;

		if (frameName == "Blank") {
			this.m_icon.spriteFrame = null;
			this.sprite_edge.spriteFrame = null;
			this.m_icon.node.getComponent(UITransform).height = 40;
			return;
		}
		const frameIndex = this.findFrameIndexWithName(frameName);
		if (isBlur) {
			this.m_icon.spriteFrame = this.m_iconBlurFrames[frameIndex];
		} else {
			this.sprite_edge.spriteFrame = this.m_iconEdgeFrames[frameIndex];
			this.m_icon.spriteFrame = this.m_iconFrames[frameIndex];
		}
	}

	private _indexInList : number = -1
	get indexInList() : number {
		return this._indexInList;
	}
	set indexInList(index : number) {
		this._indexInList = index;
	}

	get curType() : string {
		return this._itemtype;
	}

	get isBonus() : boolean {
		return this._itemtype === "Bonus" || this._itemtype === "CloverCoins"; //两种是一样的，兼容用
	}

	setLight(type : IconLightType) {
		assert(!this._isblur);

		if(type === IconLightType.dark) {
			this._materialInstance?.setProperty("mutliFactor", 0.6);
		} else if(type === IconLightType.normal) {
			this._materialInstance?.setProperty("mutliFactor", 1.0);
		} else if(type === IconLightType.light) {
			this._materialInstance?.setProperty("mutliFactor", 1.5);
		}
		
		if(this.sprite_edge && this.sprite_edge.spriteFrame) {
			this.sprite_edge.node.active = type !== IconLightType.normal;
		}
	}

	public playBlinkAnim(intervalTime : number = 0.8){
		assert(!this._isblur);

		Tween.stopAllByTag(130,this);
		tween(this)
			.then(
				tween(this)
					.call(()=>{
						this.setLight(IconLightType.dark);
					})
					.delay(intervalTime)
					.call(()=>{
						this.setLight(IconLightType.light);
					})
					.delay(intervalTime)
			)
			.repeatForever()
			.tag(130)
			.start();
	}

	public stopBlinkAnim() {
		Tween.stopAllByTag(130,this);
		this.setLight(IconLightType.normal);
		if(this.sprite_edge){
			this.sprite_edge.node.active = false;
		}
	}

	//bonus在区域内需要播放的效果
	public playBonusAnim(callback? : ()=>void) {
		assert(this.isBonus);

		Tween.stopAllByTag(140,this);
		Tween.stopAllByTag(150,this);

		const addScale = 0.2;

		tween(this)
			.call(()=>{
				this._materialInstance?.setProperty("mutliFactor", 2);

				this.m_icon.node.removeChild(this.m_icon.node.getChildByName("lightsprte"));

				let lightSpriteNode = new Node();
				lightSpriteNode.name = "lightsprte";
				lightSpriteNode.parent = this.m_icon.node;
				const sprite = lightSpriteNode.addComponent(Sprite);
				sprite.spriteFrame = this.spriteframe_light;
				sprite.customMaterial = this.material_light;
			})
			.to(0.15,{},{onUpdate : (target : any, ratio : number) => {
				this.m_icon.node.scale = new Vec3(1 + addScale * ratio,1 + addScale * ratio,1);
			}})
			.delay(0.1)
			.to(0.2,{},{onUpdate : (target : any, ratio : number) => {
				this.m_icon.node.scale = new Vec3(1 + addScale - addScale * ratio,1 + addScale - addScale * ratio,1);
			}})
			.call(()=>{
				this.m_icon.node.getChildByName("lightsprte")?.destroy();

				this._materialInstance?.setProperty("mutliFactor", 1.0);
			})
			.call(()=>{
				callback?.();
			})
			.tag(140)
			.start();
	}

	//结算进去特殊模式时播放的
	public playBonusAnimFinish(callback : ()=>void) {
		assert(this.isBonus);

		Tween.stopAllByTag(140,this);
		Tween.stopAllByTag(150,this);

		const addScale = 0.2;

		tween(this)
			.to(0.2,{},{onUpdate : (target : any, ratio : number) => {
				this.m_icon.node.scale = new Vec3(1 + addScale * ratio,1 + addScale * ratio,1);
			}})
			.call(()=>{
				this.m_icon.node.removeChild(this.m_icon.node.parent.getChildByName("lightsprte_rotates"));

				let rotateLightSpriteNode = new Node();
				rotateLightSpriteNode.name = "lightsprte_rotates";
				rotateLightSpriteNode.scale = new Vec3(2.5,2.5,1);
				this.m_icon.node.parent.insertChild(rotateLightSpriteNode,0); //要在后面
				const sprite = rotateLightSpriteNode.addComponent(Sprite);
				sprite.sizeMode = Sprite.SizeMode.RAW;
				sprite.trim = false;
				sprite.spriteFrame = this.spriteframe_ratoteimg;
				sprite.customMaterial = this.material_light;
				const _autoRotate = rotateLightSpriteNode.addComponent(autoRotate);
				_autoRotate.rotateSpeed = new Vec3(0,0,-90);

				this.m_icon.node.removeChild(this.m_icon.node.getChildByName("icon_anim_1"));

				let animNode = instantiate(this.prefab_coinanim_1);
				animNode.name = "icon_anim_1";
				animNode.parent = this.m_icon.node;
			})
			.delay(this._coinAnimDuration)
			.call(()=>{
				this.m_icon.node.parent.getChildByName("lightsprte_rotates")?.destroy();
				this.m_icon.node.getChildByName("icon_anim_1")?.destroy();
			})
			.to(0.4,{},{onUpdate : (target : any, ratio : number) => {
				this.m_icon.node.scale = new Vec3(1 + addScale - addScale * ratio,1 + addScale - addScale * ratio,1);
			}})
			.call(()=>{
				callback?.();
			})
			.start();
	}

	public resetBounusAnimState() {
		Tween.stopAllByTag(140,this);
		Tween.stopAllByTag(150,this);
		this.m_icon.node.scale = Vec3.ONE;
		this.m_icon.node.parent.getChildByName("lightsprte_rotates")?.destroy();
		this.m_icon.node.parent.getChildByName("lightsprte")?.destroy();
		this.m_icon.node.getChildByName("icon_anim_1")?.destroy();
	}

	onDestroy() {
		super.onDestroy?.();

		Tween.stopAllByTarget(this);
	}
}
