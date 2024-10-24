import { _decorator, Component, Node, Sprite, SpriteFrame, Label, Asset, TextAsset, AudioClip } from 'cc';
import { AudioManager } from '../../Controller/AudioManager';
import { HttpManager } from '../../Controller/network/HttpManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import ResourcesManager from '../../Controller/ResourcesManager';
import { ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AdSlotUpgradeItem, SEL_ITEM_INFO } from '../../Model/AdSlotUpgradeItem';
import ConsoleLog from '../../Utils/ConsoleLog';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotUpgradeView
 * DateTime = Mon Sep 05 2022 15:47:54 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotUpgradeView.ts
 * FileBasenameNoExtension = AdSlotUpgradeView
 * URL = db://assets/Main/script/View/SubView/AdSlotUpgradeView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('AdSlotUpgradeView')
export class AdSlotUpgradeView extends AlertView {
	@property(Node)
	private m_tableNode: Node = null;

	@property(Sprite)
	private m_seledIcon: Sprite = null;

	@property(Sprite)
	private m_seledName: Sprite = null;

	@property(Label)
	private m_lblSeledLevel: Label = null;

	@property(Label)
	private m_lblSeledNeed: Label = null;

	@property(AdSlotUpgradeItem)
	private m_items: AdSlotUpgradeItem[] = [];

	@property(AudioClip)
	private m_upgradeClip: AudioClip = null;

	private m_configData1_5: string[][] = null;
	private m_configData6_8: string[][] = null;
	private m_configData9: string[][] = null;
	private m_configData10: string[][] = null;

	private m_tableLabels: Label[][] = [];

	private m_seledIndex: number = 0;

	private m_symbolLevelList: number[] = [];

	private m_upgradeCb: (num:number)=>void = null;

	showView(args: any, cb: () => void) {
		this.m_symbolLevelList = args;

		let rowNodes = this.m_tableNode.children;
		for (let i = 0, count = rowNodes.length; i < count; i++) {
			this.m_tableLabels.push(rowNodes[i].getComponentsInChildren(Label));
		}

		NotificationCenter.getInstance().onEvent("sel_adslot_upgrade_item", this.updateUI.bind(this), this);

		for (let i = 0, count = this.m_items.length; i < count; i++) {
			this.m_items[i].initItem(i, this.m_symbolLevelList[i]);
		}

		this.m_items[0].isChecked = true;

		this.m_upgradeCb = cb;
	}

	onLoad(){
		super.onLoad();
	}

	private async updateUI(selInfo: SEL_ITEM_INFO){
		this.m_seledIndex = selInfo.index;
		this.m_seledIcon.spriteFrame = selInfo.icon;
		this.m_seledName.spriteFrame = selInfo.name;
		this.m_lblSeledLevel.string = String(selInfo.level);
		this.m_lblSeledNeed.string = String(selInfo.level);

		const tableConfig = await this.getConfigWitthIndex(this.m_seledIndex);
		for (let i = 0, count = this.m_tableLabels.length; i < count; i++) {
			const labels = this.m_tableLabels[i];
			const rowConfig = tableConfig[i+1];
			for (let j = 0; j < labels.length; j++){
				const label = labels[j];
				if(!label){
					continue;
				}
				if (!rowConfig) {
					label.node.active = false;
				} else {
					let index: number = 0;
					switch(j){
						case 0:
							break;
						case 1:
							index = selInfo.level;
							break;
						case 2:
							index = selInfo.level+1;
							break;
					}
					const dataStr = rowConfig[index];
					if (!dataStr || dataStr.length == 0){
						label.node.active = false;
					} else {
						label.string = dataStr;	
						label.node.active = true;
					}
					
				}
			}
		}
	}

	private async getConfigWitthIndex(index: number): Promise<string[][]>{
		switch(index){
			case 0:
			case 1:
			case 2:
			case 3:
			case 4:
				if(!this.m_configData1_5){
					this.m_configData1_5 = await this.loadConfigWithName("adslot1-5");
				}
				return this.m_configData1_5;
			case 5:
			case 6:
			case 7:
				if (!this.m_configData6_8) {
					this.m_configData6_8 = await this.loadConfigWithName("adslot6-8");
				}
				return this.m_configData6_8;
			case 8:
				if (!this.m_configData9) {
					this.m_configData9 = await this.loadConfigWithName("adslot9");
				}
				return this.m_configData9;
			case 9:
				if (!this.m_configData10) {
					this.m_configData10 = await this.loadConfigWithName("adslot10");
				}
				return this.m_configData10;
		}
	}

	private async loadConfigWithName(name: string){
		const asset = await ResourcesManager.getInstance().getResWithPath("configs/"+name, TextAsset);
		let configArr: string[] = asset.text.split("\r\n");
		if (configArr.length === 0) {
			ConsoleLog.getInstance().error(this, "parse csv config file error:" + name);
			return;
		}

		const config: string[][] = [];
		for (let i = 0, count = configArr.length; i<count; i++){
			const rowStr = configArr[i];
			config.push(rowStr.split(","));
		}

		return config;
	}

	private onClickNext(){
		this.m_seledIndex++;
		if (this.m_seledIndex>=this.m_items.length){
			this.m_seledIndex = 0;
		}
		this.m_items[this.m_seledIndex].isChecked = true;
	}

	private onClickPre(){
		this.m_seledIndex--;
		if (this.m_seledIndex < 0) {
			this.m_seledIndex = this.m_items.length-1;
		}
		this.m_items[this.m_seledIndex].isChecked = true;
	}

	private onClickUpgrade(){
		UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
		HttpManager.adSlotUpgradeSymbol(this.m_seledIndex+1, (isSuccess: boolean)=>{
			UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
			if(isSuccess){
				AudioManager.getInstance().playSound(this.m_upgradeClip);
				this.m_upgradeCb && this.m_upgradeCb(this.m_symbolLevelList[this.m_seledIndex]);
				this.m_symbolLevelList[this.m_seledIndex]++;
				this.m_items[this.m_seledIndex].initItem(this.m_seledIndex, this.m_symbolLevelList[this.m_seledIndex]);
				this.m_lblSeledLevel.string = String(this.m_symbolLevelList[this.m_seledIndex]);
				this.m_lblSeledNeed.string = String(this.m_symbolLevelList[this.m_seledIndex]);
			}
		});
	}

	private onClickClose(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.AD_SLOT_UPGRADE_VIEW);
	}

	onDestroy(){
		super.onDestroy();
		ResourcesManager.getInstance().releaseResWithPath("configs/adslot1-5", TextAsset);
		ResourcesManager.getInstance().releaseResWithPath("configs/adslot6-8", TextAsset);
		ResourcesManager.getInstance().releaseResWithPath("configs/adslot9", TextAsset);
		ResourcesManager.getInstance().releaseResWithPath("configs/adslot10", TextAsset);
		NotificationCenter.getInstance().offEvent("sel_adslot_upgrade_item", this);
	}
}
