
import { _decorator, Component, Node, UITransform, SpriteFrame, Sprite ,sp, tween, Vec2, Vec3, Tween,Animation,Prefab, instantiate, assert,isValid, CCBoolean, ModelComponent, builtinResMgr, Material, resources} from 'cc';
import ResourcesManager from '../../../../Main/script/Controller/ResourcesManager';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
import { EnergyCollectInfo } from './energy_collect_info';
const { ccclass, property,executeInEditMode } = _decorator;

/**
 * Predefined variables
 * Name = Slot12WheelItem
 * DateTime = Fri Dec 17 2021 17:12:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot12WheelItem.ts
 * FileBasenameNoExtension = Slot12WheelItem
 * URL = db://assets/Slots/slot12/script/Model/Slot12WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot12WheelItem')
export class Slot12WheelItem extends SlotWheelItem {

	@property({
		type : SpriteFrame,
		group:{name:"钻石底标图",id:"diamondsfs"},
		displayName: "Wild"
	})
	private sf_diamond_wild : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"钻石底标图",id:"diamondsfs"},
		displayName: "2x"
	})
	private sf_diamond_2x : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"钻石底标图",id:"diamondsfs"},
		displayName: "5x"
	})
	private sf_diamond_5x : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"钻石底标图",id:"diamondsfs"},
		displayName: "10x"
	})
	private sf_diamond_10x : SpriteFrame;
	@property({
		type : SpriteFrame,
		group:{name:"钻石底标图",id:"diamondsfs"},
		displayName: "100x"
	})
	private sf_diamond_100x : SpriteFrame;

	@property({
		type : Prefab,
		displayName : "收集的能量预制"
	})
	private prefab_energy : Prefab;

	@property(Node)
	private node_icon : Node;
	@property(Node)
	private node_diamond : Node;
	@property(Node)
	private node_bonus : Node; //spine anims   chufa duang wish_daji

	private itemtype : string;
	private isBlur : boolean;


	private _lightMode : boolean = false;
	public get lightMode() : boolean {
		return this._lightMode;
	}
	public set lightMode(light : boolean) {
		this._lightMode = light;
		this._setLightMode(light);
	}

	private _enereyNode : Node | null = null; //能量的node

	private _node_diamond_img : Node;
	private _sprite_diamond_mutli : Sprite;

	private _node_diamond_img_initScale : Vec3;

	private _expandNodes : Node[] = [];

	

	onLoad(){
		super.onLoad?.call(this);

		this._node_diamond_img = this.node_diamond.getChildByName("diamond_img");
		this._sprite_diamond_mutli = this.node_diamond.getChildByName("mutli").getComponent(Sprite);
		this._node_diamond_img_initScale = this._node_diamond_img.scale.clone();

		this.prefab_energy.optimizationPolicy = Prefab.OptimizationPolicy.MULTI_INSTANCE;
	}

	get curType() : string {
		return this.itemtype;
	}

	get isBonus() : boolean {
		return this.itemtype === "Bonus";
	}

	get isDiamond() : boolean {
		return this.itemtype === "Wild" || this.itemtype === "2x" || this.itemtype === "5x" || this.itemtype === "10x" || this.itemtype === "100x";
	}

	setItem(frameName: string, isBlur: boolean = true) {
		//清理一些动画
		this.removeEnereyNode();
		this.removeAllExpandNodes();
		this.stopBlinkAnim();

		this.itemtype = frameName;
		this.isBlur = isBlur;

		if (frameName == "Blank") {
			this.m_icon.spriteFrame = null;
			this.m_icon.node.getComponent(UITransform).height = 40;

			this.node_icon.active = true;
			this.node_diamond.active = false;
			this.node_bonus.active = false;

			return;
		}

		const frameIndex = this.findFrameIndexWithName(frameName);

		if(!isBlur) {
			switch(frameName){
				case "Wild":{ //1x
					this._sprite_diamond_mutli.spriteFrame = this.sf_diamond_wild;
					this.node_icon.active = false;
					this.node_diamond.active = true;
					this.node_bonus.active = false;

					Tween.stopAllByTarget(this._node_diamond_img);
					this._node_diamond_img.scale = this._node_diamond_img_initScale;
					this._node_diamond_img.getComponent(Animation).stop();
					break;
				}
				case "2x":{
					this._sprite_diamond_mutli.spriteFrame = this.sf_diamond_2x;
					this.node_icon.active = false;
					this.node_diamond.active = true;
					this.node_bonus.active = false;

					Tween.stopAllByTarget(this._node_diamond_img);
					this._node_diamond_img.scale = this._node_diamond_img_initScale;
					this._node_diamond_img.getComponent(Animation).stop();
					break;
				}
				case "5x":{
					this._sprite_diamond_mutli.spriteFrame = this.sf_diamond_5x;
					this.node_icon.active = false;
					this.node_diamond.active = true;
					this.node_bonus.active = false;

					Tween.stopAllByTarget(this._node_diamond_img);
					this._node_diamond_img.scale = this._node_diamond_img_initScale;
					this._node_diamond_img.getComponent(Animation).stop();
					break;
				}
				case "10x":{
					this._sprite_diamond_mutli.spriteFrame = this.sf_diamond_10x;
					this.node_icon.active = false;
					this.node_diamond.active = true;
					this.node_bonus.active = false;

					Tween.stopAllByTarget(this._node_diamond_img);
					this._node_diamond_img.scale = this._node_diamond_img_initScale;
					this._node_diamond_img.getComponent(Animation).stop();
					break;
				}
				case "100x":{
					this._sprite_diamond_mutli.spriteFrame = this.sf_diamond_100x;
					this.node_icon.active = false;
					this.node_diamond.active = true;
					this.node_bonus.active = false;

					Tween.stopAllByTarget(this._node_diamond_img);
					this._node_diamond_img.scale = this._node_diamond_img_initScale;
					this._node_diamond_img.getComponent(Animation).stop();
					break;
				}
				case "Bonus":{
					const spine_bonus = this.node_bonus.getChildByName("bonus_spine").getComponent(sp.Skeleton);
					spine_bonus.clearTracks();
					spine_bonus.setToSetupPose();
					this.node_icon.active = false;
					this.node_diamond.active = false;
					this.node_bonus.active = true;
					break;
				}
				default:{
					this.m_icon.spriteFrame = this.m_iconFrames[frameIndex];
					this.node_icon.active = true;
					this.node_diamond.active = false;
					this.node_bonus.active = false;
					break
				}
			}
		}

		if (isBlur) {
			//todo 展开的图标需要自动多创建2个
			this.m_icon.spriteFrame = this.m_iconBlurFrames[frameIndex];
			this.node_icon.active = true;
			this.node_diamond.active = false;
			this.node_bonus.active = false;
		}
	}

	//摇到砖石 和 奖励 时的效果
	public hintEffect() {
		if(this.itemtype === "Wild" || this.itemtype === "2x" || this.itemtype === "5x" || this.itemtype === "10x" || this.itemtype === "100x") {
			tween(this._node_diamond_img)
				.to(0.5,{scale:new Vec3(0.75,0.75,1)})
				.to(0.5,{scale: new Vec3(0.5,0.5,1)})
				.start();
			this._node_diamond_img.getComponent(Animation).play();

			if(this._expandNodes.length > 0) {
				for (const node of this._expandNodes) {
					let diamondImgNode = node.getChildByName("diamond_img");
					if(diamondImgNode) {
						tween(diamondImgNode)
							.to(0.5,{scale:new Vec3(0.75,0.75,1)})
							.to(0.5,{scale: new Vec3(0.5,0.5,1)})
							.start();
						diamondImgNode.getComponent(Animation).play();
					}
				}
			}
		} else if(this.itemtype === "Bonus") {
			const spine_bonus = this.node_bonus.getChildByName("bonus_spine").getComponent(sp.Skeleton);
			spine_bonus.setAnimation(0,"duang",false);
			spine_bonus.setCompleteListener((_ : sp.spine.TrackEntry)=>{
				spine_bonus.setToSetupPose();
			});
			
			//扩展的
			if(this._expandNodes.length > 0) {
				for (const node of this._expandNodes) {
					let spineNode = node.getChildByName("bonus_spine");
					if(spineNode) {
						const spine_bonus = spineNode.getComponent(sp.Skeleton);
						spine_bonus.setAnimation(0,"duang",false);
						spine_bonus.setCompleteListener((_ : sp.spine.TrackEntry)=>{
							spine_bonus.setToSetupPose();
						});
					}
				}
			}
		}
	}

	//bound的特殊效果 wish状态 或者中了的动画
	public boundsEffect(isWishEffect : boolean,callback? : Function) {
		if(this.itemtype === "Bonus") {
			const spine_bonus = this.node_bonus.getChildByName("bonus_spine").getComponent(sp.Skeleton);

			if(isWishEffect) {
				spine_bonus.setAnimation(0,"wish_daiji",true);
			} else { //中的特效 播放2次然后回调
				spine_bonus.setAnimation(0,"chufa",false);
				const trackEntry = spine_bonus.addAnimation(0,"chufa",false);
				spine_bonus.setTrackEndListener(trackEntry,(trackEntry: sp.spine.TrackEntry)=>{
					if(callback) {
						callback();
					}
					spine_bonus.setToSetupPose(); //重置一次吧 不知道是不是最终状态一致
				})
			}

			//扩展的
			if(this._expandNodes.length > 0) {
				for (const node of this._expandNodes) {
					let spineNode = node.getChildByName("bonus_spine");
					if(spineNode) {
						const spine_bonus = spineNode.getComponent(sp.Skeleton);
						if(isWishEffect) {
							spine_bonus.setAnimation(0,"wish_daiji",true);
						} else { //中的特效 播放2次然后回调
							spine_bonus.setAnimation(0,"chufa",false);
							const trackEntry = spine_bonus.addAnimation(0,"chufa",false);
							spine_bonus.setTrackEndListener(trackEntry,(trackEntry: sp.spine.TrackEntry)=>{
								spine_bonus.setToSetupPose(); //重置一次吧 不知道是不是最终状态一致
							})
						}
					}
				}
			}
		} else {
			if(callback){ //确保，但并不应该执行到这里
				callback();
			}
		}
	}

	//切换到正常效果
	public noraml() {
		if(this.itemtype === "Wild" || this.itemtype === "2x" || this.itemtype === "5x" || this.itemtype === "10x" || this.itemtype === "100x") {
			Tween.stopAllByTarget(this._node_diamond_img);
			this._node_diamond_img.getComponent(Animation).stop();
			if(this._expandNodes.length > 0) {
				for (const node of this._expandNodes) {
					let diamondImgNode = node.getChildByName("diamond_img");
					if(diamondImgNode) {
						Tween.stopAllByTarget(diamondImgNode);
						diamondImgNode.getComponent(Animation).stop();
					}
				}
			}
		} else if(this.itemtype === "Bonus") {
			const spine_bonus = this.node_bonus.getChildByName("bonus_spine").getComponent(sp.Skeleton);
			spine_bonus.clearTracks();
			spine_bonus.setToSetupPose();
			if(this._expandNodes.length > 0) {
				for (const node of this._expandNodes) {
					let spineNode = node.getChildByName("bonus_spine");
					if(spineNode) {
						const spine_bonus = spineNode.getComponent(sp.Skeleton);
						spine_bonus.clearTracks();
						spine_bonus.setToSetupPose();
					}
				}
			}
		}
	}

	//展开为3个的状态
	public setExpandState(expand : boolean) {
		if(expand && !this.isBlur) {
			let targetNode : Node = null;
			if(this.itemtype === "Wild" 
				|| this.itemtype === "2x" 
				|| this.itemtype === "5x" 
				|| this.itemtype === "10x" 
				|| this.itemtype === "100x") {
				targetNode = this.node_diamond;
			} else if(this.itemtype === "Bonus") {
				targetNode = this.node_bonus;
			} else {
				targetNode = this.node_icon;
			}

			let cloneNode1 = instantiate(targetNode);
			let cloneNode2 = instantiate(targetNode);
			
			this._expandNodes.push(cloneNode1,cloneNode2);

			targetNode.parent.insertChild(cloneNode1,-1);
			targetNode.parent.insertChild(cloneNode2,0);

			const pos = targetNode.position.clone();
			const size = targetNode.getComponent(UITransform).contentSize;

			pos.y -= size.height * 0.5;
			cloneNode1.position = pos;
			pos.y += size.height;
			cloneNode2.position = pos;
		} else {
			this.removeAllExpandNodes();
		}
	}

	public removeAllExpandNodes(){
		if(this._expandNodes.length > 0) {
			for (const node of this._expandNodes) {
				node.destroy();
			}
			this._expandNodes = [];
		}
	}

	//播放展开的效果
	public showExpandEffect(callback ? : ()=>void){
		const time = 0.5; //播放时间
		if(this.itemtype === "Wild" || this.itemtype === "2x" || this.itemtype === "5x" || this.itemtype === "10x" || this.itemtype === "100x") {
			let cloneNode1 = instantiate(this.node_diamond);
			let cloneNode2 = instantiate(this.node_diamond);
			
			this.node_diamond.parent.insertChild(cloneNode1,-1);
			this.node_diamond.parent.insertChild(cloneNode2,0);

			const pos = this.node_diamond.position.clone();
			const size = this.node_diamond.getComponent(UITransform).contentSize;

			cloneNode1.position = pos;
			cloneNode2.position = pos;

			this._expandNodes.push(cloneNode1,cloneNode2);

			cloneNode1.addComponent(AutoStopTweenOfNode);
			tween(cloneNode1)
				.by(time,{position : new Vec3(0,-size.height * 0.5,0)})
				.call(()=>{
					if(callback) {
						callback();
					}
				})
				.start();
			cloneNode2.addComponent(AutoStopTweenOfNode);
			tween(cloneNode2)
				.by(time,{position : new Vec3(0,size.height * 0.5,0)})
				.start();

		} else if(this.itemtype === "Bonus") {
			let cloneNode1 = instantiate(this.node_bonus);
			let cloneNode2 = instantiate(this.node_bonus);
			
			this.node_bonus.parent.insertChild(cloneNode1,-1);
			this.node_bonus.parent.insertChild(cloneNode2,0);

			const pos = this.node_bonus.position.clone();
			const size = this.node_bonus.getComponent(UITransform).contentSize;

			cloneNode1.position = pos;
			cloneNode2.position = pos;

			this._expandNodes.push(cloneNode1,cloneNode2);

			cloneNode1.addComponent(AutoStopTweenOfNode);
			tween(cloneNode1)
				.by(time,{position : new Vec3(0,-size.height * 0.5,0)})
				.call(()=>{
					if(callback) {
						callback();
					}
				})
				.start();
			cloneNode2.addComponent(AutoStopTweenOfNode);
			tween(cloneNode2)
				.by(time,{position : new Vec3(0,size.height * 0.5,0)})
				.start();
		} else {
			let cloneNode1 = instantiate(this.node_icon);
			let cloneNode2 = instantiate(this.node_icon);
			
			this.node_icon.parent.insertChild(cloneNode1,-1);
			this.node_icon.parent.insertChild(cloneNode2,0);

			const pos = this.node_icon.position.clone();
			const size = this.node_icon.getComponent(UITransform).contentSize;

			cloneNode1.position = pos;
			cloneNode2.position = pos;

			this._expandNodes.push(cloneNode1,cloneNode2);

			cloneNode1.addComponent(AutoStopTweenOfNode);
			tween(cloneNode1)
				.by(time,{position : new Vec3(0,-size.height * 0.5,0)})
				.call(()=>{
					if(callback) {
						callback();
					}
				})
				.start();
			cloneNode2.addComponent(AutoStopTweenOfNode);
			tween(cloneNode2)
				.by(time,{position : new Vec3(0,size.height * 0.5,0)})
				.start();
		}
	}

	//添加能量图标
	public addEnerey(enereyCount? : number) {
		this.removeEnereyNode();
		
		const enereyNode = instantiate(this.prefab_energy);
		enereyNode.position = new Vec3(64,-35,0);
		const comp = enereyNode.getComponent(EnergyCollectInfo);
		assert(comp);
		if(enereyCount) {
			comp.energy = enereyCount;
		} else {
			comp.energy = -1; //假的只是展示，赋值为-1
		}
		this.node.addChild(enereyNode);
		this._enereyNode = enereyNode;
	}

	//获取能量节点
	public getEnereyNode() {
		this._checkEnereyNode();
		return this._enereyNode;
	}
	/*
	*	获取能量节点并置空，虽然此时enerey node的parent依旧是此node,但之后会变，在调用此函数后必须要确保此行为
	* 	直接调用getEnereyNode也没事
	*/
	public getEnereyNodeAndOwnIt() {
		this._checkEnereyNode();
		let node = this._enereyNode;
		this._enereyNode = null;
		return node;
	}

	private _checkEnereyNode() {
		if(this._enereyNode != null) {
			if(!isValid(this._enereyNode,true)) {
				this._enereyNode = null;
			} else if(this._enereyNode.parent != this.node) {
				this._enereyNode = null;
			}
		}
	}

	//是否有能量值
	public haveEnerey() : boolean {
		this._checkEnereyNode();
		return !!this._enereyNode
	}

	//移除能量图标，会有确保调用要判断是否有值再处理
	public removeEnereyNode() {
		if(this._enereyNode != null) {
			if(isValid(this._enereyNode,true)) { //判断是否调用过destroy
				this._enereyNode.destroy();
			}
			this._enereyNode = null;
		}
	}

	private _indexInList : number = -1
	get indexInList() : number {
		return this._indexInList;
	}
	set indexInList(index : number) {
		this._indexInList = index;
	}

	private _setLightMode(light : boolean) {
		if(this.itemtype === "Wild" || this.itemtype === "2x" || this.itemtype === "5x" || this.itemtype === "10x" || this.itemtype === "100x") {
			for (const node of this.node_diamond.children) {
				let name = node.name;
				let comp = node.getComponent(Sprite);
				if(comp){
					comp.customMaterial = light ? this.m_iconLightMaterial : builtinResMgr.get("ui-sprite-material") as Material;
				}
			}
		} else if(this.itemtype === "Bonus") {
			const spine_bonus = this.node_bonus.getChildByName("bonus_spine").getComponent(sp.Skeleton);
			if(light) {
				spine_bonus.customMaterial = this.m_iconLightMaterial;
			} else {
				spine_bonus.customMaterial = builtinResMgr.get("default-spine-material") as Material;
			}
		} else {
			let comp = this.node_icon.getComponent(Sprite);
			if(comp){
				comp.customMaterial = light ? this.m_iconLightMaterial : builtinResMgr.get("ui-sprite-material") as Material;
			}
		}
	}

	public playBlinkAnim(intervalTime : number = 0.8 ) {
		Tween.stopAllByTag(130,this.node);
		tween(this.node)
			.then(
				tween(this.node)
					.call(()=>{
						this.lightMode = true;
					})
					.delay(intervalTime)
					.call(()=>{
						this.lightMode = false;
					})
					.delay(intervalTime)
			)
			.repeatForever()
			.tag(130)
			.start();
	} 

	public stopBlinkAnim() {
		Tween.stopAllByTag(130,this.node);
		this.lightMode = false;
	}

	onDestroy() {
		super.onDestroy?.call(this);
		Tween.stopAllByTarget(this._node_diamond_img);
		
		Tween.stopAllByTarget(this.node); //this.stopBlinkAnim();
	}
}
