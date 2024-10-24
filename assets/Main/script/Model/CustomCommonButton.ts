
import { _decorator, Button, EventTouch, AudioClip } from 'cc';
import { AudioManager } from '../Controller/AudioManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = CustomCommonButton
 * DateTime = Fri Dec 03 2021 14:32:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = CustomCommonButton.ts
 * FileBasenameNoExtension = CustomCommonButton
 * URL = db://assets/Main/script/Model/CustomCommonButton.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

@ccclass('CustomCommonButton')
export class CustomCommonButton extends Button {
	@property(AudioClip)
	private m_clickClip: AudioClip = null;

	@property(AudioClip)
	private m_disClickClip: AudioClip = null;

	_onTouchBegan = function (event: EventTouch){
		if (!this._interactable || !this.enabledInHierarchy) {
			AudioManager.getInstance().playSound(this.m_disClickClip);
			return; 
		}

		this._pressed = true;
		this._updateState();
		if (event) {
			event.propagationStopped = true;
		}

		AudioManager.getInstance().playSound(this.m_clickClip);
	}
}
