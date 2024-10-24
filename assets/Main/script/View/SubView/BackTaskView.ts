
import { _decorator, Component, Node, Prefab, instantiate } from 'cc';
import { BackTaskItem } from '../../Model/BackTaskItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = NewComponent
 * DateTime = Tue Sep 27 2022 17:31:26 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = NewComponent.ts
 * FileBasenameNoExtension = NewComponent
 * URL = db://assets/Main/script/View/SubView/NewComponent.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackTaskView')
export class BackTaskView extends Component {
    @property(Node)
	private m_missionItemContent: Node[] = [];

	@property(Prefab)
	private m_itemPrefab: Prefab = null;

	updateView(missionInfoList: any){
		for (let content of this.m_missionItemContent){
			content.destroyAllChildren();
		}
		for (let missionInfo of missionInfoList){
			const item = instantiate(this.m_itemPrefab);
			item.getComponent(BackTaskItem).initItem(missionInfo);
			const content = this.m_missionItemContent[missionInfo['taskType']-1];
			content && (item.parent = content);
		}
		this.node.active = true;
	}
}
