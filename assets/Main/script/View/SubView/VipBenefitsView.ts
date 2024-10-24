
import { _decorator, Component, Node, EventTouch, PageView, ScrollView, Toggle } from 'cc';
import { SlotCommon } from '../../Controller/SlotCommon';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = VipBenefitsView
 * DateTime = Thu Feb 10 2022 16:29:28 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = VipBenefitsView.ts
 * FileBasenameNoExtension = VipBenefitsView
 * URL = db://assets/Main/script/View/SubView/VipBenefitsView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('VipBenefitsView')
export class VipBenefitsView extends Component {
    // @property(PageView)
	// private m_centerPage: PageView = null;

	// @property(ScrollView)
	// private m_centerList: ScrollView = null;

	@property(ScrollView)
	private m_leftList: ScrollView = null;

	// @property(PageView)
	// private m_topPage: PageView = null;

	// @property(Node)
	// private m_touchNode: Node = null;

	start(){
		// this.m_centerPage['_unregisterEvent']();
		// this.m_leftList['_unregisterEvent']();
		// this.m_topPage['_unregisterEvent']();

		// this.m_touchNode.on(Node.EventType.TOUCH_START, this.onTouchStart.bind(this), this);
		// this.m_touchNode.on(Node.EventType.TOUCH_MOVE, this.onTouchMove.bind(this), this);
		// this.m_touchNode.on(Node.EventType.TOUCH_END, this.onTouchEnd.bind(this), this);

		let vipIndex: number = 1;
		if (SlotCommon.HallConfig.VIP_INFO_DATA){
			vipIndex = SlotCommon.HallConfig.VIP_INFO_DATA.vipLevel;
		}
		vipIndex -= 1;
		const node = this.m_leftList.content.children[vipIndex];
		if(node){
			const toggle = node.getComponent(Toggle);
			toggle && (toggle.isChecked = true);
		}
	}

	// onEnable(){
	// 	this.m_centerPage['_unregisterEvent']();
	// 	this.m_leftList['_unregisterEvent']();
	// 	this.m_topPage['_unregisterEvent']();
	// }

	// private onScrolling(){
	// 	this.m_leftList.scrollToOffset(this.m_centerList.getScrollOffset());
	// }

	// private onTouchStart(touchEvent: EventTouch){
	// 	touchEvent.preventSwallow = true;
	// }

	// private onTouchMove(touchEvent: EventTouch) {
	// 	touchEvent.preventSwallow = true;
	// }

	// private onTouchEnd(touchEvent: EventTouch){
	// 	touchEvent.preventSwallow = true;
	// 	const startX = touchEvent.getStartLocation().x;
	// 	const endX = touchEvent.getLocationX();
	// 	let pageOffset = 0;
	// 	if (endX-startX>=100){
	// 		pageOffset = -1;
	// 	} else if (endX - startX <= -100) {
	// 		pageOffset = 1;
	// 	}
	// 	const index = this.m_centerPage.getCurrentPageIndex();
	// 	const nextIndex = index+pageOffset;
	// 	if(nextIndex==index || nextIndex<0 || nextIndex>2){
	// 		return;
	// 	}
	// 	this.m_centerPage.setCurrentPageIndex(nextIndex);
	// 	this.m_topPage.setCurrentPageIndex(nextIndex);
	// }
}
