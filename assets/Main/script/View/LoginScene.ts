
import { _decorator, Node, Label, director, AudioSource, ProgressBar, game, Asset, sys, Prefab } from 'cc';
import { JSB } from 'cc/env';
import { AudioManager } from '../Controller/AudioManager';
import { FixedScreen } from '../Controller/FixedScreen';
import HotUpdateManager from '../Controller/HotUpdateManager';
import { LocalConfigManager } from '../Controller/LocalConfigManager';
import { HttpManager } from '../Controller/network/HttpManager';
import WSManager from '../Controller/network/WSManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { PlatformManager } from '../Controller/platform/PlatformManager';
import { SlotCommon } from '../Controller/SlotCommon';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import CustomTools from '../Utils/CustomTools';
import { GAME_DEFINE } from '../Utils/GameDefine';
import ConsoleLog from "../Utils/ConsoleLog";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = LoginScene
 * DateTime = Thu Nov 25 2021 19:30:58 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = LoginScene.ts
 * FileBasenameNoExtension = LoginScene
 * URL = db://assets/Main/script/View/LoginScene.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

@ccclass('LoginScene')
export class LoginScene extends FixedScreen {
	@property({ type: Prefab, displayName:'' })
	private networkAlertView: Prefab = null;

	@property({ type: Prefab, displayName:'' })
	private newVersionAlertView: Prefab = null;

	@property(AudioSource)
	private m_bgmSource: AudioSource = null;

	@property(AudioSource)
	private m_soundSource: AudioSource = null;

	@property(Label)
	private m_lblVersion: Label = null;

	@property(Label)
	private m_lblStatus: Label = null;

	@property(ProgressBar)
	private m_progressBar: ProgressBar = null;

	@property(Label)
	private m_lblProgress: Label = null;

	@property(Node)
	private m_btnGuest: Node = null;

	@property(Node)
	private m_btnPhone: Node = null;

	@property(Node)
	private m_loadingNode: Node = null;

	@property(Asset)
	private m_manifest: Asset = null;

	@property(Prefab)
	private m_loginPrefab: Prefab = null;

	@property(Prefab)
	private m_registerPrefab: Prefab = null;

	private m_updateManager: HotUpdateManager = null;
	private m_totalBytes: string = "0M";
	private m_currPercent: number = 0;
	private m_isFirstUpdate: boolean = true;		//是否是首次更新
	private m_autoRetryUpdateTimes: number = 0;		//自动尝试重新更新的次数

    onLoad(){
		super.onLoad();
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_ENTER);
		UIManager.getInstance().init(this.node);

		this.m_lblStatus.string = "Check update...";
		// Modify By Zack@20230510
		this.checkAppVersion();
		this.initResVersion();
		this.alreadyNewVersionCb();
		ConsoleLog.getInstance().flow(this, `onLoad`);
		AudioManager.getInstance().init(this.m_bgmSource, this.m_soundSource);

		// Add By Zack@20230531
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_NETWORK_VIEW, ()=>{
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, this.networkAlertView);
		}, this);
	}

	private checkAppVersion(){
		const localVersionInfo = LocalConfigManager.getInstance().getLocalVersion();
		const localVersion: string = localVersionInfo.version;
		const appVersion: string = PlatformManager.getInstance().getAppVersion();
		const currTime = new Date().getTime();
		const localTime = localVersionInfo.time;
		const isTimeout: boolean = localTime ? (currTime-Number(localTime))/3600/24/1000>=3 : false;
		if (CustomTools.compareVersion(appVersion, localVersion)) {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.NEW_VERSION_VIEW, this.newVersionAlertView, false, isTimeout, () => {
				this.initUpdate();
			});
		} else {
			HttpManager.checkVersion((isSuccess: boolean, onlineVersion: string) => {
				if(!isSuccess){
					this.initUpdate();
					return;
				}
				if (CustomTools.compareVersion(appVersion, onlineVersion)) {
					LocalConfigManager.getInstance().setLocalVersion(onlineVersion, currTime);
					UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.NEW_VERSION_VIEW, this.newVersionAlertView, false, false, () => {
						this.initUpdate();
					});
				} else {
					this.initUpdate();
				}
			});
		}
	}

	private initResVersion() {
		let resVersionFile = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'remote-asset/Hall/project.manifest');
		let resVersionContent = jsb.fileUtils.getStringFromFile(resVersionFile);
		if (resVersionContent) {
			let resConfig = JSON.parse(resVersionContent);
			if (resConfig && resConfig.version) {
				this.m_lblVersion.string = resConfig.version;
				SlotCommon.HallConfig.GAME_RES_VERSION = resConfig.version;
			}
		}
	}

	private initUpdate(){
		if(!JSB){
			this.alreadyNewVersionCb();
			return;
		}

		if (this.m_updateManager) {
			delete this.m_updateManager;
			this.m_updateManager = null;
		}
		this.m_updateManager = new HotUpdateManager("Main", this.m_lblVersion, this.m_manifest);
		this.m_updateManager.alreadyNewVersionCb = this.alreadyNewVersionCb.bind(this);
		this.m_updateManager.checkErrorCb = this.checkErrorCb.bind(this);
		this.m_updateManager.hasNewVersionCb = this.hasNewVersionCb.bind(this);
		this.m_updateManager.updateErrorCb = this.updateErrorCb.bind(this);
		this.m_updateManager.updateCompleteCb = this.updateCompleteCb.bind(this);
		this.m_updateManager.updateProgressCb = this.updateProgressCb.bind(this);
		this.m_updateManager.checkUpdate();
	}

	private checkDevice(){
		this.m_loadingNode.active = true;
		const deviceId = PlatformManager.getInstance().getDeviceId();
		HttpManager.checkDeviceId(deviceId, null, (status: boolean, isB: boolean, msg: string) => {
			if (!status) {
				this.m_loadingNode.active = false;
				msg && UIManager.getInstance().showToast(msg);
				UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, this.networkAlertView, false, null, () => {
					this.checkDevice();
				});
				return;
			}
			// Modify By Zack@20230510
			isB = true;
			SlotCommon.HallConfig.IS_B = isB;
			// Modify By Zack@20230628
			if(isB){
				this.m_loadingNode.active = false;
				this.m_btnGuest.active = true;
				this.m_btnGuest.parent.active = true;
				this.m_btnPhone.active = true;
			} else {
				this.m_loadingNode.active = false;
				this.m_btnGuest.parent.active = true;
				this.m_btnPhone.active = false;
			}
		});
	}

	private onClickGuest(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_GUEST_CLICK);
		this.m_loadingNode.active = true;
		this.m_btnGuest.parent.active = false;
		const deviceId = PlatformManager.getInstance().getDeviceId();
		HttpManager.guestLogin(deviceId, null, (status: boolean, msg?: string) => {
			if (!status) {
				PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_GUEST_FAILED + msg);
				msg && UIManager.getInstance().showToast(msg);
				this.m_btnGuest.parent.active = true;
				this.m_loadingNode.active = false;
				return;
			}
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_GUEST_SUCCESS);
		});
	}

	private onClickFacebook(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_CLICK);
		this.m_loadingNode.active = true;
		this.m_btnGuest.parent.active = false;
		PlatformManager.getInstance().facebookLogin((status: boolean, msg?: string) => {
			if (!status) {
				this.m_loadingNode.active = false;
				this.m_btnGuest.parent.active = true;
				msg && UIManager.getInstance().showToast(msg);
				return;
			}
		});
	}

	private onClickPhone(){
		PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_PHONE_CLICK);
		const phone = LocalConfigManager.getInstance().getLastLoginPhone();
		if (phone) {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_LOGIN_VIEW, this.m_loginPrefab);
		} else {
			UIManager.getInstance().addViewByPrefab(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PHONE_REGISTER_VIEW, this.m_registerPrefab);
		}
	}

	private alreadyNewVersionCb() {
		this.m_loadingNode.active = true;
		this.m_lblStatus.node.parent.active = false;
		this.m_lblStatus.string = "Server Connecting, Please wait...";
		this.m_lblProgress.string = "100%";
		this.m_progressBar.progress = 1;
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_HALL_SERVER_SUCCESS, () => {
			HttpManager.uploadEvent(SlotCommon.EVENTS.HALL_SOCKET_CONNECTED);
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOBBY_CONNECT_SUCCESS);
			this.m_lblStatus.string = "Connect Success!";
			director.loadScene("MainScene");
		}, this);
		let playerId: string = LocalConfigManager.getInstance().getPlayerId();
		PlatformManager.getInstance().initDevice(() => {
			if (!playerId) {
				this.checkDevice();
			} else {
				const deviceId = PlatformManager.getInstance().getDeviceId();
				HttpManager.checkDeviceId(deviceId, playerId, (status: boolean, isB: boolean, msg: string)=>{
					if (!status) {
						this.m_loadingNode.active = false;
						this.m_btnGuest.parent.active = true;
						msg && UIManager.getInstance().showToast(msg);
						return;
					}
					// Modify By Zack@20230510
					isB = true;
					SlotCommon.HallConfig.IS_B = isB;
					HttpManager.uploadEvent(SlotCommon.EVENTS.LOGIN_AUTO_SUCCESS);
					WSManager.getInstance().initHall();
				});
			}
		});
	}

	private checkErrorCb() {
		if(this.m_isFirstUpdate){
			this.alreadyNewVersionCb();
			return;
		}
		if (this.m_autoRetryUpdateTimes < 3) {
			this.m_autoRetryUpdateTimes++;
			this.scheduleOnce(() => {
				this.initUpdate();
			}, 2);
			return;
		}
		this.m_autoRetryUpdateTimes = 0;
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, this.networkAlertView, false, null, () => {
			this.m_isFirstUpdate = true;
			this.initUpdate();
		});
	}

	private hasNewVersionCb(totalByte: number) {
		if(this.m_currPercent == 0){
			this.m_totalBytes = `${(totalByte / 1024 / 1024).toFixed(2)}M`;
			this.m_lblStatus.string = `0M/${this.m_totalBytes}`;
			this.m_lblProgress.string = "0%";
			this.m_progressBar.node.active = true;
		}
		this.m_updateManager.startUpdate();
	}

	private updateErrorCb() {
		if(this.m_autoRetryUpdateTimes < 3){
			this.m_autoRetryUpdateTimes++;
			this.m_isFirstUpdate = false;
			this.scheduleOnce(()=>{
				this.initUpdate();
			}, 2);
			return;
		}
		this.m_autoRetryUpdateTimes = 0;
		UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, this.networkAlertView, false, null, () => {
			this.initUpdate();
		});
	}

	private updateCompleteCb() {
		this.m_lblProgress.string = "100%";
		this.m_lblStatus.string = `${this.m_totalBytes}/${this.m_totalBytes}`;
		this.m_progressBar.progress = 1;
		this.scheduleOnce(()=>{
			game.restart();
		}, 1);
	}

	private updateProgressCb(percent: number, currBytes: number, totalByte: number) {
		percent = percent?percent:0;
		if(percent<this.m_currPercent){
			return;
		}
		this.m_currPercent = percent;
		this.m_lblProgress.string = `${percent == 0 ? "0%" :(percent * 100).toFixed(2)}%`;
		this.m_lblStatus.string = `${currBytes == 0 ? 0 : (currBytes / 1024 / 1024).toFixed(2)}M/${(totalByte / 1024 / 1024).toFixed(2)}M`;
		this.m_progressBar.progress = percent;
	}

	onDestroy(){
		if (this.m_updateManager) {
			delete this.m_updateManager;
			this.m_updateManager = null;
		}
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_NETWORK_VIEW, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_HALL_SERVER_SUCCESS, this);
	}
}
