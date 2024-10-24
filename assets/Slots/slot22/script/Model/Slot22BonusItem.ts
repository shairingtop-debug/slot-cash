
import { _decorator, Component, Node, Sprite, SpriteFrame, Animation, Vec3, Label, sp, tween, v3, UIOpacity, Tween, UITransform, Size, size, AudioClip, Prefab } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot22BonusItem
 * DateTime = Thu Oct 13 2022 17:50:02 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot22BonusItem.ts
 * FileBasenameNoExtension = Slot22BonusItem
 * URL = db://assets/Slots/slot22/script/Model/Slot22BonusItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot22BonusItem')
export class Slot22BonusItem extends Component {
    @property(Sprite)
	private m_icon: Sprite = null;

	@property(sp.Skeleton)
	private m_iconSpine: sp.Skeleton = null;

	@property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	private m_iconCurrFrames: SpriteFrame[] = [];

	@property(sp.SkeletonData)
	private m_iconSpines: sp.SkeletonData[] = [];

	@property(Label)
	private m_lblBonus: Label = null;

	@property(AudioClip)
	private m_removeClip: AudioClip = null;

	@property(AudioClip)
	private m_moveClip: AudioClip = null;

	private m_bonusNum: number = 0;
	get bonusNum(): number{
		return this.m_bonusNum;
	}

	private m_iconIndex: number = 0;

	showItem(bonusNum: number){
		this.node.getComponent(Animation).stop();
		Tween.stopAllByTarget(this.m_icon.node);
		Tween.stopAllByTarget(this.m_lblBonus.node);
		NotificationCenter.getInstance().offEvent("start_move_bonus_item", this);
		NotificationCenter.getInstance().offEvent("end_move_bonus_item", this);
		NotificationCenter.getInstance().onEvent("start_move_bonus_item", this.startMove.bind(this), this);
		NotificationCenter.getInstance().onEvent("end_move_bonus_item", this.endMove.bind(this), this);
		this.m_iconSpine.node.active = false;
		this.node.getComponent(UITransform).contentSize = size(80, 80);
		this.node.scale = Vec3.ONE;
		this.m_bonusNum = bonusNum;
		if(bonusNum==1){
			this.m_iconIndex = 0;
			this.m_icon.spriteFrame = this.m_iconFrames[0];
			this.m_iconSpine.skeletonData = this.m_iconSpines[0];
			this.node.getComponent(Animation).play("bonus_item_show1");
		} else {
			if(bonusNum>1 && bonusNum<5){
				this.m_iconIndex = 1;
			} else if (bonusNum > 4 && bonusNum < 8){
				this.m_iconIndex = 2;
			} else if (bonusNum > 7 && bonusNum < 15) {
				this.m_iconIndex = 3;
			} else {
				this.m_iconIndex = 4;
			}
			this.m_icon.spriteFrame = this.m_iconFrames[this.m_iconIndex];
			this.m_iconSpine.skeletonData = this.m_iconSpines[this.m_iconIndex];
			this.m_lblBonus.string = bonusNum+"X";
			this.node.getComponent(Animation).play("bonus_item_show2");
		}
	}

	removeItem(cb: ()=>void){
		AudioManager.getInstance().playSound(this.m_removeClip);
		this.m_iconSpine.node.active = false;
		NotificationCenter.getInstance().offEvent("start_move_bonus_item", this);
		NotificationCenter.getInstance().offEvent("end_move_bonus_item", this);
		Tween.stopAllByTarget(this.m_icon.node);
		Tween.stopAllByTarget(this.m_lblBonus.node);
		this.node.getComponent(Animation).play("bonus_item_remove");
		this.node.getComponent(Animation).once(Animation.EventType.FINISHED, () => {
			AudioManager.getInstance().playSound(this.m_moveClip);
			NotificationCenter.getInstance().emitEvent("start_move_bonus_item");
			tween(this.node.getComponent(UITransform)).to(1, {contentSize: Size.ZERO}).call(()=>{
				NotificationCenter.getInstance().emitEvent("end_move_bonus_item");
				cb && cb();
			}).start();
		}, this);
	}

	private startMove(){
		this.m_icon.node.active = false;
		this.m_iconSpine.node.active = true;
		this.m_iconSpine.setAnimation(0, "animation", true);
	}

	private endMove() {
		this.m_icon.node.active = true;
		this.m_iconSpine.node.active = false;
	}

	showCurr(){
		if (this.bonusNum == 1){
			return;
		}
		tween(this.m_icon.node).to(0.1, {scale: Vec3.ZERO}).call(()=>{
			this.m_icon.spriteFrame = this.m_iconCurrFrames[this.m_iconIndex];
		}).to(0.2, {scale: v3(1, 1, 1)}).start();
		tween(this.m_lblBonus.node).to(0.3, { scale: v3(1.6, 1.6, 1) }).start();
		tween(this.m_lblBonus.node).repeatForever(tween().delay(0.3).to(0.2, { scale: v3(1.7, 1.7, 1) }).to(0.2, { scale: v3(1.6, 1.6, 1) })).start();
	}

	showUseBonus(){
		this.node.getComponent(Animation).play("bonus_item_use");
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("start_move_bonus_item", this);
		NotificationCenter.getInstance().offEvent("end_move_bonus_item", this);
	}
}
