
import { _decorator, Component, Node, Label, Layout, UITransform } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = TaskItemBoxInfoNode
 * DateTime = Wed Jan 12 2022 11:29:15 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = TaskItemBoxInfoNode.ts
 * FileBasenameNoExtension = TaskItemBoxInfoNode
 * URL = db://assets/Main/script/Model/TaskItemBoxInfoNode.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('TaskItemBoxInfoNode')
export class TaskItemBoxInfoNode extends Component {
    @property(Label)
	private m_lblCoins: Label = null;

	@property(Label)
	private m_lblPts: Label = null;

	@property(Label)
	private m_lblDiamond: Label = null;

	@property(Node)
	private m_addNode1: Node = null;

	@property(Node)
	private m_addNode2: Node = null;

	@property(UITransform)
	private m_bg: UITransform = null;

	@property(Layout)
	private m_content: Layout = null;

	private m_isUpdate: boolean = true;

	initData(coinNum: number, ptsNum: number, diamondNum?: number){
		let count = 0;
		if(coinNum != 0){
			this.m_lblCoins.string = String(coinNum);
			count++;
		} else {
			this.m_lblCoins.node.parent.active = false;
		}

		if (ptsNum != 0) {
			this.m_lblPts.string = String(ptsNum);
			count++;
		} else {
			this.m_lblPts.node.parent.active = false;
		}

		if (diamondNum != 0) {
			this.m_lblDiamond.string = String(diamondNum);
			count++;
		} else {
			this.m_lblDiamond.node.parent.active = false;
		}

		if (count == 2){
			this.m_addNode2.active = false;
		} else if(count == 1){
			this.m_addNode1.active = false;
			this.m_addNode2.active = false;
		}
	}

	onEnable(){
		if(this.m_isUpdate){
			this.m_lblCoins.updateRenderData(true);
			this.m_lblCoins.node.parent.getComponent(UITransform).width = this.m_lblCoins.getComponent(UITransform).width + 40;
			this.m_content.updateLayout(true);
			const width = this.m_content.getComponent(UITransform).width;
			this.m_bg.width = width - 80;
		}
		this.m_isUpdate = false;
	}
}
