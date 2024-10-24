
import { _decorator, Component, Node, Toggle, Label, ProgressBar, v3, Layers, Sprite, color, Prefab } from 'cc';
import { JSB } from 'cc/env';
import HotUpdateManager from '../Controller/HotUpdateManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { PlatformManager } from '../Controller/platform/PlatformManager';
import { SlotCommon } from '../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../Controller/UIManager';
import ConsoleLog from '../Utils/ConsoleLog';
import CustomTools from '../Utils/CustomTools';
import { GAME_DEFINE } from '../Utils/GameDefine';
import { CustomCommonButton } from './CustomCommonButton';
import {HttpManager} from "../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = HallSlot
 * DateTime = Fri Nov 26 2021 15:36:45 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HallSlot.ts
 * FileBasenameNoExtension = HallSlot
 * URL = db://assets/Main/script/Model/HallSlot.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
 
@ccclass('HallSlot')
export class HallSlot extends Component {
	@property({ type: Prefab, displayName:'' })
	private slotLoadingView: Prefab = null;

	@property(Label)
	private m_lblJackpot: Label = null;

	@property(Toggle)
	private m_btnFavorite: Toggle = null;

	@property(Node)
	private m_lockNode: Node = null;

	@property(Label)
	private m_lblLevel: Label = null;

	@property(Node)
	private m_downloadNode: Node = null;

	@property(Node)
	private m_btnDownload: Node = null;

	@property(ProgressBar)
	private m_progressBar: ProgressBar = null;

	@property(Label)
	private m_lblProgress: Label = null;

	@property(Node)
	private m_tagNewNode: Node = null;

	@property(Node)
	private m_tagHotNode: Node = null;

	private m_isDownloading: boolean = false;

	private m_info: SlotCommon.HALL_SLOT_INFO = null;

	onLoad(){
		this.node.scale = v3(0.9, 0.9, 0.9);

		NotificationCenter.getInstance().onEvent("hall_slot_click", (name: string)=>{
			if(name == this.node.name){
				console.log(name);
				UIManager.getInstance().addViewByPrefab(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SLOT_LOADING_VIEW, this.slotLoadingView, true, this);
				NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SLOT_READY);
				SlotCommon.HallConfig.SLOT_IS_LOADING = true;
			}
		}, this);
	}

	initSlot(info: SlotCommon.HALL_SLOT_INFO) {
		// ConsoleLog.getInstance().flow(this, `initSlot ${this.node.name} ${JSON.stringify(info)}`);
		this.m_info = info;
		info.is_unlock = !info.machineOpenLevel || info.machineOpenLevel<=SlotCommon.HallConfig.USER_INFO_DATA.level;
		// Modify By Zack@20230717
		if (!info.is_unlock && SlotCommon.HallConfig.VIP_INFO_DATA) {
			info.is_unlock = !info.machineVipLevel || info.machineVipLevel<=SlotCommon.HallConfig.VIP_INFO_DATA.vipLevel;
		}
		this.m_btnFavorite.isChecked = info.is_fav;
		this.m_lockNode.active = !info.is_unlock;
		if (info.is_unlock) {
			if (!this.isDownload()) {
				this.m_downloadNode.active = true;
				this.m_btnFavorite.node.active = false;
			} else {
				this.m_downloadNode.active = false;
				this.m_btnFavorite.node.active = true;
			}
			this.node.getChildByName("bg").getComponent(Sprite).color = color(255, 255, 255, 255);
		} else {
			this.m_downloadNode.active = false;
			this.m_btnFavorite.node.active = false;
			this.node.getChildByName("bg").getComponent(Sprite).color = color(142, 142, 142, 255);
			this.m_btnFavorite.node.active = false;
			// Modify By Zack@20230717
			// this.m_lblLevel.string = "FROM LEVEL "+String(info.machineOpenLevel ? info.machineOpenLevel: 99);
			this.m_lblLevel.string = "LEVEL"+String(info.machineOpenLevel ? info.machineOpenLevel: 99);
			this.m_lblLevel.string += " / VIP"+String(info.machineVipLevel ? info.machineVipLevel-1 : 5);
		}

		if (info.jackpot) {
			this.initJackpotSlot(info);
		}

		this.m_tagHotNode.active = info.displayState == 3;
		this.m_tagNewNode.active = info.displayState == 2;
	}

	getSlotName(): string{
		return this.node.name;
	}

	getInfo(): SlotCommon.HALL_SLOT_INFO {
		return this.m_info;
	}

	setInfo(info: SlotCommon.HALL_SLOT_INFO) {
		this.m_info = info;
	}

	setLoadShow(){
		this.m_btnFavorite.node.active = false;
		this.m_lockNode.active = false;
		this.m_downloadNode.active = false;
		this.m_tagNewNode.active = false;
		this.m_tagHotNode.active = false;
		this.getComponent(CustomCommonButton).interactable = false;
	}

	private isDownload(): boolean{
		if(JSB) {
			const localManifestPath: string = (jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'remote-asset/' + this.node.name + "/project.manifest";
			//先检测本地是否已经存在子游戏版本控制文件 
			if (jsb.fileUtils.isFileExist(localManifestPath)) {
				ConsoleLog.getInstance().info(this, this.node.name + ":Downloaded");
				return true;
			} else {
				ConsoleLog.getInstance().info(this, this.node.name + ":UnDownload");
				return false;
			}
		} else {
			return true;
		}
	}

	private initJackpotSlot(info: SlotCommon.HALL_SLOT_INFO) {
		let jackpotNum: number = Number(info.jackpot);

		this.m_lblJackpot.string = CustomTools.bigNumber2Str(jackpotNum);

		this.schedule(() => {
			jackpotNum++;
			if(jackpotNum >= 999999999999){
				jackpotNum = Number(info.jackpot);
			}
			this.m_lblJackpot.string = CustomTools.bigNumber2Str(jackpotNum);
		}, 0.01);
	}

	private onClickFavorite() {
		//告诉服务器点击了
		
	}

	private onClickSlot(){
		if (this.m_lockNode.active){
			HttpManager.uploadEvent(this.node.name + "_locked");
			// UIManager.getInstance().showToast("Raising your level or become vip can unlock more slots");
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_BET_ALERT_VIEW, 1);
			return;
		}
		PlatformManager.getInstance().postEvent(this.node.name + GAME_DEFINE.POST_EVENT_NAME.EVENT_CLICK);
		ConsoleLog.getInstance().info(this, this.node.name);
		if(this.m_downloadNode.active){
			HttpManager.uploadEvent(this.node.name + "_down_start");
			this.startDownload();
		} else {
			HttpManager.uploadEvent(this.node.name + "_start");
			this.loadView();
		}
	}

	private startDownload(){
		if (this.m_isDownloading){
			return;
		}
		this.m_isDownloading = true;
		if(GAME_DEFINE.HOT_UPDATE_URL_ROOT == null){
			this.loadView();
			return;
		}
		this.m_btnDownload.active = false;
		this.m_progressBar.node.active = true;
		this.m_progressBar.progress = 0;
		this.m_lblProgress.string = "0%";
		const updateManager = new HotUpdateManager(this.node.name, null);
		updateManager.alreadyNewVersionCb = ()=>{
			this.m_progressBar.progress = 1;
			this.m_lblProgress.string = "100%";
			this.m_downloadNode.active = false;
			this.m_btnFavorite.node.active = true;
			this.loadView();
		};
		updateManager.checkErrorCb = ()=>{
			HttpManager.uploadEvent(this.node.name + "_check_error");
			this.m_isDownloading = false;
			this.m_btnDownload.active = true;
			this.m_progressBar.node.active = false;
		};
		updateManager.hasNewVersionCb = ()=>{
			updateManager.startUpdate();
		};
		updateManager.updateErrorCb = ()=>{
			HttpManager.uploadEvent(this.node.name + "_down_error");
			this.m_isDownloading = false;
			this.m_btnDownload.active = true;
			this.m_progressBar.node.active = false;
		};
		updateManager.updateCompleteCb = ()=>{
			HttpManager.uploadEvent(this.node.name + "_down_success");
			this.m_progressBar.progress = 1;
			this.m_lblProgress.string = "100%";
			this.m_downloadNode.active = false;
			this.m_btnFavorite.node.active = true;
			if (UIManager.getInstance().getHasViewInHall()){
				return;
			}
			this.loadView();
		};
		updateManager.updateProgressCb = (percent: number, currBytes: number, totalByte: number)=>{
			percent = percent ? percent : 0;
			this.m_progressBar.progress = percent;
			this.m_lblProgress.string = `${percent==0?"0":Math.floor(percent * 100)}%`;
		};
		updateManager.checkUpdate();
	}

	private loadView() {
		//进入老虎机界面
		this.m_isDownloading = false;
		if(SlotCommon.HallConfig.SLOT_IS_LOADING || UIManager.getInstance().getHasViewInHall()){
			return;
		}
		const name = this.node.name;
		UIManager.getInstance().closeAllView();
		if(this.node.parent.name == "Slot1"){
			PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.GUIDE_STEP3);
			NotificationCenter.getInstance().offEvent("hall_slot_click", this);
		}
		NotificationCenter.getInstance().emitEvent("hall_slot_click", name);
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("hall_slot_click", this);
	}
}
