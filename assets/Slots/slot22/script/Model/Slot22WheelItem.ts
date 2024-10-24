
import { _decorator, Component, Node, sp, tween, AudioClip, Tween, macro } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotWheelItem } from '../../../../Main/script/Model/SlotWheelItem';
import ConsoleLog from '../../../../Main/script/Utils/ConsoleLog';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot22WheelItem
 * DateTime = Fri Dec 17 2021 17:12:12 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot22WheelItem.ts
 * FileBasenameNoExtension = Slot22WheelItem
 * URL = db://assets/Slots/slot22/script/Model/Slot22WheelItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('Slot22WheelItem')
export class Slot22WheelItem extends SlotWheelItem {
	@property(sp.Skeleton)
	private m_spine: sp.Skeleton = null;

	@property(sp.SkeletonData)
	private m_spineData: sp.SkeletonData[] = [];

	@property(AudioClip)
	private m_coffinOpenClip: AudioClip = null;

	@property(AudioClip)
	private m_enterSpecialClips: AudioClip[] = [];

	private m_isLighting: boolean = false;

	setItem(frameName: string, isBlur: boolean = true){
		this.closeLight();
		this.m_isLighting = false;
		super.setItem(frameName, isBlur);
		this.m_spine.skeletonData = null;
		this.m_icon.node.active = true;
	}

	showAni(wheelIndex: number = -1){
		if(wheelIndex<0){
			return;
		}
		const spineIndex = this.findFrameIndexWithName("Coffin");
		this.m_spine.skeletonData = this.m_spineData[spineIndex];
		this.m_icon.node.active = false;
		this.m_spine.node.active = true;
		this.m_spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
			if (entry.animation.name == "anim_duang") {
				AudioManager.getInstance().playSound(this.m_coffinOpenClip);
				NotificationCenter.getInstance().emitEvent("wheel_open_coffin", this.node.worldPosition);
				NotificationCenter.getInstance().emitEvent("show_coffin_ani", this.node.worldPosition);
				tween(this.node).delay(1).call(()=>{
					NotificationCenter.getInstance().emitEvent("wheel_show_coffin", wheelIndex + 1);
				}).start();
			}
			if (entry.animation.name == "anim_chufa") {
				this.m_spine.setCompleteListener(null);
				if (wheelIndex == 2) {
					NotificationCenter.getInstance().emitEvent("wheel_item_show_win");
				}
			}
		});
		this.m_spine.setAnimation(0, "anim_duang", false);
		this.m_spine.addAnimation(0, "anim_chufa", false);
	}

	showWinLight(lineIndex: number, totalLine: number){
		if(this.m_isLighting){
			this.unscheduleAllCallbacks();
			this.scheduleOnce(()=>{
				this.m_spine.node.active = true;
				this.m_icon.node.active = false;
				this.m_spine.setAnimation(0, "animation", true);
			}, 0.1);
			return;
		}
		this.m_isLighting = true;
		super.showLight();
		const frameName = this.m_icon.spriteFrame.name;
		if (frameName == "Blank" || frameName == "Coffin") {
			return;
		}
		const spineIndex = this.findFrameIndexWithName(frameName);
		this.m_spine.skeletonData = this.m_spineData[spineIndex];
		if (frameName == "Bonus") {
			this.m_icon.node.active = false;
			this.m_spine.node.active = true;
			const clipIndex = Math.random()>0.5?0:1; 
			AudioManager.getInstance().playSound(this.m_enterSpecialClips[clipIndex]);
			this.m_spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
				if (entry.animation.name == "anim_chufa") {
					this.m_spine.setCompleteListener(null);
					NotificationCenter.getInstance().emitEvent("enter_special");
				}
			});
			this.m_spine.setAnimation(0, "anim_duang", false);
			this.m_spine.addAnimation(0, "anim_chufa", false);
		} else {
			if (totalLine == 1){
				this.m_icon.node.active = false;
				this.m_spine.node.active = true;
				this.m_spine.setAnimation(0, "animation", true);
			} else {
				let tmpIndex: number = lineIndex;
				this.schedule(() => {
					if (tmpIndex == lineIndex){
						this.m_spine.node.active = true;
						this.m_icon.node.active = false;
						this.m_spine.setAnimation(0, "animation", false);
					} else {
						this.m_spine.node.active = false;
						this.m_icon.node.active = true;
					}
					tmpIndex++;
					tmpIndex >= totalLine && (tmpIndex=0);
				}, 2, macro.REPEAT_FOREVER, lineIndex*2 + 0.1);
			}
		}
	}

	closeLight(){
		this.m_isLighting = false;
		super.closeLight();
		this.unscheduleAllCallbacks();
		this.m_spine.setCompleteListener(null);
		this.m_spine.node.active = false;
		this.m_icon.node.active = true;
	}

	showStopAni(){
		if (!this.m_icon.spriteFrame) {
			return;
		}
		const frameName = this.m_icon.spriteFrame.name;
		if (frameName == "Bonus") {
			this.m_spine.setAnimation(0, "animation", false);
		} else if (frameName == "Coffin") {
			this.m_spine.addAnimation(0, "anim_chufa", false);
		}
	}
}
