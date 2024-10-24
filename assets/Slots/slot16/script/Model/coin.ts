
import { 
    _decorator, Component,
    SpriteFrame, Sprite,
    AnimationClip, Animation, AnimationState,
    assert, 
    ParticleSystem2D,
 } from 'cc';
import { CoinSide } from '../utils/typeDefine';
const { ccclass, property, type } = _decorator;

export type CallbackFunc = (coin : Coin) =>void;
 
@ccclass('slot16.coin')
export class Coin extends Component {
    @property({
        type : Sprite,
        displayName : "硬币精灵"
    })
    protected sprite_coin : Sprite;

    @property({
        type : SpriteFrame,
        group : {name:"硬币精灵帧",id:"coin_spriteframe"},
        displayName : "无"
    })
    protected spriteframe_coin_none : SpriteFrame;
    @property({
        type : SpriteFrame,
        group : {name:"硬币精灵帧",id:"coin_spriteframe"},
        displayName : "四叶草"
    })
    protected spriteframe_coin_clover : SpriteFrame;
    @property({
        type : SpriteFrame,
        group : {name:"硬币精灵帧",id:"coin_spriteframe"},
        displayName : "人头"
    })
    protected spriteframe_coin_head : SpriteFrame;

    @property({
        type : AnimationClip,
        group : {name:"硬币动画片段",id:"coin_animclips"},
        displayName : "初始状态"
    })
    protected animationclip_initstate : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"硬币动画片段",id:"coin_animclips"},
        displayName : "旋转"
    })
    protected animationclip_coinrotate : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"硬币动画片段",id:"coin_animclips"},
        displayName : "正常"
    })
    protected animationclip_coinnormal : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"硬币动画片段",id:"coin_animclips"},
        displayName : "幸存"
    })
    protected animationclip_coinnlive : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"硬币动画片段",id:"coin_animclips"},
        displayName : "旋转结束"
    })
    protected animationclip_rotateend : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"硬币动画片段",id:"coin_animclips"},
        displayName : "硬币消失"
    })
    protected animationclip_disappear : AnimationClip;

    @property({
        type : ParticleSystem2D,
        displayName : "金币的消失粒子特效"
    })
    protected particleSystem2d_coindisappear : ParticleSystem2D;

    @property({
        type : Animation,
        displayName : "硬币动画组件"
    })
    protected animation_coin : Animation;

    @property({
        displayName: "最少旋转圈数",
        min:1,
        max:99,
        step:1,
        tooltip:"不要在实例中覆盖此参数，应该在预制里更改",
        //readonly:true,
    })
    protected minRotate = 2;

    
    private _isRotating = false;
    private _curRotateRound = 0;
    private _stopCoinSide = CoinSide.none; //停止旋转时的side 不为none说明需要停止

    private _rotateStopCallback : CallbackFunc = null;
    private _rotateFinishEndCallback : CallbackFunc = null;
    private _disappearCallback : CallbackFunc = null;
    

    onLoad() {
        this.animation_coin.on(Animation.EventType.FINISHED,this._onAnimEvent,this);
        for(const childnode of this.node.children) {
            if(childnode !== this.sprite_coin.node) {
                childnode.active = false;
            }
        }
    }

    public resetToStart(sideType : CoinSide) {
        this.animation_coin.stop();
        this.changeSpriteFrame(sideType);
        this.animation_coin.play(this.animationclip_initstate.name);

        this._isRotating = false;

        this._rotateStopCallback = null;
        this._rotateFinishEndCallback = null;
        this._disappearCallback = null;  
    }

    public get visible() : boolean {
        return this.sprite_coin.enabled;
    }

    public set visible(visible_ : boolean) {
        this.sprite_coin.enabled = visible_;
    }

    public get isRotating() : boolean {
        return this._isRotating;
    }

    public changeSpriteFrame(sideType : CoinSide) {
        switch(sideType){
            case CoinSide.head:
                this.sprite_coin.spriteFrame = this.spriteframe_coin_head;
                break;
            case CoinSide.clover:
                this.sprite_coin.spriteFrame = this.spriteframe_coin_clover;
                break;
            case CoinSide.none:
                this.sprite_coin.spriteFrame = this.spriteframe_coin_none;
                break;
        }
    }

    public startRotate(isJackpot : boolean = false) {
        assert(this._isRotating === false);

        this._curRotateRound = 0;
        this._stopCoinSide = CoinSide.none;

        this.animation_coin.play(this.animationclip_coinrotate.name);

        this._isRotating = true;

        this._rotateStopCallback = null;
        this._rotateFinishEndCallback = null;
        this._disappearCallback = null;  
    }

    private _onAnimEvent(eventType : Animation.EventType, state : AnimationState){
        if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_coinrotate.name) { //旋转动画结束
            this._onRotateOneRoundEnd();
        } else if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_rotateend.name) { //旋转停止动画结束
            this._rotateFinishEndCallback?.(this);
            this._rotateFinishEndCallback = null;
        } else if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_disappear.name) { //消失动画结束
            this._disappearCallback?.(this);
            this._disappearCallback = null;
        }
    }

    //每次旋转一圈的回调
    private _onRotateOneRoundEnd() {
        this._curRotateRound = Math.min(100, this._curRotateRound + 1); //不让他继续加了，防止意外一直++++
        if(this._curRotateRound >= this.minRotate && this._stopCoinSide != CoinSide.none) {
            //this.animation_coin.stop();

            this.changeSpriteFrame(this._stopCoinSide);
            
            this._isRotating = false;

            this._rotateStopCallback?.(this);
            this._rotateStopCallback = null;
        } else {
            this.animation_coin.play(this.animationclip_coinrotate.name); //继续转
        }
    }

    public stopRotate(endSideType : CoinSide, callback? : CallbackFunc) {
        assert(endSideType === CoinSide.clover || endSideType === CoinSide.head);
        this._stopCoinSide = endSideType;
        this._rotateStopCallback = callback;
    }

    public playRotateFinish(islive : boolean = false, callback? : CallbackFunc) {
        this._rotateFinishEndCallback = callback;
        this.animation_coin.play(this.animationclip_rotateend.name);
    }

    //消失动画
    public playDisappearAnim(callback? : CallbackFunc) {
        if(this.isRotating) {
            return; //不应该执行到这里，但是调试会，确保后续逻辑正确直接返回
        }
        this._disappearCallback = callback;
        this.animation_coin.play(this.animationclip_disappear.name);
    }

    //正常状态的待机动画(循环)
    public playNormalAnim() {
        if(this.isRotating) {
            return; //不应该执行到这里，但是调试会，确保后续逻辑正确直接返回
        }
        this.animation_coin.play(this.animationclip_coinnormal.name);
    }

    //保留时的动画（循环）
    public playLiveAnim() {
        if(this.isRotating) {
            return; //不应该执行到这里，但是调试会，确保后续逻辑正确直接返回
        }
        this.animation_coin.play(this.animationclip_coinnlive.name);
    }

    protected onAnimClipEvent(type : string) {
        if(type === "hidecoin") {
            this.visible = false;
        } else if(type === "playparticle1") {
            this.particleSystem2d_coindisappear?.resetSystem();
        }
    }
}