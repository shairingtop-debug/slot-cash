
import { _decorator, Component, Node, Prefab, instantiate, Vec3, find, js } from 'cc';
import ResourcesManager from '../Controller/ResourcesManager';
import { CoinsCollectAni } from '../Model/CoinsCollectAni';
import ConsoleLog from '../Utils/ConsoleLog';
import { AlertView } from './SubView/AlertView';
import { SlotToast } from './SubView/SlotToast';
import { SubView } from './SubView/SubView';
import { SUB_VIEW_NAME } from "../Controller/UIManager";
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = UICanvas
 * DateTime = Mon Jan 24 2022 20:12:23 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = UICanvas.ts
 * FileBasenameNoExtension = UICanvas
 * URL = db://assets/Main/script/View/UICanvas.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
const HallAlertViewList: string[] = [
	"PlayerInfoAlertView", "VipInfoAlertView", "SettingAlertView", "FeedbackAlertView", "EmailAlertView", "RewardAlertView"
];

const enum ViewType{
	SUB_VIEW,
	ALERT_VIEW,
	TOP_VIEW
}

interface ViewArgs{
	viewType: ViewType,
	name: string,
	args?: any, 
	cb?: () => void
}
 
@ccclass('UICanvas')
export class UICanvas extends Component {
	@property(Prefab)
	private coinsCollectAni: Prefab = null;
	
	@property(Prefab)
	private slotToast: Prefab = null;

	@property(Prefab)
	private loadPrefab: Prefab = null;

	@property(Node)
	private m_subView: Node = null;

	@property(Node)
	private m_alertView: Node = null;

	@property(Node)
	private m_topView: Node = null;

	@property(Node)
	private m_otherNode: Node = null;			//toast、金币动画

	private m_prefabList: {[name: string]: Prefab} = {};
	private m_queueNameList: { [name: string] : boolean} = {};

	private getParentWithType(viewType: number): Node{
		let parent: Node = null;
		switch (viewType) {
			case 0:
				parent = this.m_subView;
				break;
			case 1:
				parent = this.m_alertView;
				break;
			case 2:
				parent = this.m_topView;
				break;
		}
		return parent;
	}

	async showViewByPrefab(viewType: number,name: string,prefab:Prefab,isQueue: boolean=true, args?:any, cb?:()=>void){
		ConsoleLog.getInstance().info(this, `showPrefab ${name}`);
		if (this.m_queueNameList[name]){
			ConsoleLog.getInstance().info(this, "view is in queue!");
			return;
		}
		this.m_queueNameList[name] = true;
		const view = instantiate(prefab);
		const parent = this.getParentWithType(viewType);
		let viewScript: any = view.getComponent(name) as SubView;
		if (!viewScript) {
			viewScript = view.getComponent(name) as AlertView;
		}
		viewScript.showView(args, cb);
		if (isQueue && parent.children.length != 0) {
			view.active = false;
		}
		view.parent = parent;
	}

	async showView(viewType: number, name: string, isQueue: boolean=true, args?:any, cb?:()=>void){
		ConsoleLog.getInstance().info(this, `showView ${name}`);
		const self = this;
		if (this.m_queueNameList[name]){
			ConsoleLog.getInstance().info(this, "view is in queue!");
			return;
		}
		let prefab = this.m_prefabList[name];
		this.m_queueNameList[name] = true;
		if (!prefab && name && name == SUB_VIEW_NAME.RECONNECT_VIEW) {
			prefab = this.loadPrefab;
			self.m_prefabList[name] = prefab;
		}
		if (!prefab) {
			prefab = await ResourcesManager.getInstance().getResWithPath("prefabs/" + name, Prefab);
			self.m_prefabList[name] = prefab;
		}
		const view = instantiate(prefab);
		const parent = self.getParentWithType(viewType);
		let viewScript: any = view.getComponent(name) as SubView;
		if (!viewScript) {
			viewScript = view.getComponent(name) as AlertView;
		}
		if (!viewScript) {
			viewScript = view.getComponent(name);
		}
		viewScript.showView(args, cb);
		if (isQueue && parent.children.length != 0) {
			view.active = false;
		}
		view.parent = parent;
	}

	async showCoinEffect(startWorldPos: Vec3, endWorldPos?: Vec3, time?: number){
		endWorldPos = endWorldPos || find("Canvas").getChildByName("topNode").getChildByName("coinInfo").getChildByName("icon_coin").worldPosition;
		// Modify By Zack@20230531
		let prefab = this.coinsCollectAni;
		// let prefab = this.m_prefabList['CoinsCollectAni'];
		// if (!prefab) {
		// 	prefab = await ResourcesManager.getInstance().getResWithPath("prefabs/view/CoinsCollectAni", Prefab);
		// 	this.m_prefabList['CoinsCollectAni'] = prefab;
		// }
		const effect = instantiate(prefab);
		effect.getComponent(CoinsCollectAni).startCollect(startWorldPos, endWorldPos, time);
		effect.parent = this.m_otherNode;
	}

	getViewTypeFromParent(name : string) : number {
		if(this.m_topView.getChildByName(name)) {
			return ViewType.TOP_VIEW;
		} else if(this.m_subView.getChildByName(name)) {
			return ViewType.SUB_VIEW;
		} else if(this.m_alertView.getChildByName(name)) {
			return ViewType.ALERT_VIEW;
		}
		return -1;
	}

	//如果只有name,会自动查找viewtype
	closeView(name : string);
	closeView(viewType : number , name : string);
	closeView(viewTypeOrName: number | string, name?: string){
		ConsoleLog.getInstance().info(this, `closeView ${name}`);
		let viewtype : number = null;
		let viewname : string = name === undefined ? viewTypeOrName as string : name;
		if(js.isString(viewTypeOrName)) {
			viewtype = this.getViewTypeFromParent(viewname);
		} else {
			viewtype = viewTypeOrName as number;
		}
		const parent = this.getParentWithType(viewtype);
		if(!parent){
			return;
		}
		const view = parent.getChildByName(viewname);
		if(view){
			view.parent = null;
			view.destroy();
			this.m_queueNameList[viewname] = false;
		}
		if (parent.children.length > 0){
			const nextView = parent.children[0];
			nextView && (nextView.active = true);
		}
	}

	closeAllView(){
		this.m_subView.destroyAllChildren();
		this.m_alertView.destroyAllChildren();
		this.m_topView.destroyAllChildren();
		this.m_otherNode.destroyAllChildren();
		this.m_queueNameList = {};
	}

	closeSubView(): boolean{
		const children = this.m_subView.children;
		if (children.length > 0){
			this.closeView(0, children[0].name);
			return true;
		}
		return false;
	}

	closeAllAlertView() {
		const children = this.m_alertView.children;
		for(let view of children) {
			this.closeView(ViewType.ALERT_VIEW, view.name);
		}
	}

	async showToast(msg: string, time?: number){
		// Modify By Zack@20230531
		let prefab = this.slotToast;
		// let prefab = this.m_prefabList['SlotToast'];
		// if (!prefab) {
		// 	prefab = await ResourcesManager.getInstance().getResWithPath("prefabs/view/SlotToast", Prefab);
		// 	this.m_prefabList['SlotToast'] = prefab;
		// }
		const toast = instantiate(prefab);
		toast.parent = this.m_otherNode;
		toast.getComponent(SlotToast).showMsg(msg, time);
	}

	getHasViewInHall(){
		let children = this.m_subView.children;
		for (let i = 0; i < children.length; i++) {
			if(children[i].name != "GuideView"){
				return true;
			}
		}

		children = this.m_alertView.children;
		for(let i=0; i<children.length; i++){
			const childNode = children[i];
			const name = childNode.name;
			if (HallAlertViewList.indexOf(name)>=0){
				return true;
			}
		}

		children = this.m_topView.children;
		if (children.length > 0) {
			return true;
		}
		return false;
	}
}
