import { _decorator, Component, Node, Button, AudioSource, AudioClip, Label, Animation, AnimationState, find, Camera, view, tween, v3, UIOpacity } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import ConsoleLog from '../../../../Main/script/Utils/ConsoleLog';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot19SpecialView
 * DateTime = Tue May 17 2022 18:14:30 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot19SpecialView.ts
 * FileBasenameNoExtension = Slot19SpecialView
 * URL = db://assets/Slots/slot19/script/view/Slot19SpecialView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
interface RESULT_DATA {
	index: number,
	result: number
}
 
@ccclass('Slot19SpecialView')
export class Slot19SpecialView extends Component {
	@property(Animation)
	private m_lotteyShowAni: Animation = null;

	@property(Button)
	private m_btnTake: Button = null;

	@property(Button)
	private m_btnAgain: Button = null;

	@property(AudioSource)
	private m_audioSource: AudioSource = null;

	@property(AudioClip)
	private m_startLotteryClip: AudioClip = null;

	@property(AudioClip)
	private m_clearLotteryClip: AudioClip = null;

	@property(AudioClip)
	private m_bgmClip: AudioClip = null;

	@property(Node)
	private m_bonusNode: Node = null;

	@property(Node)
	private m_timesNode: Node[] = [];

	@property(Node)
	private m_winNode: Node = null;

	@property(Node)
	private m_resultNode: Node = null;

	@property(Label)
	private m_lblBonus: Label = null;

	@property(Label)
	private m_lblLeft: Label = null;

	@property(Label)
	private m_lblWin: Label = null;

	@property(Node)
	private m_lottery1SelectNodes: Node[] = [];

	@property(Node)
	private m_lottery2SelectNodes: Node[] = [];

	@property(Node)
	private m_lottery3SelectNodes: Node[] = [];

	@property(Animation)
	private m_bottomAni: Animation = null;

	@property(AudioClip)
	private m_rectClips: AudioClip[] = [];

	private m_isLoad: boolean = true;
	private m_resultData: RESULT_DATA = null;
	private m_angleOffset: number[] = [0, 0, 0];
	private m_lotteryNodes: Node[] = [];

	readonly m_numList: number[][] = [
		[20, 5, 10, 5, 10, 5, 20, 5, 10, 5, 10, 5, 20, 5, 10, 5, 10, 5],
		[1000, 10, 20, 10, 50, 10, 100, 10, 50, 10, 20, 10],
		[4, 2, 4, 2, 4, 2]
	];

	readonly m_lastLotteryResult: number[] = [5, 10, 15, 20, 25, 30, 40];

	onLoad() {
		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TRY_AGAIN_RESULT, (resultData: any) => {
			// { "result": 1, "message": "7:2:35" }
			if (resultData['result'] != 1) {
				this.setButtonStatus(true);
				return;
			}
			const info: string = resultData['message'];
			const data = info.split(":");
			data.shift();
			this.m_resultData = {
				index: Number(data[0]),
				result: Number(data[1])
			}
			AudioManager.getInstance().playSound(this.m_clearLotteryClip, this.m_audioSource);
			this.clearLottery();
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TAKE_RESULT, (resultData: any) => {
			// { "message": "40000" }
			this.setButtonStatus(false);
			this.m_winNode.active = true;
			this.m_resultNode.active = false;
			this.m_timesNode[this.m_resultData.index - 1].active = false;
			this.m_lblWin.string = (Number(resultData['message'])/100).toFixed(2);
			tween(this.node).delay(1).call(() => {
				AudioManager.getInstance().stopMusic(this.m_audioSource);
				NotificationCenter.getInstance().emitEvent("exit_special", { multiple: this.m_resultData.result, win: Number((Number(resultData['message']) / 100).toFixed(2)), isOpenLottery: resultData['openWheelFlag'], lotteryPrice: resultData['needCoins'] });
			}).start();
		}, this);
	}

	resetGame() {
		this.m_winNode.active = false;
		this.m_bonusNode.active = true;
		for (let i = 0; i < this.m_lottery3SelectNodes.length; i++) {
			const selectNode = this.m_lottery3SelectNodes[i];
			const rect = selectNode.getComponentInChildren(UIOpacity);
			rect.opacity = 0;
			selectNode.active = false;
		}

		for (let i = 0; i < this.m_lottery2SelectNodes.length; i++) {
			const selectNode = this.m_lottery2SelectNodes[i];
			const rect = selectNode.getComponentInChildren(UIOpacity);
			rect.opacity = 0;
			selectNode.active = false;
		}

		for (let i = 0; i < this.m_lottery1SelectNodes.length; i++) {
			const selectNode = this.m_lottery1SelectNodes[i];
			const rect = selectNode.getComponentInChildren(UIOpacity);
			rect.opacity = 0;
			selectNode.active = false;
		}
	}

	start() {
		const camera = find("Canvas").getComponentInChildren(Camera);
		const desHeight = view.getDesignResolutionSize().height;
		const offset = desHeight + (1600 - desHeight) * 0.5;
		camera.node.position = v3(camera.node.position.x, camera.node.position.y + offset, camera.node.position.z);

		this.m_lotteyShowAni.on(Animation.EventType.STOP, (event: Animation.EventType, state: AnimationState) => {
			if (state.name == "lottery_show") {
				if (this.m_isLoad) {
					this.m_isLoad = false;
					tween(camera.node).by(1, { position: v3(0, -offset) }).call(() => {
						const starNode = this.m_lotteyShowAni.node.getChildByName("star");
						starNode && (starNode.active = false);
					}).start();
				} else{
					tween(this.node).delay(1).call(this.startLottery.bind(this)).start();
				}
			} else if (state.name == "lottery_start"){
				this.startLottery();
			}
		}, this);
		this.m_lotteyShowAni.play("lottery_show");
	}

	showGame(resultData?: any) {
		this.m_resultData = null;
		this.m_bonusNode.active = true;

		if (resultData) {
			this.m_resultData = {
				index: resultData[0],
				result: resultData[1]
			}
		}
		// this.m_resultData.result = 65;
		this.setButtonStatus(false);
		this.m_lotteyShowAni.play("lottery_show");
	}

	private clearLottery(){
		this.m_lotteyShowAni.play("lottery_start");
		for(let i=0; i<this.m_lottery3SelectNodes.length; i++){
			const selectNode = this.m_lottery3SelectNodes[i];
			const rect = selectNode.getComponentInChildren(UIOpacity);
			tween(rect.node).to(0.2, {scale: v3(3, 3, 1)}).call(()=>{
				selectNode.active = false;
			}).start();
			tween(rect).to(0.2, { opacity: 0 }).start();
		}

		for (let i = 0; i < this.m_lottery2SelectNodes.length; i++) {
			const selectNode = this.m_lottery2SelectNodes[i];
			const rect = selectNode.getComponentInChildren(UIOpacity);
			tween(rect.node).to(0.2, { scale: v3(3, 3, 1) }).call(() => {
				selectNode.active = false;
			}).start();
			tween(rect).to(0.2, { opacity: 0 }).start();
		}

		for (let i = 0; i < this.m_lottery1SelectNodes.length; i++) {
			const selectNode = this.m_lottery1SelectNodes[i];
			const rect = selectNode.getComponentInChildren(UIOpacity);
			tween(rect.node).to(0.2, { scale: v3(3, 3, 1) }).call(() => {
				selectNode.active = false;
			}).start();
			tween(rect).to(0.2, { opacity: 0 }).start();
		}
	}

	private startLottery() {
		this.m_bonusNode.active = false;
		this.m_resultNode.active = false;
		this.m_timesNode[this.m_resultData.index - 1].active = true;
		AudioManager.getInstance().playMusic(this.m_startLotteryClip, false, this.m_audioSource);

		ConsoleLog.getInstance().info(this, "-----------------转盘--------------");
		const indexList = this.getItemIndex(this.m_resultData.result);
		ConsoleLog.getInstance().info(this, "转盘倍数："+this.m_resultData.result);
		for(let i=0; i<3; i++){
			const dir = i % 2 == 0 ? 1 : -1;
			let lotteryNode = this.m_lotteryNodes[i];
			if(!lotteryNode){
				lotteryNode = this.m_lotteyShowAni.node.getChildByName("lottery"+(i+1));
				this.m_lotteryNodes[i] = lotteryNode;
			}

			const index1 = indexList[i][0];
			const index2 = indexList[i][1];
			this.m_angleOffset[i] = 0;
			const angleOffset = 360 / this.m_numList[i].length;
			if (index1>=0 && index2<0){
				const selIndexAngle = index1 * angleOffset;
				if (selIndexAngle > 90 && selIndexAngle<270){
					this.m_angleOffset[i] = 180;
				}
			} else if (index1 < 0 && index2 >= 0){
				const selIndexAngle = index2 * angleOffset;
				if (selIndexAngle > 90 && selIndexAngle < 270) {
					this.m_angleOffset[i] = 180;
				}
			} else if (index1 >= 0 && index2 >= 0){
				let selIndexAngle1 = index1 * angleOffset;
				let selIndexAngle2 = index2 * angleOffset;

				if ((selIndexAngle1 >= 90 && selIndexAngle1 <= 270) && (selIndexAngle2 < 90 || selIndexAngle2 > 270)) {
					while (selIndexAngle1 <= 270){
						this.m_angleOffset[i] += angleOffset;
						selIndexAngle1 += angleOffset;
					}
				} else if ((selIndexAngle2 >= 90 && selIndexAngle2 <= 270) && (selIndexAngle1 < 90 || selIndexAngle1 > 270)){
					while (selIndexAngle2 >= 90) {
						this.m_angleOffset[i] -= angleOffset;
						selIndexAngle2 -= angleOffset;
					}
				} else if ((selIndexAngle1 >= 90 && selIndexAngle1 <= 270) && (selIndexAngle2 >= 90 && selIndexAngle2 <= 270)){
					this.m_angleOffset[i] = 180;
				}
			}
			ConsoleLog.getInstance().info(this, "转盘结果" + (i + 1) + "：" + (index1 >= 0 ? this.m_numList[i][index1] : "") + "," + (index2 >= 0 ? this.m_numList[i][index2] : ""));
			const targetAngle = dir * (360 * 7 + Math.abs(dir * 360 - lotteryNode.angle % 360) - this.m_angleOffset[i]);
			tween(lotteryNode).by(8, { angle: targetAngle}, { easing: "cubicOut" }).start();
			tween(this.node).delay(4).call(() => {
				this.showItem(indexList);
			}).start();

			tween(this.node).delay(8).call(this.showResult.bind(this)).start();
		}

		ConsoleLog.getInstance().info(this, "-----------------转盘--------------");
	}

	private getItemIndex(resultNum: number): number[][]{
		const resultIndexArr: number[][] = [
			[-1],
			[-1, -1],
			[-1, -1]
		];

		//内测转盘
		if(resultNum==1000){
			resultIndexArr[1][0] = 0;
			return resultIndexArr;
		}
		if (resultNum > 190 && resultNum <= 380){	//必须中x2、x4的其中一个
			if (resultNum % 4 == 0) {
				if (Math.random() > 0.5) {
					const indexList = [0, 2, 4];
					resultIndexArr[2][0] = indexList[Math.floor(Math.random() * 3)];
					resultNum /= 4;
				} else {
					const indexList = [1, 3, 5];
					resultIndexArr[2][0] = indexList[Math.floor(Math.random() * 3)];
					resultNum /= 2;
				}
			} else {
				if(resultNum%2==0){
					const indexList = [1, 3, 5];
					resultIndexArr[2][0] = indexList[Math.floor(Math.random() * 3)];
					resultNum /= 2;
				}
			}
		} else if (resultNum > 380 && resultNum <= 760){	//必须中x4
			const indexList = [0, 2, 4];
			resultIndexArr[2][0] = indexList[Math.floor(Math.random() * 3)];
			resultNum /= 4;
		} else if (resultNum > 760){		//错误，无法计算的数值
			ConsoleLog.getInstance().error(this, "wrong result num: "+ resultNum);
			return;
		} else {		//x2、x4无所谓中不中
			if (resultNum % 4 == 0){
				if (Math.random() > 0.5){
					const indexList = [0, 2, 4];
					resultIndexArr[2][0] = indexList[Math.floor(Math.random() * 3)];
					resultNum /= 4;
				} else {
					if (Math.random() > 0.5) {
						const indexList = [1, 3, 5];
						resultIndexArr[2][0] = indexList[Math.floor(Math.random() * 3)];
						resultNum /= 2;
					}
				}
			} else if (resultNum % 2 == 0){
				if (Math.random() > 0.5) {
					const indexList = [1, 3, 5];
					resultIndexArr[2][0] = indexList[Math.floor(Math.random() * 3)];
					resultNum /= 2;
				}
			}
		}

		//中间的转盘
		let findTimes: number = 0;
		while (this.m_lastLotteryResult.indexOf(resultNum) < 0) {
			let index = 0;
			let selIndex: number[] = [-1, -1];
			let tempResult = resultNum;
			for (let i = findTimes; i < this.m_numList[1].length; i++) {
				let num = this.m_numList[1][i];
				if (num <= tempResult) {
					tempResult -= num;
					selIndex[index] = i;
					index++;
					if (this.m_lastLotteryResult.indexOf(tempResult) >= 0) {
						if (index < 2) {
							if (Math.random() > 0.5) {
								resultNum = tempResult;
								resultIndexArr[1] = selIndex;
								break;
							}
						} else {
							resultNum = tempResult;
							resultIndexArr[1] = selIndex;
							break;
						}
					} else {
						if (index == 2) {
							tempResult += num;
							index--;
							selIndex[index] = -1;
						}
					}
				}
			}
			findTimes++;
		}

		//最外侧转盘
		if(resultNum != 0){
			let findTimes: number = 0;
			while(resultNum > 0){
				let index = 0;
				let selIndex: number[] = [-1, -1];
				let tempResult = resultNum;
				for (let i = findTimes; i < this.m_numList[0].length; i++) {
					let num = this.m_numList[0][i];
					if (num <= tempResult) {
						tempResult -= num;
						selIndex[index] = i;
						index++;
						if (tempResult == 0) {
							resultNum = 0;
							resultIndexArr[0] = selIndex;
							break;
						} else {
							if (index == 2) {
								tempResult += num;
								index--;
								selIndex[index] = -1;
							}
						}
					}
				}
				findTimes++;
			}
		}

		return resultIndexArr;
	}

	private showResult() {
		if (!this.m_resultData) {
			return;
		}
		AudioManager.getInstance().playMusic(this.m_bgmClip, true, this.m_audioSource);
		if (this.m_resultData.index == 4) {
			tween(this.node).delay(1).call(() => {
				WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_TAKE_OFFER);
			}).start();
		} else {
			this.setButtonStatus(true);
		}
		this.m_lblBonus.string = "x" + this.m_resultData.result;
		this.m_lblLeft.string = String(4 - this.m_resultData.index);
		this.m_resultNode.active = true;
		this.m_timesNode[this.m_resultData.index - 1].active = false;
	}

	private showItem(itemList: number[][]) {
		let delayTime = -1;
		for(let i=0; i<3; i++){
			const lotteryIndexs: number[] = itemList[i];
			let lotterySelNodes: Node[] = null;
			let offsetAngle: number = 0;
			switch(i){
				case 0:
					lotterySelNodes = this.m_lottery1SelectNodes;
					offsetAngle = 20;
					break;
				case 1:
					lotterySelNodes = this.m_lottery2SelectNodes;
					offsetAngle = 30;
					break;
				case 2:
					lotterySelNodes = this.m_lottery3SelectNodes;
					offsetAngle = 60;
					break;
			}

			const index1 = lotteryIndexs[0];
			const index2 = lotteryIndexs[1];
			if (index1>=0 || index2>=0){
				delayTime+=1;
			}
			if ((index1 >= 0 && index2 >= 0) && Math.abs(index1 - index2) == 1){
				const selectNode = lotterySelNodes[2];
				if (selectNode){
					selectNode.angle = offsetAngle * index1 + offsetAngle*0.5;
					const rect = selectNode.getComponentInChildren(UIOpacity);
					
					if (rect) {
						rect.opacity = 0;
						rect.node.scale = v3(3, 3, 1);
						tween(rect).delay(delayTime).call(()=>{
							AudioManager.getInstance().playSound(this.m_rectClips[i], this.m_audioSource);
						}).to(0.3, { opacity: 255 }).start();
						tween(rect.node).delay(delayTime).to(0.3, { scale: v3(1, 1, 1) }).start();
					}
					selectNode.active = true;
				}
				continue;
			}

			let isPlaySound: boolean = false;
			for(let j=0; j<2; j++){
				const index = lotteryIndexs[j];
				const selectNode = lotterySelNodes[j];
				if (index>=0 && selectNode){
					selectNode.angle = offsetAngle * index+this.m_angleOffset[i];
					const rect = selectNode.getComponentInChildren(UIOpacity);
					if (i == 1) {
						const rectNode1 = rect.node.children[0];
						const rectNode2 = rect.node.children[1];
						const aniNode = rect.node.children[2];
						if (index == 0 || index == 6) {
							rectNode1.active = false;
							rectNode2.active = false;
							aniNode.active = true;
						} else {
							rectNode1.active = true;
							rectNode2.active = true;
							aniNode.active = false;
						}
					}
					if(rect){
						rect.opacity = 0;
						rect.node.scale = v3(3, 3, 1);
						tween(rect).delay(delayTime).call(()=>{
							if (!isPlaySound) {
								AudioManager.getInstance().playSound(this.m_rectClips[i], this.m_audioSource);
								isPlaySound = true;
							}
						}).to(0.3, {opacity: 255}).start();
						tween(rect.node).delay(delayTime).to(0.3, { scale: v3(1, 1, 1) }).start();
					}
					selectNode.active = true;
				}
			}
		}
	}

	private setButtonStatus(isEnable: boolean) {
		this.m_btnAgain.interactable = isEnable;
		this.m_btnTake.interactable = isEnable;
		if(isEnable){
			this.m_bottomAni.play();
		} else{
			this.m_bottomAni.stop();
		}
	}

	private onClickTake() {
		this.setButtonStatus(false);
		WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_TAKE_OFFER);
	}

	private onClickAgain() {
		this.setButtonStatus(false);
		WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_TRY_AGAIN);

	}

	onDestroy() {
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TRY_AGAIN_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TAKE_RESULT, this);
	}
}
