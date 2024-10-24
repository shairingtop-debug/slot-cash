
import { _decorator, AudioSource, assert, AudioClip } from 'cc';
import { LocalConfigManager, SYSTEM_CONFIG_NAME } from './LocalConfigManager';
import ResourcesManager from './ResourcesManager';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AudioManager
 * DateTime = Fri Dec 03 2021 10:28:34 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AudioManager.ts
 * FileBasenameNoExtension = AudioManager
 * URL = db://assets/Main/script/Controller/AudioManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
@ccclass('AudioManager')
export class AudioManager {
    private static m_instance: AudioManager = null;

	private m_bgmAudio: AudioSource= null;
	private m_soundAudio: AudioSource = null;

	private m_currBgmClip: AudioClip = null;

	private m_soundSwitch: boolean = true;
	private m_musicSwitch: boolean = true;

	private constructor(){
		this.m_musicSwitch = LocalConfigManager.getInstance().getSystemConfig(SYSTEM_CONFIG_NAME.MUSIC_SWITCH) as boolean;
		this.m_soundSwitch = LocalConfigManager.getInstance().getSystemConfig(SYSTEM_CONFIG_NAME.SOUND_SWITCH) as boolean;
	}

	static getInstance(): AudioManager{
		if(!this.m_instance){
			this.m_instance = new AudioManager();
		}
		return this.m_instance;
	}

	init(bgmAudio: AudioSource, soundAudio: AudioSource){
		this.m_bgmAudio = bgmAudio;
		this.m_soundAudio = soundAudio;
	}

	getSetting(isMusic: boolean){
		return isMusic?this.m_musicSwitch:this.m_soundSwitch;
	}

	updateSetting(isMusic: boolean){
		if(isMusic){
			this.m_musicSwitch = !this.m_musicSwitch;
			if(this.m_musicSwitch){
				this.playMusic(this.m_bgmAudio.clip, true);
			} else {
				this.stopMusic();
			}
			LocalConfigManager.getInstance().setSystemConfig(SYSTEM_CONFIG_NAME.MUSIC_SWITCH, this.m_musicSwitch);
		} else {
			this.m_soundSwitch = !this.m_soundSwitch;
			if (!this.m_soundSwitch) {
				this.closeSound();
			}
			LocalConfigManager.getInstance().setSystemConfig(SYSTEM_CONFIG_NAME.SOUND_SWITCH, this.m_musicSwitch);
		}
	}

	playMusic(clip: AudioClip, loop: boolean, audioSource?: AudioSource){
		if (!clip) {
			return;
		}
		if(!this.m_bgmAudio){
			assert(audioSource, 'AudioManager not inited!');
		}
		if(!audioSource){
			audioSource = this.m_bgmAudio;
			if (!this.m_musicSwitch) {
				return;
			}
		} else {
			if (!this.m_soundSwitch) {
				return;
			}
		}
		audioSource.loop = loop;
		if(audioSource.clip){
			audioSource.stop();
		}
		audioSource.clip = clip;
		audioSource.play();
	}

	playSequenceMusic(startClip : AudioClip, secondClip : AudioClip, loop : boolean, audioSource?: AudioSource) {
		if(!startClip || !secondClip){
			return;
		}

		if(!audioSource){
			audioSource = this.m_bgmAudio;
			if (!this.m_musicSwitch) {
				return;
			}
		} else {
			if (!this.m_soundSwitch) {
				return;
			}
		}

		assert(audioSource.node);

		audioSource.loop = false;
		if(audioSource.clip) {
			audioSource.stop();
		}
		
		audioSource.clip = startClip;
		audioSource.play();
		if(audioSource.node?.isValid){
			audioSource.node.off(AudioSource.EventType.ENDED);
			audioSource.node.once(AudioSource.EventType.ENDED,()=>{
				audioSource.loop = loop;
				audioSource.clip = secondClip;
				audioSource.play();
			})
		}
	}

	pauseMusic(audioSource?: AudioSource){
		if (!audioSource) {
			audioSource = this.m_bgmAudio;
		}
		assert(audioSource, 'AudioManager not inited!');
		audioSource.clip && audioSource.pause();
	}

	resumeMusic(audioSource?: AudioSource) {
		if (!audioSource) {
			audioSource = this.m_bgmAudio;
		}
		assert(audioSource, 'AudioManager not inited!');
		audioSource.clip && audioSource.play();
	}

	stopMusic(audioSource?: AudioSource){
		if (!audioSource) {
			audioSource = this.m_bgmAudio;
		}
		assert(audioSource, 'AudioManager not inited!');
		if(audioSource.node?.isValid) {
			audioSource.node.off(AudioSource.EventType.ENDED);
		}
		audioSource.clip && audioSource.stop();
	}

	closeMusic(){
		this.updateSetting(true);
	}

	playSound(clip: AudioClip, audioSource?: AudioSource){
		if(!clip){
			return;
		}
		if (!this.m_soundSwitch) {
			return;
		}
		if (!audioSource){
			audioSource = this.m_soundAudio;
		}
		assert(audioSource, 'AudioManager not inited!');
		audioSource.playOneShot(clip);
	}

	closeSound(audioSource?: AudioSource){
		if (!audioSource) {
			audioSource = this.m_soundAudio;
		}
		audioSource.stop();
	}
}
