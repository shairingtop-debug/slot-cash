
import { _decorator, Component, Node, v3 } from 'cc';
import { AdSlotWheelItem } from './AdSlotWheelItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = AdSlotWheelRow
 * DateTime = Thu Sep 08 2022 17:18:45 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = AdSlotWheelRow.ts
 * FileBasenameNoExtension = AdSlotWheelRow
 * URL = db://assets/Main/script/Model/AdSlotWheelRow.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('AdSlotWheelRow')
export class AdSlotWheelRow extends Component {
    @property(AdSlotWheelItem)
	private m_items: AdSlotWheelItem[] = [];

	private m_configIndex: number = 0;

	get configIndex(): number{
		return this.m_configIndex;
	}

	setToLastRow(){
		const y = this.node.position.y;
		this.node.position = v3(0, y+6*205);
	}

	setItems(configIndex: number, names: string[]){
		this.m_configIndex = configIndex;
		for (let i = 0; i < 4; i++) {
			const item = this.m_items[i];
			item.updateItem(names[i]);
		}
	}

	wheelStop(){
		for (let i = 0; i < 4; i++) {
			const item = this.m_items[i];
			item.stopItem();
		}
	}
}
