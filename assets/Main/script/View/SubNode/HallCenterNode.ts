
import { _decorator, Component, Node, Widget, sys } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = HallCenterNode
 * DateTime = Mon Dec 27 2021 14:48:15 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = HallCenterNode.ts
 * FileBasenameNoExtension = HallCenterNode
 * URL = db://assets/Main/script/View/SubNode/HallCenterNode.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('HallCenterNode')
export class HallCenterNode extends Component {
    onLoad(){
		this.node.getComponent(Widget).left = sys.getSafeAreaRect().xMin;
	}
}
