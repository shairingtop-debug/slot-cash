import { _decorator, Component, Node, Label, Prefab, Sprite, Vec3, instantiate, UITransform, view, Canvas, find, Camera, tween, SpriteFrame, size, v3, Layers } from 'cc';
import HotUpdateManager from '../../Controller/HotUpdateManager';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import ResourcesManager from '../../Controller/ResourcesManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { HallSlot } from '../../Model/HallSlot';
import { GAME_DEFINE } from '../../Utils/GameDefine';
import { SubView } from './SubView';
import ConsoleLog from "../../Utils/ConsoleLog";
import {HttpManager} from "../../Controller/network/HttpManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotLoadingView
 * DateTime = Tue Dec 14 2021 14:35:52 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotLoadingView.ts
 * FileBasenameNoExtension = SlotLoadingView
 * URL = db://assets/Main/script/View/SubView/SlotLoadingView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

@ccclass('SlotLoadingView')
export class SlotLoadingView extends SubView {
	@property(Node)
	private m_showNode: Node = null;

	@property(Label)
	private m_lblStatus: Label = null;

	@property(Node)
	private m_effectNode: Node = null;

	@property(Node)
	private m_otherNode: Node = null;

	@property(SpriteFrame)
	private m_iconFrames: SpriteFrame[] = [];

	@property(Node)
	private m_contentNods: Node[] = [];

	private m_updateManager: HotUpdateManager = null;
	private m_gameName: string = null;
	private m_slotInfo: SlotCommon.HALL_SLOT_INFO = null;
	private m_offsetY: number[] = [0, 0, 0];
	private m_itemArr: Node[][] = [];

	private wheelRun(index: number) {
		let offset: number = 0;
		const tempItem = this.m_itemArr[index].shift();
		const height = tempItem.getComponent(UITransform).height;
		tempItem.position = new Vec3(0, this.m_offsetY[index] - height * 0.5);
		this.m_itemArr[index].push(tempItem);
		this.m_offsetY[index] -= height;
		offset = height;
		const speed = Math.abs(offset) / 200 * SlotCommon.SlotConfig.WHEEL_SPEED;
		const targetY = this.m_contentNods[index].position.y + offset;
		tween(this.m_contentNods[index]).to(speed, { position: new Vec3(0, targetY) }).call(() => {
			this.wheelRun(index);
		}).start();
	}

	showView(args: any, cb: () => void) {
		const slot: Node = args.node;
		const camera: Camera = find("Canvas").getComponentInChildren(Camera);
		const out = new Vec3();
		const wpos = slot.worldPosition;
		camera.convertToUINode(wpos, this.m_showNode, out);

		const slotShow: Node = instantiate(slot);
		const slotCpt = slotShow.getComponent(HallSlot);
		slotCpt.setLoadShow();
		slotShow.position = v3(out.x-view.getVisibleSize().width*0.5, out.y-view.getVisibleSize().height*0.5);
		slotShow.parent = this.m_showNode;
		this.m_gameName = args.getSlotName();
		this.m_slotInfo = args.getInfo();
		ConsoleLog.getInstance().flow(this, `showView ${this.m_gameName} ${JSON.stringify(this.m_slotInfo)}`);
		tween(slotShow).to(0.5, {scale: v3(0.8, 0.8, 0.8), position: v3(0, 100, 0)}).call(this.startLoadSlot.bind(this)).start();
		HttpManager.uploadEvent(this.m_gameName + "_load_start");
	}

	private startLoadSlot(){
		for (let i = 0; i < this.m_contentNods.length; i++) {
			const content = this.m_contentNods[i];
			this.m_itemArr[i] = [];
			for (let j = 0; j < 20; j++) {
				const isBlank: boolean = j % 2 == 0;
				const node = new Node();
				const nodeUI = node.addComponent(UITransform);
				let height = 60;
				if (isBlank) {
					nodeUI.contentSize = size(110, height);
				} else {
					node.addComponent(Sprite).spriteFrame = this.m_iconFrames[Math.floor(j / 2)];
				}
				node.position = v3(0, this.m_offsetY[i] - height * 0.5);
				node.parent = content;
				node.layer = Layers.Enum.UI_2D;
				this.m_itemArr[i].push(node);
				this.m_offsetY[i] -= height;
			}
		}

		this.wheelRun(0);
		this.wheelRun(1);
		this.wheelRun(2);
		this.m_effectNode.active = true;
		this.m_otherNode.active = true;
		if (GAME_DEFINE.HOT_UPDATE_URL_ROOT == null) {
			this.loadView();
			return;
		}
		this.m_updateManager = new HotUpdateManager(this.m_gameName, null);
		this.m_updateManager.alreadyNewVersionCb = this.alreadyNewVersionCb.bind(this);
		this.m_updateManager.checkErrorCb = this.checkErrorCb.bind(this);
		this.m_updateManager.hasNewVersionCb = this.hasNewVersionCb.bind(this);
		this.m_updateManager.updateErrorCb = this.updateErrorCb.bind(this);
		this.m_updateManager.updateCompleteCb = this.updateCompleteCb.bind(this);
		this.m_updateManager.updateProgressCb = this.updateProgressCb.bind(this);
		this.m_updateManager.checkUpdate();
	}

	private alreadyNewVersionCb() {
		this.loadView();
	}

	private checkErrorCb() {
		// Add By Zack@20230725
		if (this.hasLocalBundle(this.m_gameName)) {
			this.loadView();
			return;
		}
		this.scheduleOnce(() => {
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SLOT_LOADING_VIEW);
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW);
		}, 1);
	}

	private hasNewVersionCb(totalByte: number) {
		HttpManager.uploadEvent(this.m_gameName + "_update_start");
		this.m_lblStatus.node.active = true;
		this.m_lblStatus.string = "0%";
		this.m_updateManager.startUpdate();
	}

	private updateErrorCb() {
		HttpManager.uploadEvent(this.m_gameName + "_update_error");
		// Add By Zack@20230725
		if (this.hasLocalBundle(this.m_gameName)) {
			this.loadView();
			return;
		}
		this.scheduleOnce(() => {
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SLOT_LOADING_VIEW);
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW);
		}, 1);
	}

	private updateCompleteCb() {
		HttpManager.uploadEvent(this.m_gameName + "_update_success");
		this.m_lblStatus.string = "100%";
		this.loadView();
	}

	private updateProgressCb(percent: number, currBytes: number, totalByte: number) {
		percent = percent ? percent : 0;
		this.m_lblStatus.string = `${Math.floor(percent * 100)}%`;
	}

	private loadView() {
		ConsoleLog.getInstance().flow(this, `loadView ${this.m_gameName} ${JSON.stringify(this.m_slotInfo)}`);
		ResourcesManager.getInstance().loadBundle(this.m_gameName, (prefab: Prefab) => {
			if (!prefab) {
				HttpManager.uploadEvent(this.m_gameName + "_load_error");
				this.loadSlotViewError();
				return;
			}
			HttpManager.uploadEvent(this.m_gameName + "_load_success");
			NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_SLOT_SERVER_SUCCESS, () => {
				HttpManager.uploadEvent(this.m_gameName + "_connect_success");
				this.scheduleOnce(() => {
					UIManager.getInstance().addSlotView(prefab);
				}, 1);
			}, this);
			WSManager.getInstance().initSlot(this.m_slotInfo.url, this.m_slotInfo.machineCode);
		});
	}

	private hasLocalBundle(bundleName: String) {
		let dir = (jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'remote-asset/' + bundleName;
		if (jsb.fileUtils.isDirectoryExist(dir)) {
			return true;
		}

		return false;
	}

	private removeLocalBundle(bundleName: String) {
		ConsoleLog.getInstance().info(this, `removeLocalBundle ${bundleName}`);
		if (this.hasLocalBundle(bundleName)) {
			let dir = (jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'remote-asset/' + bundleName;
			let ret = jsb.fileUtils.removeDirectory(dir);
			ConsoleLog.getInstance().info(this, `removeLocalBundle ${ret}`);
		}
	}

	private loadSlotViewError() {
		this.removeLocalBundle(this.m_gameName);
		this.scheduleOnce(() => {
			UIManager.getInstance().closeView(VIEW_TYPE.SUB_VIEW, SUB_VIEW_NAME.SLOT_LOADING_VIEW);
			NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.CLOSE_SLOT_VIEW);
		}, 1);
	}

	onDestroy() {
		super.onDestroy();
		if (this.m_updateManager) {
			delete this.m_updateManager;
			this.m_updateManager = null;
		}
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_SLOT_SERVER_SUCCESS, this);
	}
}
