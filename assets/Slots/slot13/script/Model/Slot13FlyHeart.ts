
import { _decorator, Component, Node, SpriteFrame, Vec3, Sprite, v3, tween, UIOpacity } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot13FlyHeart
 * DateTime = Fri Jul 01 2022 14:45:01 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot13FlyHeart.ts
 * FileBasenameNoExtension = Slot13FlyHeart
 * URL = db://assets/Slots/slot13/script/Model/Slot13FlyHeart.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot13FlyHeart')
export class Slot13FlyHeart extends Component {
    @property(SpriteFrame)
	private m_frames: SpriteFrame[] = [];

	initHeart(targetPos: Vec3, cb: ()=>void){
		this.getComponent(Sprite).spriteFrame = this.m_frames[Math.floor(Math.random()*5)];

		const alpha = Math.random()*140+80;
		const nodeOpacity = this.node.getComponent(UIOpacity);
		nodeOpacity.opacity = alpha;
		this.node.angle = Math.random()*360;
		const scale = Math.random()*0.3+0.2;
		this.node.scale = v3(scale, scale, 1);
		const x = (Math.random() > 0.5 ? 1 : -1)*Math.random()*60;
		const y = -Math.random() * 60;
		const startPos = v3(x, y);
		this.node.position = startPos;
		const offsetX = targetPos.x - this.node.worldPosition.x;
		const offsetY = targetPos.y - this.node.worldPosition.y;
		tween(this.node).by(0.4, {position: v3(offsetX, offsetY)}).start();
		tween(this.node).to(0.2, { scale: v3(1.2, 1.2, 1) }).to(0.2, { scale: v3(0.2, 0.2, 1) }).call(() => {
			this.node.removeFromParent();
			cb && cb();
		}).start();
		tween(nodeOpacity).to(0.4, { opacity: 255 }).to(0.4, { opacity: 100 }).start();
	}
}
