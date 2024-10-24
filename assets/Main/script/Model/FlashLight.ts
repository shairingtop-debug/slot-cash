
import { _decorator, Component, Node, Material, tween, Vec2, Sprite, dynamicAtlasManager, log, CCFloat, Tween } from 'cc';
import ConsoleLog from '../Utils/ConsoleLog';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = FlashLight
 * DateTime = Wed Dec 08 2021 10:52:15 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = FlashLight.ts
 * FileBasenameNoExtension = FlashLight
 * URL = db://assets/Main/script/Model/FlashLight.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('FlashLight')
export class FlashLight extends Component {
	@property({
		type: CCFloat,
		tooltip: "扫光角度（0-180）"
	})
	private m_angle: number = 45;

	@property({
		type: CCFloat,
		tooltip: "从左扫到右边总时长"
	})
	private m_time: number = 2;

	@property({
		type: CCFloat,
		tooltip: "扫光间隔时间"
	})
	private m_delayTime: number = 2;

	@property({
		type: CCFloat,
		tooltip: "延迟时间"
	})
	private m_afterTime: number = 0;

	private m_obj = {
		x:-0.1
	};

	private m_action: Tween<{x: number}> = null;
	private m_material: Material = null;
	private m_lightWidth: any = null;

    onLoad(){
		this.m_material = this.getComponent(Sprite).customMaterial;
		if (!this.m_material){
			return;
		}
		dynamicAtlasManager.enabled = false;
		this.m_material.setProperty("lightAngle", this.m_angle);
		this.m_lightWidth = this.m_material.getProperty("lightWidth");
		this.m_material.setProperty("lightWidth", 0);

		this.m_action = tween(this.m_obj).repeatForever(tween().delay(this.m_delayTime).to(this.m_time, { x: 1.1 }, {
			onStart: ()=>{
				this.m_material.setProperty("lightWidth", this.m_lightWidth);
			},
			progress: (start, end, current, time) => {
				const offset = start + (end - start) * time;
				this.m_material.setProperty("lightCenterPoint", new Vec2(offset, offset));
				return offset;
			},
			onComplete: ()=>{
				this.m_material.setProperty("lightWidth", 0);
			}
		}).call(()=>{
			this.m_obj.x = -0.1;
		}));
		this.scheduleOnce(()=>{
			this.m_action.start();
		}, this.m_afterTime);
	}

	onDestroy(){
		this.m_action.stop();	
		this.m_action = null;
		this.m_obj = null;
		this.m_material.setProperty("lightWidth", this.m_lightWidth);
	}
}
