
import { _decorator, Component, Node, Label } from 'cc';
import { LocalConfigManager } from '../Controller/LocalConfigManager';
import { NotificationCenter } from '../Controller/NotificationCenter';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = NewsBtn
 * DateTime = Tue Aug 23 2022 16:06:09 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = NewsBtn.ts
 * FileBasenameNoExtension = NewsBtn
 * URL = db://assets/Main/script/Model/NewsBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('NewsBtn')
export class NewsBtn extends Component {
	@property(Node)
	private m_redPointNode: Node = null;

	@property(Label)
	private m_lblNum: Label = null;

	onLoad() {
		NotificationCenter.getInstance().onEvent("update_news_num", this.updateNum.bind(this), this);
		this.updateNum();
	}

	private updateNum() {
		this.m_redPointNode.active = false;
		let num: number = LocalConfigManager.getInstance().getNewsNum();
		if (num > 0) {
			this.m_lblNum.string = String(num);
			this.m_redPointNode.active = true;
		}
	}

	onDestroy() {
		NotificationCenter.getInstance().offEvent("update_news_num", this);
	}
}
