
import { _decorator, Component, Node, Label, Tween, tween, Prefab, Eventify, SpriteFrame, Sprite, Button,
    input,Input,KeyCode,EventKeyboard, Color, AudioSource, AudioClip, instantiate, Vec3, ParticleSystem2D, sp, ParticleSystem,
} from 'cc';
import { SpeicalBlockController, EventType as BlockControllerEventType } from './special_block_controller';
import { SpecialCoinController, EventType as CoinControllerEventType } from './special_coin_controller';
import { JackpotType, CoinSide } from '../utils/typeDefine';
import { ArgType as JackpotResultArgType } from '../subviews/speical_jackpot_result'
import { ArgType as EndArgType } from '../subviews/special_end';
import ResourcesManager from '../../../../Main/script/Controller/ResourcesManager';
import { UIManager, VIEW_TYPE } from '../../../../Main/script/Controller/UIManager';
import { Coin } from '../Model/coin';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import WSManager from '../../../../Main/script/Controller/network/WSManager';
import { SlotCommon } from '../../../../Main/script/Controller/SlotCommon';
import { NotificationCenter } from '../../../../Main/script/Controller/NotificationCenter';
import CustomTools from '../../../../Main/script/Utils/CustomTools';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
const { ccclass, property } = _decorator;

type CoinResultType = {
    result : number, //
    cumulativeAwards : number,
    totalNumber : number,
    remainingNumber : number,
    awards : number,
    rewardLevel : number,
    rewardMultiple : number,
}
export interface SpecialGameControllerInterface {
    reqRollCoin : (coinSide : CoinSide)=>void;
}

export enum EventType {
    Exit_SpecialMode = "Exit_SpecialMode",
}

/**
 * 特殊玩法主逻辑,和服务器交互的逻辑放这里
 */
 
@ccclass('slot16.specialGameController')
export class SpecialGameController extends Eventify(Component) implements SpecialGameControllerInterface {
    @property({
        type : SpeicalBlockController,
        displayName : "图块逻辑控制",
        displayOrder : -1
    })
    private speicalBlockController : SpeicalBlockController;

    @property({
        type : SpecialCoinController,
        displayName : "金币逻辑控制",
        displayOrder : -1
    })
    private specialCoinController : SpecialCoinController;

    @property({
        type : Label,
        group : {name : "jackpot labels",id: "labels"},
        displayName : "grand"
    })
    private label_jackpot_grand : Label;
    @property({
        type : Label,
        group : {name : "jackpot labels",id: "labels"},
        displayName : "major"
    })
    private label_jackpot_major : Label;
    @property({
        type : Label,
        group : {name : "jackpot labels",id: "labels"},
        displayName : "minor"
    })
    private label_jackpot_minor : Label;
    @property({
        type : Label,
        group : {name : "jackpot labels",id: "labels"},
        displayName : "mini"
    })
    private label_jackpot_mini : Label;

    @property({
        type : Node,
        group : {name : "jackpot anims",id: "jackpotanims"},
        displayName : "grand"
    })
    private animnode_jackpot_grand : Node;
    @property({
        type : Node,
        group : {name : "jackpot anims",id: "jackpotanims"},
        displayName : "major"
    })
    private animnode_jackpot_major : Node;
    @property({
        type : Node,
        group : {name : "jackpot anims",id: "jackpotanims"},
        displayName : "minor"
    })
    private animnode_jackpot_minor : Node;
    @property({
        type : Node,
        group : {name : "jackpot anims",id: "jackpotanims"},
        displayName : "mini"
    })
    private animnode_jackpot_mini : Node;

    @property({
        type : Label,
        displayName : "总分数label"
    })
    private label_totalscore : Label;

    @property({
        type : Node,
        group : {name : "按钮",id : "buttons"},
        displayName : "head"
    })
    private buttonnode_head : Node;
    @property({
        type : Node,
        group : {name : "按钮背景光",id : "buttons"},
        displayName : "head"
    })
    private buttonbgnode_head : Node;
    @property({
        type : Node,
        group : {name : "按钮",id : "buttons"},
        displayName : "tail"
    })
    private buttonnode_tail : Node;
    @property({
        type : Node,
        group : {name : "按钮背景光",id : "buttons"},
        displayName : "tail"
    })
    private buttonbgnode_tail : Node;

    @property({
        type : SpriteFrame,
        group: { name :"按钮精灵帧",id:"button_spriteframes"},
        displayName : "head 亮"
    })
    private spriteframe_button_head_light : SpriteFrame;
    @property({
        type : SpriteFrame,
        group: { name :"按钮精灵帧",id:"button_spriteframes"},
        displayName : "head 灰"
    })
    private spriteframe_button_head_dark : SpriteFrame;
    @property({
        type : SpriteFrame,
        group: { name :"按钮精灵帧",id:"button_spriteframes"},
        displayName : "tail 亮"
    })
    private spriteframe_button_tail_light : SpriteFrame;
    @property({
        type : SpriteFrame,
        group: { name :"按钮精灵帧",id:"button_spriteframes"},
        displayName : "tail 灰"
    })
    private spriteframe_button_tail_dark : SpriteFrame;

    @property({
        type : AudioSource,
        group : { name : "背景音乐",id:"audios"},
        tooltip : "用于减弱背景音乐音量",
        displayName : "播放组件"
    })
    private audiosource_bgm : AudioSource;
    @property({
		type : AudioClip,
		group : { name : "背景音乐",id:"audios"},
        displayName : "音乐"
	})
	private audioclip_specialbgm : AudioClip;

    @property({
		type : AudioSource,
		group : { name : "音效",id:"audios"},
        displayName : "播放组件"
	})
	private audiosource_special : AudioSource;

    @property({
		type : AudioClip,
		group : { name : "音效",id:"audios"},
        displayName : "提示选择"
	})
	private audioclip_choiseone : AudioClip;

    @property({
		type : AudioClip,
		group : { name : "音效",id:"audios"},
        displayName : "有未中的"
	})
	private audioclip_lost : AudioClip;
    @property({
		type : AudioClip,
		group : { name : "音效",id:"audios"},
        displayName : "没有未中的"
	})
	private audioclip_alllive : AudioClip;

    @property({
        type : Prefab,
        displayName : "金币消失移动特效的预制"
    })
    private prefab_disppearCoinMoveEffect : Prefab;

    @property({
        type : ParticleSystem,
        displayName : "下方金币特效"
    })
    private particlesystem_addcoin : ParticleSystem;



    //当前的分数
    private _curScore : number = 0; //总分
    private _curJackpotScore : number = 0;//jackpot的分数
    private _curAddScore : number = 0;//这次加的分数，用于UI展示
    private _totalMutli : number = 0;
    private _lastCoinResult : CoinResultType | null = null;

    private _isInSpecial : boolean = false;

    onLoad() {
        this.closeAllJackpotAnim();
        this.setJackpotNumber(JackpotType.grand,{min:0,max:0,start:0,id:0,time:0});
        this.setJackpotNumber(JackpotType.major,{min:0,max:0,start:0,id:0,time:0});
        this.setJackpotNumber(JackpotType.minor,{min:0,max:0,start:0,id:0,time:0});
        this.setJackpotNumber(JackpotType.mini,{min:0,max:0,start:0,id:0,time:0});
        this.label_totalscore.string = "0";

        changeSpriteColorA(this.buttonbgnode_head.getComponent(Sprite),0);
        changeSpriteColorA(this.buttonbgnode_tail.getComponent(Sprite),0);

        NotificationCenter.getInstance().onEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SLOT16_SPECIAL_COIN_RESULT, this.onResponseRollCoin.bind(this), this);
    }

    start() {

    }

    public get inSpecial() {
        return this._isInSpecial;
    }

    getResultMutli() {
        return this._totalMutli;
    }

    getTotalScore() {
        return this._curScore;
    }

    public startSpecialGame(coinCount : number) {
        this.speicalBlockController.resetToStart();
        this.specialCoinController.resetToStart(coinCount,this);

        this._isInSpecial = true;

        this.closeAllJackpotAnim();
        this.label_totalscore.string = "0";

        this._curScore = 0;
        this._curJackpotScore = 0;
        this._curAddScore = 0;
        this._totalMutli = 0;
        this._lastCoinResult = null;

        this.specialCoinController.node.on(CoinControllerEventType.Coins_Cleared,this._onCoinController_CoinsCleared,this);
        this.speicalBlockController.node.on(BlockControllerEventType.AnimFinish,this._onBlockControllerAnimFinish,this);
        this.speicalBlockController.node.on(BlockControllerEventType.AnimTiming,this._onBlockControllerAnimCoinTiming,this);

        this.speicalBlockController.node.on(BlockControllerEventType.ShouldAddScore,()=>{
            this.changeScore(this._curScore);
        },this)

        
    }

    public endSpecialGame() {
        this.specialCoinController.node.off(CoinControllerEventType.Coins_Cleared,this._onCoinController_CoinsCleared,this);
        this.speicalBlockController.node.off(BlockControllerEventType.AnimFinish,this._onBlockControllerAnimFinish,this);
        this.speicalBlockController.node.off(BlockControllerEventType.AnimTiming,this._onBlockControllerAnimCoinTiming,this);

        this.closeAllJackpotAnim();
        this.label_totalscore.string = "0";

        this.speicalBlockController.resetToStart();

        this.stopButtonAnim();

        this._isInSpecial = false;
    }

    //显示特殊模式开始界面
    public showStartUI() {
        ResourcesManager.getInstance().getSlotBundle().load("res/prefab/views/special_start",(_:Error,prefab : Prefab) => {

            AudioManager.getInstance().playMusic(this.audioclip_specialbgm,true,this.audiosource_bgm);

			UIManager.getInstance().addViewByPrefab(
				VIEW_TYPE.ALERT_VIEW,
				"special_start",
				prefab,
				true,
				{
					
				},
				(args : any)=>{
					this.onStartUIClose();
				}
			);
		});
    }

    public onStartUIClose() {
        this.speicalBlockController.startPlayBlock1Anim();
        this.specialCoinController.playCoinNormalAnim();

        this.playButtonAnim();
        this.setButtonState(true);

        AudioManager.getInstance().playSound(this.audioclip_choiseone,this.audiosource_special);
    }

    public showEndUI(maxCoinType : JackpotType, score_1 : number, score_2? : number) {
        ResourcesManager.getInstance().getSlotBundle().load("res/prefab/views/special_end",(_:Error,prefab : Prefab) => {
			UIManager.getInstance().addViewByPrefab(
				VIEW_TYPE.ALERT_VIEW,
				"special_end",
				prefab,
				true,
				{
					score_1 : score_1,
                    score_2 : score_2,
                    maxCoinType : maxCoinType,
				} as EndArgType,
				(args : any)=>{
					this.onEndUIClose();
				}
			);
		});
    }

    public showJackpotResultUI(score : number, type : JackpotType, callback? : ()=>void) {
        ResourcesManager.getInstance().getSlotBundle().load(
            "res/prefab/views/speical_jackpot_result",
            (_ : Error, prefab : Prefab) => {
                UIManager.getInstance().addViewByPrefab(
                    VIEW_TYPE.ALERT_VIEW,
                    "speical_jackpot_result",
                    prefab,
                    true,
                    {
                        score : score,
                        jackpotType : type,
                    } as JackpotResultArgType,
                    (args : any)=>{
                        callback?.();
                    }
                );
            });
        }

    public onEndUIClose() {
        this.emit(EventType.Exit_SpecialMode);
    }

    //硬币结算动画结束时的回调
    private _onCoinController_CoinsCleared(lostCoins : Readonly<Coin[]>) {
        switch (this.speicalBlockController.curBlockIndex) {
            case 4:
                this.playJackpotAnim(JackpotType.mini);
                break;
            case 5:
                this.playJackpotAnim(JackpotType.minor);
                break;
            case 6:
                this.playJackpotAnim(JackpotType.major);
                break;
            case 7:
                this.playJackpotAnim(JackpotType.grand);
                break;
        }
        
        let promises : Promise<void>[] = [];
        for(let coin of lostCoins) {
            promises.push(new Promise((resolve:()=>void,reject:(reason?: any)=>void)=>{
                this._DisapearCoinMoveToBlock(coin,resolve);
            }));
        }
        Promise.all(promises)
            .then(()=>{
                this.speicalBlockController.nextBlock(lostCoins);
            })
        if(lostCoins.length > 0) {
            AudioManager.getInstance().playSound(this.audioclip_lost,this.audiosource_special);
        } else {
            AudioManager.getInstance().playSound(this.audioclip_alllive,this.audiosource_special);
        }
    }

    //消失的金币移动到block的效果
    private _DisapearCoinMoveToBlock(coin : Coin, callback? : ()=>void) {
        let nodeBlock = this.speicalBlockController.getCurBlockNode();
        if(nodeBlock && this.prefab_disppearCoinMoveEffect) {
            let effectNode = instantiate(this.prefab_disppearCoinMoveEffect);

            effectNode.parent = nodeBlock.parent;
            effectNode.worldPosition = coin.node.worldPosition;
            
            effectNode.addComponent(AutoStopTweenOfNode);
            
            effectNode.getComponent(ParticleSystem2D)?.resetSystem();

            tween(effectNode)
                .to(0.5,{position:nodeBlock.position})
                .call(()=>{
                    if(callback){
                        callback();
                    }
                })
                .removeSelf()
                .start();
        } else {
            if(callback){
                callback();
            }
        }
    }

    //结算时切换coin到正常状态的时间点回调
    private _onBlockControllerAnimCoinTiming(){
        this.specialCoinController.playCoinNormalAnim();
    }
    
        private _checkResult() {
            if(this.specialCoinController.curCoinCount === 0) { //没有硬币了弹结算
                this.showEndUI(this.speicalBlockController.lastJackpotType,this._curJackpotScore,this._curScore - this._curJackpotScore);
            } else if(this.speicalBlockController.isFinalBlock) {
                if(this.specialCoinController.curCoinCount > 0) { //最后的硬币没有结算
                    //this.specialCoinController.allCoinDisappearAnim();
                    this.reqRollCoin(); //直接请求服务器
                } else {
                    this.showEndUI(this.speicalBlockController.lastJackpotType,this._curJackpotScore,this._curScore - this._curJackpotScore);
                }
            }
            else {
                this.playButtonAnim();
                this.setButtonState(true);

                //todo bigwin?
            }
        }

    //图块结算动画播放完毕
    private _onBlockControllerAnimFinish() {
         if(this.speicalBlockController.lastJackpotType != JackpotType.none) {
            this.showJackpotResultUI(this._curAddScore, this.speicalBlockController.lastJackpotType - 1,()=>{
                this._checkResult();
            })
        } else {
            this._checkResult();
        }
    }

    //服务端请求
    private _waitServerResponse = false; //防止多次请求其实在button已经处理了，但是这里还是判断一下
    public reqRollCoin(coinSide? : CoinSide) {
        if(this._waitServerResponse === true){
            return;
        }
        this._waitServerResponse = true;

        WSManager.getInstance().sendSlotMsg(SlotCommon.SLOT_CMD.CS_SLOT16_R_COIN);
    }
    //服务端返回
    public onResponseRollCoin(data : CoinResultType){
        if(data.result != 1) {
            this.emit(EventType.Exit_SpecialMode); //已经不对了，直接关闭特殊玩法
            return;
        }

        this._lastCoinResult = data;

        this._waitServerResponse = false;

        let lostCoinCount = this.specialCoinController.curCoinCount - data.remainingNumber;
        let _addScore = CustomTools.toDecimal(data.awards*1.0/100, 2);

        this._curScore += _addScore;
        this._curAddScore = _addScore;
        if(this.speicalBlockController.curJackpotType != JackpotType.none) {
            this._curJackpotScore += _addScore;
        }

        this._totalMutli += lostCoinCount * data.rewardMultiple;

        this.specialCoinController.onResponseRollCoin(lostCoinCount);
    }

    //按钮
    protected light_buttonHead() {
        this.buttonnode_head.getComponent(Sprite).spriteFrame = this.spriteframe_button_head_light;
        changeSpriteColorA(this.buttonbgnode_head.getComponent(Sprite),255);
    }

    protected dark_buttonHead() {
        this.buttonnode_head.getComponent(Sprite).spriteFrame = this.spriteframe_button_head_dark;
        changeSpriteColorA(this.buttonbgnode_head.getComponent(Sprite),0);
    }

    protected light_buttonTail() {
        this.buttonnode_tail.getComponent(Sprite).spriteFrame = this.spriteframe_button_tail_light;
        changeSpriteColorA(this.buttonbgnode_tail.getComponent(Sprite),255);
    }

    protected dark_buutonTail() {
        this.buttonnode_tail.getComponent(Sprite).spriteFrame = this.spriteframe_button_tail_dark;
        changeSpriteColorA(this.buttonbgnode_tail.getComponent(Sprite),0);
    }

    protected setButtonState(interactable : boolean) {
        this.buttonnode_head.getComponent(Button).interactable = interactable;
        this.buttonnode_tail.getComponent(Button).interactable = interactable;
    }

    public playButtonAnim() {
        Tween.stopAllByTag(112,this);
        tween(this)
            .then(
                tween(this)
                    .call(this.light_buttonHead.bind(this))
                    .call(this.dark_buutonTail.bind(this))
                    .delay(0.8)
                    .call(this.dark_buttonHead.bind(this))
                    .call(this.light_buttonTail.bind(this))
                    .delay(0.8)
            )
            .repeatForever()
            .tag(112)
            .start();
    }
    public stopButtonAnim() {
        Tween.stopAllByTag(112,this);

        changeSpriteColorA(this.buttonbgnode_head.getComponent(Sprite),0);
        changeSpriteColorA(this.buttonbgnode_tail.getComponent(Sprite),0);
    }

    protected onClickHead(){
        this.stopButtonAnim();
        this.light_buttonHead();
        this.dark_buutonTail();
        this.setButtonState(false);

        this.specialCoinController.rollCoin(CoinSide.head);
    }

    protected onClickTail(){
        this.stopButtonAnim();
        this.light_buttonTail();
        this.dark_buttonHead();
        this.setButtonState(false);

        this.specialCoinController.rollCoin(CoinSide.clover);
    }
    //按钮----

    //下方分数

    public setScore(score : number) {
        this.label_totalscore.string = score.toString();
    }

    public addScore(addScore : number) {
        let lastScore = Number.parseFloat(this.label_totalscore.string);
        tween(this.label_totalscore)
            .to(4,
                {},
                {
                    onUpdate:
                        (target : Label, ratio : number) => {
                            this.label_totalscore.string = CustomTools.toDecimal(lastScore + addScore * ratio, 2).toString();
                        }
                }
            )
            .start();
    }

    public changeScore(curScore : number) {
        //
        if(this.particlesystem_addcoin) {
            this.particlesystem_addcoin.play();
        }
        let lastScore = Number.parseFloat(this.label_totalscore.string);
        this.addScore(curScore - lastScore);//分数不会往下减
    }

    //下方分数----

    //上方jackpot相关
    public closeAllJackpotAnim() {
        if(this.animnode_jackpot_grand) {
            this.animnode_jackpot_grand.active = false;
        }
        if(this.animnode_jackpot_major) {
            this.animnode_jackpot_major.active = false;
        }
        if(this.animnode_jackpot_minor) {
            this.animnode_jackpot_minor.active = false;
        }
        if(this.animnode_jackpot_mini) {
            this.animnode_jackpot_mini.active = false;
        }
    }

    public playJackpotAnim(type : JackpotType) {
        this._changeJackpotAnim(type,true);
    }

    public hideJackpotAnim(type : JackpotType) {
        this._changeJackpotAnim(type,false);
    }

    private _changeJackpotAnim(type : JackpotType, active_ : boolean) {
        if(active_) {
            this.closeAllJackpotAnim(); //确保关闭了当前的打开的
        }

        switch (type) {
            case JackpotType.grand:
                {
                    if(this.animnode_jackpot_grand) {
                        this.animnode_jackpot_grand.active = active_;
                    }
                }
                break;
            case JackpotType.major:
                {
                    if(this.animnode_jackpot_major) {
                        this.animnode_jackpot_major.active = active_;
                    }
                }
                break;
            case JackpotType.minor:
                {
                    if(this.animnode_jackpot_minor) {
                        this.animnode_jackpot_minor.active = active_;
                    }
                }
                break;
            case JackpotType.mini:
                {
                    if(this.animnode_jackpot_mini) {
                        this.animnode_jackpot_mini.active = active_;
                    }
                }
                break;
        }
    }

    //copy from SlotMachineView
    private startJackpot(jackpotInfo: SlotCommon.JACKPOT_INFO, label: Label) {
		Tween.stopAllByTarget(label);
		let num = jackpotInfo.start;
		label.string = CustomTools.bigNumber2Str(num);
		const offset = Math.floor((jackpotInfo.max-jackpotInfo.min)/(jackpotInfo.time/1000));
		tween(label).repeatForever(tween().call(()=>{
			let baseNum = num;
			num += offset;
			if (num > jackpotInfo.max) {
				num = jackpotInfo.min + offset;
				baseNum = jackpotInfo.min;
			}
			CustomTools.updateLabelNum(label, baseNum, num, 1);
		}).delay(1)).start();
	}

    public setJackpotNumber(type : JackpotType, jackpotInfo : SlotCommon.JACKPOT_INFO) {
        switch (type) {
            case JackpotType.grand:
                this.label_jackpot_grand.string = jackpotInfo.start.toString();
                break;
            case JackpotType.major:
                this.label_jackpot_major.string = jackpotInfo.start.toString();
                break;
            case JackpotType.minor:
                this.label_jackpot_minor.string = jackpotInfo.start.toString();
                break;
            case JackpotType.mini:
                this.label_jackpot_mini.string = jackpotInfo.start.toString();
                break;
        }
    }

    public changeJackpotNumber(type : JackpotType, jackpotInfo : SlotCommon.JACKPOT_INFO) : void {
        switch (type) {
            case JackpotType.grand:
                this.startJackpot(jackpotInfo,this.label_jackpot_grand);
                break;
            case JackpotType.major:
                this.startJackpot(jackpotInfo,this.label_jackpot_major);
                break;
            case JackpotType.minor:
                this.startJackpot(jackpotInfo,this.label_jackpot_minor);
                break;
            case JackpotType.mini:
                this.startJackpot(jackpotInfo,this.label_jackpot_mini);
                break;
        }
    }
    //上方jackpot相关-----

    public quickLook(callback : ()=>void) {
        this.speicalBlockController.quickLook(callback);
    }

    onDestroy() {
        Tween.stopAllByTarget(this.label_jackpot_grand);
        Tween.stopAllByTarget(this.label_jackpot_major);
        Tween.stopAllByTarget(this.label_jackpot_minor);
        Tween.stopAllByTarget(this.label_jackpot_mini);

        Tween.stopAllByTarget(this);

        Tween.stopAllByTarget(this.label_totalscore);

        NotificationCenter.getInstance().offEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SLOT16_SPECIAL_COIN_RESULT, this);
    }
}

function changeSpriteColorA(sprite : Sprite,a : number)
{
    if(!sprite){
        return;
    }
    let tempColor = sprite.color.clone();
    tempColor.a = a;
    sprite.color = tempColor;
}