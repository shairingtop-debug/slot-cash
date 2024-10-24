
import { _decorator, Component, Node, v3, Vec3, tween, bezier, Tween } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = CoinsCollectAni
 * DateTime = Thu Mar 10 2022 16:35:48 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = CoinsCollectAni.ts
 * FileBasenameNoExtension = CoinsCollectAni
 * URL = db://assets/Main/script/Model/CoinsCollectAni.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('CoinsCollectAni')
export class CoinsCollectAni extends Component {
	private m_posTargets: Vec3[] = [];
	startCollect(startWorldPos:Vec3, endWorldPos: Vec3, time:number = 1.5){
		time /= 2;

		const offsetX = (endWorldPos.x-startWorldPos.x)/2;
		const offsetY = (endWorldPos.y - startWorldPos.y) / 2;

		const point1 = v3(startWorldPos.x, startWorldPos.y+offsetY);
		const point2 = v3(startWorldPos.x+offsetX, startWorldPos.y + offsetY);
		const point3 = v3(endWorldPos.x, startWorldPos.y + offsetY);


		const coinNodes = this.node.children;
		for(let i=0, count=coinNodes.length; i<count; i++){
			const coinNode = coinNodes[i];
			const func = (index: number, node:Node)=>{
				let pos = v3(startWorldPos.x, startWorldPos.y, startWorldPos.z);
				this.m_posTargets.push(pos);
				let c0x = startWorldPos.x, c0y = startWorldPos.y,
					c1x = point1.x, c1y = point1.y,
					c2x = point3.x, c2y = point3.y;
				tween(pos).delay(0.1*index).parallel(
					tween().to(time, { x: point2.x }, {//linear
						easing: "quadIn",
							progress: (start, end, current, t) => {
								current = bezier(start, c0x, c1x, end, t);
								return current;
							},
							onUpdate: () => {
								node.worldPosition = pos;
							}
					}).to(time, {x:endWorldPos.x}, {
							easing: "quadOut",
							progress: (start, end, current, t) => {
								current = bezier(start, point2.x, c2x, end, t);
								return current;
							},
							onUpdate: () => {
								node.worldPosition = pos;
							}
						}),
					tween().to(time, { y: point2.y }, {
						easing: "quadIn",
							progress: (start, end, current, t) => {
								current = bezier(start, c0y, c1y, end, t);
								return current;
							},
							onUpdate: () => {
								node.worldPosition = pos;
							}
					}).to(time, { y: endWorldPos.y }, {
						easing: "quadOut",
						progress: (start, end, current, t) => {
							current = bezier(start, point2.y, c2y, end, t);
							return current;
						},
						onUpdate: () => {
							node.worldPosition = pos;
						}
					})
				).call(()=>{
					node.destroy();
					if(index==9){
						this.node.destroy();
					}
				}).start();
			}
			func(i, coinNode);
		}
	}

	onDestroy(){
		for(let i=0, count=this.m_posTargets.length; i<count; i++){
			Tween.stopAllByTarget(this.m_posTargets[i]);
		}
	}
}
