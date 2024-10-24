
import { _decorator, Component, Node, Animation, Label, AnimationState, v3 } from 'cc';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { Slot11SpecialRewardItem } from './Slot11SpecialRewardItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11SpecialBottom
 * DateTime = Mon Feb 28 2022 10:07:41 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11SpecialBottom.ts
 * FileBasenameNoExtension = Slot11SpecialBottom
 * URL = db://assets/Slots/slot11/script/Model/Slot11SpecialBottom.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('Slot11SpecialBottom')
export class Slot11SpecialBottom extends Component {
	@property(Animation)
	private m_itemsShowAni: Animation = null;

    @property(Slot11SpecialRewardItem)
	private m_items: Slot11SpecialRewardItem[] = [];

	@property(Animation)
	private m_lightAni: Animation = null;

	@property(Node)
	private m_fireNode: Node = null;

	@property(Label)
	private m_lblBonus: Label = null;

	private m_itemsLightState: AnimationState = null;
	private m_lightState: AnimationState = null;
	private m_diceNum: number = -1;
	private m_currItem: Slot11SpecialRewardItem = null;
	private m_bonusNum: number = 0;

	onLoad(){
		this.m_itemsShowAni.on(Animation.EventType.STOP, () => {
			if (this.m_diceNum < 0) {
				return;
			}
			this.lightItem();
		});

		this.m_lightAni.on(Animation.EventType.STOP, () => {
			this.m_lightAni.node.active = false;
		}, this);

		this.m_lightAni.node.active = true;
		this.m_lightState = this.m_lightAni.getState("special_light_bottom");
		this.m_lightState.repeatCount = 6;
		this.m_lightAni.play();
	}

	showView(){
		if (!this.m_itemsLightState){
			this.m_itemsLightState = this.m_itemsShowAni.getState("special_reward_items");
		}
		this.m_itemsLightState.repeatCount = 3;
		this.m_itemsLightState.speed = 1.6;
		this.m_itemsShowAni.play();

		this.m_lightAni.node.active = true;
		this.m_lightState.repeatCount = 3;
		this.m_lightAni.play();
	}

	resetView(){
		this.m_diceNum = -1;
		this.m_lblBonus.string = "0";
		this.m_bonusNum = 0;
		this.m_currItem && this.m_currItem.closeLight();
		this.m_fireNode.active = false;
		this.m_lightAni.node.active = false;
		this.m_fireNode.scale = v3(1, 0.5, 1);
	}

	showFire(){
		this.m_fireNode.active = true;
	}

	upFire(){
		const scale = this.m_fireNode.scale.y+0.1;
		if(scale > 1.2){
			return;
		}
		this.m_fireNode.scale = v3(1, scale, 1);
	}

	showItem(diceNum: number){
		this.m_diceNum = diceNum;
		if (this.m_currItem){
			this.m_currItem.closeLight();
		}
		this.m_currItem = null;
		this.m_itemsLightState.repeatCount = 2;
		this.m_itemsLightState.speed = 1.2;
		this.m_itemsShowAni.play();
	}

	 private lightItem(){
		let itemIndex = 0;
		switch(this.m_diceNum){
			case 2:
			case 12:
				itemIndex = 0;
				break;
			case 3:
			case 11:
				itemIndex = 1;
				break;
			case 4:
			case 10:
				itemIndex = 2;
				break;
			case 5:
			case 9:
				itemIndex = 3;
				break;
			case 6:
			case 8:
				itemIndex = 4;
				break;
			case 7:
				itemIndex = 5;
				break;
		}
		this.m_currItem = this.m_items[itemIndex];
		this.m_currItem.showLight();
	}

	updateBonus(bonus: number){
		const baseNum = this.m_bonusNum;
		CustomTools.updateLabelNum(this.m_lblBonus, baseNum, bonus);
		this.m_bonusNum = bonus;
	}
}