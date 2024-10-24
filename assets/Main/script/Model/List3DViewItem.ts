
import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = List3DViewItem
 * DateTime = Thu Apr 21 2022 11:57:47 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = List3DViewItem.ts
 * FileBasenameNoExtension = List3DViewItem
 * URL = db://assets/Main/script/Model/List3DViewItem.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('List3DViewItem')
export class List3DViewItem extends Component {
	public setIsCurrItem(isCurr: boolean){
		this.updateItemStatus(isCurr);
	}
	protected updateItemStatus(isCurr: boolean){
		
	}
}
