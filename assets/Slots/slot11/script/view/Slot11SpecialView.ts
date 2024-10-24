
import { _decorator, Component, Node, Animation, Button, sp, v3, SpriteFrame, Sprite, tween, Prefab, instantiate, view, Camera, find, Vec3, UITransform, Layout, AudioClip, Label} from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { Slot11SpecialBottom } from '../Model/Slot11SpecialBottom';
import { Slot11SpecialResultDices } from '../Model/Slot11SpecialResultDices';
import { Slot11SpecialTimes } from '../Model/Slot11SpecialTimes';
import { Slot11SpecialOverView } from './Slot11SpecialOverView';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = Slot11SpecialView
 * DateTime = Wed Feb 16 2022 14:10:14 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = Slot11SpecialView.ts
 * FileBasenameNoExtension = Slot11SpecialView
 * URL = db://assets/Slots/slot11/script/view/Slot11SpecialView.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
interface RESULT_DATA{
	bonus: number,
	total: number,
	dice: number,
	dice1?: number,
	dice2?: number,
	multiple?: number,
	isOpenLottery?: boolean,
	lotteryPrice?: number
}

@ccclass('Slot11SpecialView')
export class Slot11SpecialView extends Component {
	@property(Slot11SpecialBottom)
	private m_bottomControl: Slot11SpecialBottom = null;

	@property(Node)
	private m_titleFireNode: Node = null;

	@property(Node)
	private m_startBtnLightNode: Node = null;

	@property(Node)
	private m_gameFire: Node = null;

	@property(Slot11SpecialTimes)
	private m_timesNode: Slot11SpecialTimes = null;

	@property(Button)
	private m_btnStart: Button = null;

	@property(sp.Skeleton)
	private m_diceRoll1: sp.Skeleton = null;

	@property(sp.Skeleton)
	private m_diceRoll2: sp.Skeleton = null;

	@property(Sprite)
	private m_dice1: Sprite = null;

	@property(Sprite)
	private m_dice2: Sprite = null;

	@property(SpriteFrame)
	private m_diceFrames: SpriteFrame[] = [];

	@property(Prefab)
	private m_diceResultFab: Prefab = null;

	@property(Layout)
	private m_diceResultContent: Layout = null;

	@property(AudioClip)
	private m_audioClips: AudioClip[] = [];

	@property(AudioClip)
	private m_diceNumAudioClips: AudioClip[] = [];

	@property(Label)
	private m_lblReward: Label = null;

	@property(Slot11SpecialOverView)
	private m_gameOverView: Slot11SpecialOverView = null;

	private m_times: number = 1;
	private m_resultData: RESULT_DATA = null;

	onLoad(){
		this.m_diceRoll1.setStartListener((trackEntry: any) => {
			// var animationName = trackEntry.animation ? trackEntry.animation.name : "";
			// console.log("[track %s][animation %s] start: %s", trackEntry.trackIndex, animationName, new Date().getTime());
			tween(this.node).delay(1.8).call(this.showDiceResult.bind(this)).start();
		});


		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TRY_AGAIN_RESULT, (resultData: any) => {
			// 11: 160000: 80000: 5: 2
			if (resultData['result'] != 1) {
				this.setButtonStatus(true);
				return;
			}
			const info: string = resultData['message'];
			const data = info.split(":");
			this.m_resultData = {
				bonus: Number((Number(data[2]) / 100).toFixed(2)),
				total: Number((Number(data[1]) / 100).toFixed(2)),
				dice: Number(data[3])
			}
			tween(this.node).delay(0.8).call(this.diceRoll.bind(this)).start();
		}, this);

		NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TAKE_RESULT, (resultData: any) => {
			// ConsoleLog.getInstance().info(this, JSON.stringify(resultData));
			// 2060000: 103
			const info: string = resultData['message'];
			const data = info.split(":");
			let bonus = Number((Number(data[0]) / 100).toFixed(2));
			if(this.m_resultData){
				bonus = Number((Number(Number(data[0])/100 - this.m_resultData.total)).toFixed(2));
			}
			this.m_resultData = {
				bonus: bonus,
				total: Number((Number(data[0]) / 100).toFixed(2)),
				dice: 7,
				multiple: Number(data[1]), 
				isOpenLottery: resultData['openWheelFlag'],
				lotteryPrice: resultData['needCoins']
			}
			AudioManager.getInstance().playSound(this.m_audioClips[3]);
			tween(this.node).delay(0.8).call(this.diceRoll.bind(this)).start();
		}, this);
	}

	showGame(){
		this.m_times = 1;
		this.m_timesNode.node.active = true;
		this.m_timesNode.showTimes(this.m_times);
		AudioManager.getInstance().playSound(this.m_audioClips[1]);

		this.m_bottomControl.showView();

		tween(this.node).delay(0.7).call(this.setButtonStatus.bind(this)).start();
	}

	resetGame(){
		this.m_resultData = null;
		this.m_diceResultContent.node.destroyAllChildren();
		this.m_diceResultContent.node.position = v3(0,0,0);
		this.m_titleFireNode.active = false;
		this.m_lblReward.node.active = false;
		this.m_bottomControl.resetView();
		this.m_gameOverView.resetView();
	}

	private setButtonStatus(enable: boolean){
		this.m_btnStart.interactable = enable;
		this.m_startBtnLightNode.active = enable;
	}

	private onClickStart(){
		if(this.m_times == 1){
			AudioManager.getInstance().playMusic(this.m_audioClips[0], true);
		}
		AudioManager.getInstance().playSound(this.m_audioClips[2]);
		this.setButtonStatus(false);
		this.m_timesNode.closeTimes();
		this.m_diceRoll1.node.active = false;
		this.m_diceRoll2.node.active = false;
		WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_TRY_AGAIN);
	}

	private diceRoll(){
		const num = this.m_resultData.dice;
		this.m_resultData.dice1 = CustomTools.randomInt(num>6?num-6:1, num>6?6:num-1);
		this.m_resultData.dice2 = num - this.m_resultData.dice1;
		const diceOffsetY1 =  CustomTools.randomInt(-100, 100);
		const diceOffsetY2 = CustomTools.randomInt(-100, 100);
		const diceRotate1 = CustomTools.randomInt(20, 160);
		const diceRotate2 = CustomTools.randomInt(-160, -20);

		this.m_diceRoll1.node.parent.position = v3(-153, 620+diceOffsetY1);
		this.m_diceRoll2.node.parent.position = v3(153, 620+diceOffsetY2);

		this.m_diceRoll1.node.angle = diceRotate1;
		this.m_diceRoll2.node.angle = diceRotate2;
		this.m_dice1.node.angle = diceRotate1;
		this.m_dice2.node.angle = diceRotate2;

		const diceAniType: string = this.m_times>10?"_fire":"";

		tween(this.node).delay(1).call(() => {
			if (this.m_times > 10) {
				AudioManager.getInstance().playSound(this.m_audioClips[4]);
			} else {
				AudioManager.getInstance().playSound(this.m_audioClips[3]);
			}
			this.m_diceRoll1.node.active = true;
			this.m_diceRoll1.setAnimation(0, "animation" + this.m_resultData.dice1 + diceAniType, false);

			this.m_diceRoll2.node.active = true;
			this.m_diceRoll2.setAnimation(0, "animation" + this.m_resultData.dice2 + diceAniType, false);
		}).start();

		this.m_bottomControl.showItem(this.m_resultData.dice);
	}

	private showDiceResult(){
		if(this.m_resultData.dice != 7){
			AudioManager.getInstance().playSound(this.m_diceNumAudioClips[this.m_resultData.dice - 2]);
		}

		this.m_dice1.node.active = true;
		this.m_dice1.spriteFrame = this.m_diceFrames[this.m_resultData.dice1 - 1];
		this.m_dice2.node.active = true;
		this.m_dice2.spriteFrame = this.m_diceFrames[this.m_resultData.dice2 - 1];


		const resultNode = instantiate(this.m_diceResultFab);
		const resultCpt = resultNode.getComponent(Slot11SpecialResultDices);
		resultNode.parent = this.m_diceResultContent.node;
		this.m_diceResultContent.updateLayout();

		const targetWpos = resultNode.getWorldPosition();
		const viewSize = view.getDesignResolutionSize();

		const camera: Camera = find("Canvas").getComponentInChildren(Camera);
		const out1 = new Vec3();
		camera.convertToUINode(targetWpos, this.m_dice1.node.parent, out1);
		const targetPos1 = v3(out1.x - 40, out1.y + viewSize.height + 250);

		const out2 = new Vec3();
		camera.convertToUINode(targetWpos, this.m_dice2.node.parent, out2);
		const targetPos2 = v3(out2.x + 40, out2.y + viewSize.height + 250);
		
		
		const scale = 80/this.m_dice1.getComponent(UITransform).contentSize.width;

		const distance = getDistance(this.m_dice1.node.position, targetPos1);
		const time = distance/800;
		tween(this.m_dice1.node).delay(1).call(()=>{
			this.m_diceRoll1.node.active = false;
			this.m_diceRoll2.node.active = false;
		}).to(time, { position: targetPos1, scale: v3(scale, scale), angle: -180}).call(()=>{
			const childrenCount = this.m_diceResultContent.node.children.length;
			if (childrenCount % 5 == 1 && Math.floor(childrenCount / 5) > 2) {
				tween(this.m_diceResultContent.node).by(0.2, { position: v3(0, -55, 0) }).start();
			}
			this.m_bottomControl.updateBonus(this.m_resultData.total);
			this.m_lblReward.string = String(this.m_resultData.bonus);
			this.m_lblReward.node.active = true;
			this.m_lblReward.node.getComponent(Animation).play();
			resultCpt.showResult(this.m_diceFrames[this.m_resultData.dice1 - 1], this.m_diceFrames[this.m_resultData.dice2 - 1]);
			this.m_dice1.node.active = false;
			this.m_dice1.node.position = v3(0, 0);
			this.m_dice1.node.angle = 0;
			this.m_dice1.node.scale = v3(0.88, 0.88);
			let delayTime = 0.6;
			if(this.m_resultData.dice == 7){
				this.m_gameOverView.showView(this.m_resultData.multiple, this.m_resultData.total, this.m_resultData.isOpenLottery, this.m_resultData.lotteryPrice);
			} else {
				tween(this.node).delay(delayTime).call(() => {
					this.m_timesNode.showTimes(this.m_times);
					if(this.m_times>7){
						this.m_bottomControl.upFire();
					}
					AudioManager.getInstance().playSound(this.m_audioClips[1]);
				}).start();
				if (this.m_times == 4) {
					tween(this.node).delay(delayTime).call(() => {
						this.m_titleFireNode.active = true;
						AudioManager.getInstance().playSound(this.m_audioClips[5]);
					}).start();
					delayTime += 1;
				} else if (this.m_times == 7){
					tween(this.node).delay(delayTime).call(() => {
						this.m_bottomControl.showFire();
						AudioManager.getInstance().playSound(this.m_audioClips[6]);
					}).start();
					delayTime += 1;
				} else if(this.m_times == 11){
					tween(this.node).delay(delayTime).call(() => {
						this.m_gameFire.active = true;
						AudioManager.getInstance().playSound(this.m_audioClips[7]);
					}).start();
				}
				tween(this.node).delay(delayTime+0.5).call(() => {
					this.setButtonStatus(true);
				}).start();
			}
		}).start();

		tween(this.m_dice2.node).delay(1).to(time, { position: targetPos2, scale: v3(scale, scale), angle: 180 }).call(()=>{
			this.m_dice2.node.active = false;
			this.m_dice2.node.position = v3(0, 0);
			this.m_dice2.node.angle = 0;
			this.m_dice2.node.scale = v3(0.88, 0.88);
		}).start();

		this.m_times++;
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TRY_AGAIN_RESULT, this);
		NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TAKE_RESULT, this);
	}
}

function getDistance(pos1:Vec3, pos2: Vec3){
	return Math.sqrt(Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2));
}
