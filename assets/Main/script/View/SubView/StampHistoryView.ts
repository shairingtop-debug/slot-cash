
import { _decorator, Component, Node, Prefab, instantiate } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { NotificationCenter } from '../../Controller/NotificationCenter';
import { SlotCommon } from '../../Controller/SlotCommon';
import { StampHistroyItem } from '../../Model/StampHistroyItem';
import { StampSubExtends } from './StampSubExtends';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampHistoryView
 * DateTime = Thu May 05 2022 18:48:22 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampHistoryView.ts
 * FileBasenameNoExtension = StampHistoryView
 * URL = db://assets/Main/script/View/SubView/StampHistoryView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampHistoryView')
export class StampHistoryView extends StampSubExtends {
	@property(Node)
	private m_listContent: Node = null;

	@property(Prefab)
	private m_itemPrefab: Prefab = null;

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_STAMP_HISTROY_LIST, this.initItems.bind(this), this);
	}

	onEnable(){
		WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_STAMP_HISTROY);
	}

	onDisable(){
		this.m_listContent.destroyAllChildren();
	}

	async initItems(histroyList){
		for (let i = 0, count = histroyList.length; i<count; i++){
			const info = histroyList[i];
			let item = instantiate(this.m_itemPrefab);
			await item.getComponent(StampHistroyItem).initItem(i + 1, { id: info['stampId'], star: info['star'], time: info['firstTime'], source: info['firstType']});
			item.parent = this.m_listContent;
		}
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.HALL_NOTIFICATION_NAME.ON_RECV_STAMP_HISTROY_LIST, this);
	}
}
