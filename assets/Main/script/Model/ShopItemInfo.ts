
import { _decorator, Component, Node, Label, Mask, UITransform, tween } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = ShopItemInfo
 * DateTime = Mon Mar 21 2022 14:08:52 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = ShopItemInfo.ts
 * FileBasenameNoExtension = ShopItemInfo
 * URL = db://assets/Main/script/Model/ShopItemInfo.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
export interface ShopItemInfoData{
	id: number,
	productId: string,				//google商品id
	item_type: string, 
	coins: number,
	diamond: number,
	stamps?: number,
	stampsMin?: number,
	stampsStar?: number,
	check: number,
	vip: number,
	lp?: number,
	clupPoints?: number,
	price: number,
	countLimit?: number,			//限购次数
	timeLimit?: number,				//时间限制
	backScore?: number,				//回流通行证积分
	tag: number,					
	percent: number,
	oldCoins: number
}

 
@ccclass('ShopItemInfo')
export class ShopItemInfo extends Component {
    @property(Label)
	private m_lblStamps: Label = null;

	@property(Label)
	private m_lblStampsMin: Label = null;

	@property(Node)
	private m_starNodes: Node[] = [];

	@property(Label)
	private m_lblCheck: Label = null;

	@property(Label)
	private m_lblVip: Label = null;

	@property(Label)
	private m_lblLp: Label = null;

	@property(Label)
	private m_lblClupPoints: Label = null;

	@property(Node)
	private m_btnClose: Node = null;

	@property(Node)
	private m_itemView: Node = null;

	private m_maskHeight: number = 0;
	private m_maskTransform: UITransform = null;

	initView(info: ShopItemInfoData){
		this.m_maskTransform = this.node.getComponent(UITransform);
		this.m_maskHeight = this.m_maskTransform.height;
		this.m_maskTransform.height = 0;
		if (info.stamps){
			this.m_lblStamps.string = String(info.stamps);
			this.m_lblStampsMin.string = String(info.stampsMin);
			for(let i=0; i<info.stampsStar; i++){
				this.m_starNodes[i].active = true;
			}
			this.m_lblStamps.node.parent.active = true;
		}

		this.m_lblCheck.string = "+"+info.check;

		this.m_lblVip.string = "+"+info.vip;

		if(info.lp){
			this.m_lblLp.string = "+"+info.lp;
			this.m_lblLp.node.parent.active = true;
		}

		// if(info.clupPoints){
		// 	this.m_lblClupPoints.string = "+" + info.clupPoints;
		// 	this.m_lblClupPoints.node.parent.active = true;
		// }
	}

	showView(){
		this.m_itemView.active = false;
		this.node.active = true;
		tween(this.m_maskTransform).to(0.2, {height: this.m_maskHeight}).call(()=>{
			this.m_btnClose.active = true;
		}).start();
	}

	private onClickClose(){
		this.m_btnClose.active = false;
		tween(this.m_maskTransform).to(0.2, { height: 0 }).call(() => {
			this.node.active = false;
			this.m_itemView.active = true;
		}).start();
	}
}
