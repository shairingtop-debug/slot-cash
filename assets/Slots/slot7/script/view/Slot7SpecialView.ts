import { _decorator, Component, Node, Animation, AnimationState, AudioClip, AudioSource, Button, Label, tween } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { Slot7SpecialItem } from '../Model/Slot7SpecialItem';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot7SpecialView
 * DateTime = Wed Feb 16 2022 14:10:14 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot7SpecialView.ts
 * FileBasenameNoExtension = Slot7SpecialView
 * URL = db://assets/Slots/slot7/script/view/Slot7SpecialView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
function sortId(a, b) {
	return Number(a.key) - Number(b.key);
}

interface RESULT_DATA{
	index: number,
	result: number
}
 
@ccclass('Slot7SpecialView')
export class Slot7SpecialView extends Component {
	@property(Animation)
	private m_boxesShowAni: Animation = null;

	@property(Button)
	private m_btnTake: Button = null;

	@property(Button)
	private m_btnAgain: Button = null;

	@property(AudioSource)
	private m_audioSource: AudioSource = null;

	@property(AudioClip)
	private m_audioClips: AudioClip[] = [];

	@property(Node)
	private m_bonusNode: Node = null;

	@property(Node)
	private m_timesNode: Node[] = [];

	@property(Node)
	private m_currentNode: Node = null;

	@property(Node)
	private m_winNode: Node = null;

	@property(Label)
	private m_lblBonus: Label = null;

	@property(Label)
	private m_lblLeft: Label = null;

	@property(Label)
	private m_lblWin: Label = null;

	private m_isLoad: boolean = true;
	private m_isFirst: boolean = true;
	private m_resultData: RESULT_DATA = null;
	private m_itemList: {[num: string]: Node[]} = {};
	readonly m_numList: number[] = [1000, 100, 50, 20, 10, 5];

	onLoad(){
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TRY_AGAIN_RESULT, (resultData: any)=>{
			// { "result": 1, "message": "7:2:35" }
			// ConsoleLog.getInstance().info(this, JSON.stringify(resultData));
			if (resultData['result'] != 1){
				this.setButtonStatus(true);
				return;
			}
			const info:string = resultData['message'];
			const data = info.split(":");
			data.shift();
			this.m_resultData = {
				index: Number(data[0]),
				result: Number(data[1])
			}
			this.startLottey(3);
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TAKE_RESULT, (resultData: any) => {
			// ConsoleLog.getInstance().info(this, JSON.stringify(resultData));
			// { "message": "40000" }
			this.setButtonStatus(false);
			AudioManager.getInstance().playSound(this.m_audioClips[2], this.m_audioSource);
			this.m_winNode.active = true;
			this.m_currentNode.active = false;
			this.m_timesNode[this.m_resultData.index - 1].active = false;
			this.m_lblWin.string = (resultData['message']/100).toFixed(2);
			this.m_isFirst = true;
			tween(this.node).delay(1).call(()=>{
				NotificationCenter.getInstance().emitEvent("exit_special", { multiple: this.m_resultData.result, win: Number(resultData['message'] / 100).toFixed(2), isOpenLottery: resultData['openWheelFlag'], lotteryPrice: resultData['needCoins']});
			}).start();
		}, this);

		const items = this.m_boxesShowAni.node.children;
		for(let i=0, count=items.length; i<count; i++){
			const item = items[i];
			const num = item.name.split("_")[0];
			if (!this.m_itemList[num]){
				this.m_itemList[num] = [];
			}
			this.m_itemList[num].push(item);
		}
	}

	resetGame(){
		this.m_winNode.active = false;
		this.m_bonusNode.active = true;
		this.hideItem();
	}

	start(){
		this.m_boxesShowAni.on(Animation.EventType.STOP, (event: Animation.EventType, state: AnimationState)=>{
			if (this.m_isLoad){
				this.m_isLoad = false;
				this.resetGame();
				return;
			}
			if(this.m_isFirst){
				this.m_isFirst = false;
				this.startLottey(3);
				return;
			}
			if (state.name == "boxes_lottey"){
				this.m_boxesShowAni.play("boxes_all_light");
			} else {
				tween(this.node).delay(0.4).call(this.showResult.bind(this)).start();
			}
		}, this);

		this.startLottey(7);
	}

	showGame(resultData?: any){
		this.m_resultData = null;
		if (resultData) {
			this.m_resultData = {
				index: resultData[0],
				result: resultData[1]
			}
		}
		this.setButtonStatus(false);
		this.startLottey(7);
	}

	private startLottey(times: number){
		if(!this.m_isFirst){
			AudioManager.getInstance().playMusic(this.m_audioClips[0], false, this.m_audioSource);
		} else {
			this.m_bonusNode.active = this.m_isLoad;
			this.m_currentNode.active = false;
		}
		if(this.m_resultData){
			this.m_timesNode[this.m_resultData.index - 1].active = true;
		}
		const defaultClip = this.m_boxesShowAni.defaultClip;
		const idleState = this.m_boxesShowAni.getState(defaultClip.name);
		idleState.repeatCount = times;
		idleState.play();
	}

	private showResult(){
		if (!this.m_resultData){
			return;
		}
		AudioManager.getInstance().stopMusic(this.m_audioSource);
		let count = 0;
		const keyList: { [key:string]: number} = {};
		let targetNum: number = this.m_resultData.result;
		while (targetNum>0){
			const key = this.findResultItem(targetNum);
			if(!keyList[key]){
				keyList[key] = 0;
			}
			keyList[key]++;
			targetNum -= key;
			count++;
		}
		this.showItem(keyList, count);
		tween(this.node).delay(count * 0.8).call(() => {
			if(this.m_resultData.index == 4){
				tween(this.node).delay(1).call(() => {
					WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_TAKE_OFFER);
				}).start();
			} else {
				this.setButtonStatus(true);
			}
			this.m_lblBonus.string = "x" + this.m_resultData.result;
			this.m_lblLeft.string = String(4 - this.m_resultData.index);
			this.m_currentNode.active = true;
			this.m_timesNode[this.m_resultData.index - 1].active = false;
		}).start();
	}

	private showItem(keyList: { [key: string]: number }, count: number){
		const arr = [keyList];
		arr.sort(sortId);
		let time = 0;
		for(let key in keyList){
			const items: Node[] = this.m_itemList[key];
			const itemsNum = items.length;
			let item: Node = null;
			if (itemsNum > keyList[key]) {
				item = items[Math.floor(Math.random() * itemsNum)];
				item.getComponent(Slot7SpecialItem).itemLight(time, count*0.8);
				time += 0.8;
			} else {
				for(let i=0; i<itemsNum; i++){
					item = items[i];
					item.getComponent(Slot7SpecialItem).itemLight(time, count * 0.8);
					time += 0.8;
				}
			}
		}
	}

	private hideItem(){
		for(let key in this.m_itemList){
			let items = this.m_itemList[key];
			for (let i = 0, count = items.length; i < count; i++) {
				const item = items[i];
				item.getComponent(Slot7SpecialItem).itemHide();
			}
		}
	}

	private findResultItem(targetNum: number): number{
		for(let i=0, count=this.m_numList.length; i<count; i++){
			const num = this.m_numList[i];
			if(num<targetNum){
				return num;
			}
		}
		return targetNum;
	}

	private setButtonStatus(isEnable: boolean){
		this.m_btnAgain.interactable = isEnable;
		this.m_btnTake.interactable = isEnable;
		const ani = this.m_btnTake.node.parent.getComponent(Animation);
		if(isEnable){
			ani.play();
		} else {
			const state = ani.getState(ani.defaultClip.name);
			state.time = 0;		//重置动画
			state.sample();		//重置动画必须要调用，否则不生效
			ani.stop();
		}
	}

	private onClickTake(){
		this.setButtonStatus(false);
		WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_TAKE_OFFER);
	}

	private onClickAgain(){
		this.setButtonStatus(false);
		this.m_currentNode.active = false;
		this.hideItem();
		AudioManager.getInstance().playSound(this.m_audioClips[1], this.m_audioSource);
		WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_TRY_AGAIN);

	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TRY_AGAIN_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TAKE_RESULT, this);
	}
}
