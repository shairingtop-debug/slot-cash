
import { _decorator, Component, Node, SpriteFrame, UITransform, size, Sprite, Button, PageView, Layers, v2, v3 } from 'cc';
import ResourcesManager from '../../Controller/ResourcesManager';
import { ALEERT_VIEW_NAME, UIManager, VIEW_TYPE } from '../../Controller/UIManager';
import { AlertView } from './AlertView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = SlotInfoAlertView
 * DateTime = Mon Jan 17 2022 15:02:47 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotInfoAlertView.ts
 * FileBasenameNoExtension = SlotInfoAlertView
 * URL = db://assets/Main/script/View/SubView/SlotInfoAlertView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('SlotInfoAlertView')
export class SlotInfoAlertView extends AlertView {
	@property(PageView)
	private m_pageView: PageView = null;

	@property(Button)
	private m_btnNext: Button = null;

	@property(Button)
	private m_btnPrve: Button = null;

	private m_pageCount: number = 0;

	showView(args: any, cb: () => void) {
	
	}

	onLoad(){
		super.onLoad();

		const slot = ResourcesManager.getInstance().getSlotBundle();
		if(!slot){
			return;
		}
		this.m_btnNext.interactable = false;
		this.m_btnPrve.interactable = false;
		ResourcesManager.getInstance().loadDirResInBundle(slot, "res/texture/info", SpriteFrame, (frames: SpriteFrame[])=>{
			const frameList: {[name: string]: SpriteFrame} = {};
			for(let frame of frames){
				frameList[frame.name] = frame;
			}
			this.m_pageCount = frames.length;
			if (this.m_pageCount > 1) {
				this.m_btnNext.interactable = true;
			}

			for (let i = 1; i <= this.m_pageCount; i++) {
				const frame = frameList[String(i)];
				const node = new Node();
				node.layer = this.node.layer;
				node.addComponent(UITransform).contentSize = size(1286, 614);
				this.m_pageView.insertPage(node, parseInt(frame.name)-1);

				const ruleImgNode = new Node();
				ruleImgNode.addComponent(UITransform).anchorPoint = v2(0.5, 1);
				ruleImgNode.position = v3(0, 307);
				ruleImgNode.layer = this.node.layer;
				ruleImgNode.addComponent(Sprite).spriteFrame = frame;;
				ruleImgNode.parent = node;
			}
			this.m_pageView.setCurrentPageIndex(0);
		});
	}

	private onClickPageTurn(e: Event, turnType: string){
		let pageIndex = this.m_pageView.curPageIdx;
		if(turnType == "next"){
			pageIndex++;
		} else {
			pageIndex--;
		}
		this.m_btnNext.interactable = pageIndex < this.m_pageCount - 1;
		this.m_btnPrve.interactable = pageIndex > 0;
		this.m_pageView.scrollToPage(pageIndex);
	}
    
	private onClickBack(){
		UIManager.getInstance().closeView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.SLOT_INFO_VIEW);
	}
}
