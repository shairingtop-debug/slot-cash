
import { _decorator, Component, Node, Prefab, UITransform, Label, ProgressBar, instantiate, size, Sprite } from 'cc';
import WSManager from '../../Controller/network/WSManager';
import { PlatformManager } from '../../Controller/platform/PlatformManager';
import { SlotCommon } from '../../Controller/SlotCommon';
import { UIManager } from '../../Controller/UIManager';
import { BackPassItem } from '../../Model/BackPassItem';
import CustomTools from '../../Utils/CustomTools';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = BackPassView
 * DateTime = Wed Sep 28 2022 15:38:10 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = BackPassView.ts
 * FileBasenameNoExtension = BackPassView
 * URL = db://assets/Main/script/View/SubView/BackPassView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('BackPassView')
export class BackPassView extends Component {
	@property(Label)
	private m_lblLevel: Label = null;

	@property(ProgressBar)
	private m_levelProgress: ProgressBar = null;

	@property(Label)
	private m_lblPrice: Label = null;

	@property(Prefab)
	private m_itemPrefab: Prefab = null;

	@property(Node)
	private m_listContent: Node = null;

	@property(UITransform)
	private m_passProgress: UITransform = null;

	@property(Node)
	private m_btnBuy: Node = null;

	@property(Label)
	private m_lblJackpot: Label = null;

	private m_price: number = 0;
	private m_productId: string = "";
	private m_isBuyHigh: boolean = false;
	private m_items: Node[] = [];

	updateView(infoData: any){
		this.m_price = infoData['baseProductPrice'];
		this.m_productId = infoData['baseProductId'];

		this.m_lblPrice.string = "$"+this.m_price;

		const playerInfo = infoData['passPlayerMsg'];
		this.m_isBuyHigh = playerInfo['playerBuyFlag'] != 1;

		const level = playerInfo['playerPassLevel'];
		this.m_lblLevel.string = String(level);
		this.m_levelProgress.progress = playerInfo['playerPassStarsCurrent'] / playerInfo['playerPassStarsTotal'];

		for(let item of this.m_items){
			item.destroy();
		}
		this.m_items = [];
		const passConfigs = infoData['playerPassConfig'];
		let passConfig;
		for (passConfig of passConfigs){
			const item = instantiate(this.m_itemPrefab);
			item.getComponent(BackPassItem).initItem(this.m_isBuyHigh, passConfig);
			item.parent = this.m_listContent;
			this.m_items.push(item);
		}
		this.m_lblJackpot.string = CustomTools.bigNumber2Str(passConfig['passRewardPayCount']);

		this.m_passProgress.contentSize = size(224 * (level + 1), 41);

		this.node.active = true;
	}

	private onClickBuy(){
		PlatformManager.getInstance().buy(this.m_productId, this.m_productId, (status: boolean, msg?: string) => {
			if (status) {
				WSManager.getInstance().sendHallMsg(SlotCommon.HALL_CMD.CS_BACK_PASS_INFO);
				this.m_btnBuy.active = false;
			} else {
				UIManager.getInstance().showToast(msg);
			}
		});
	}
}
