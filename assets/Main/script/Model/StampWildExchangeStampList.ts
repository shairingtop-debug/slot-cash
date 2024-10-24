
import { _decorator, Component, Node, Prefab, instantiate } from 'cc';
import { STAMP_ITEM_INFO } from '../Utils/StampDefine';
import { StampWildExchangeStampItem } from './StampWildExchangeStampItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = StampWildExchangeStampList
 * DateTime = Tue May 24 2022 21:11:11 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = StampWildExchangeStampList.ts
 * FileBasenameNoExtension = StampWildExchangeStampList
 * URL = db://assets/Main/script/Model/StampWildExchangeStampList.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('StampWildExchangeStampList')
export class StampWildExchangeStampList extends Component {
    @property(Prefab)
	private m_itemPrefab: Prefab = null;

	@property(Node)
	private m_content: Node = null; 

	initList(stampList: STAMP_ITEM_INFO[]){
		for (let i = 0, count=stampList.length; i<count; i++){
			let item = instantiate(this.m_itemPrefab);
			item.getComponent(StampWildExchangeStampItem).initItem(stampList[i]);
			item.parent = this.m_content;
		}
	}
}
