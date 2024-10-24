
import { _decorator, Component, Node, SpriteFrame, Sprite, tween, Vec3, color, Animation, ParticleSystem2D, Tween, v3, AnimationState } from 'cc';
const { ccclass, property } = _decorator;

export enum BONUS_ITEM_STATUS{
	NOT_USE = 1,				//未使用
	USING,					//当前使用中
	USED					//已使用过
};
 
@ccclass('Slot13BonusItem')
export class Slot13BonusItem extends Component {
	readonly m_bonusNames: string[] = ["2x", "3x", "5x", "10x", "100x"];

	@property(Sprite)
	private m_icon: Sprite = null;

    @property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	@property(Animation)
	private m_showAni: Animation = null;

	@property(ParticleSystem2D)
	private m_showEffect: ParticleSystem2D = null;

	@property(SpriteFrame)
	private m_heartFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	private m_iconGrayFrames: SpriteFrame[] = [];

	@property(SpriteFrame)
	private m_iconLightFrames: SpriteFrame[] = [];

	private m_frameIndex: number = 0;

	showBonusItem(name: string){
		const index = this.m_bonusNames.indexOf(name);
		if(index < 0){
			return;
		}
		this.m_frameIndex = index;
		this.m_icon.spriteFrame = this.m_iconFrames[index];
		this.m_icon.color = color(255, 255, 255, 0);
		tween(this.m_icon.node.parent).to(0.3, {scale: Vec3.ONE}).start();
		tween(this.m_icon).to(0.3, {color: color(255, 255, 255, 255)}).start();
		this.m_showAni.play();
		this.m_showEffect.spriteFrame = this.m_heartFrames[index];
		this.m_showEffect.resetSystem();
	}

	setStatus(status: BONUS_ITEM_STATUS){
		switch(status){
			case BONUS_ITEM_STATUS.USING:
				this.setUsingStatus();
				break;
			case BONUS_ITEM_STATUS.USED:
				this.setUsedStatus();
				break;
		}
	}

	private setUsingStatus(){
		tween(this.m_icon.node).to(0.2, {scale: Vec3.ZERO}).call(()=>{
			this.m_icon.spriteFrame = this.m_iconLightFrames[this.m_frameIndex];
		}).to(0.2, {scale: Vec3.ONE}, {easing: "backOut"}).delay(0.4).call(()=>{
			tween(this.m_icon.node).repeatForever(tween().delay(0.2).to(0.2, {scale: v3(1.1, 1.1, 1)}).call(()=>{
				this.m_showEffect.resetSystem();
			}).to(0.2, {scale: Vec3.ONE}).delay(0.8)).start();
		}).start();
	}

	private setUsedStatus(){
		Tween.stopAllByTarget(this.m_icon.node);
		this.m_icon.spriteFrame = this.m_iconGrayFrames[this.m_frameIndex];
	}
}
