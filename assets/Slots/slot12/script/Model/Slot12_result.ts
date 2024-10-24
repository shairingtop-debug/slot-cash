
import { _decorator, Component, Node, Label, Animation, AnimationClip, AnimationState, AudioClip,js } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { UIManager } from '../../../../Main/script/Controller/UIManager';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
const { ccclass, property } = _decorator;


 
@ccclass('Slot12_result')
export class Slot12_result extends AlertView {
    @property({
        type : Label,
        displayName : "分数控件"
    })
    protected label_freeSpin : Label;

    @property({
        type : Animation,
        displayName : "动画"
    })
    protected animation : Animation;

    @property({
        type : AnimationClip,
        displayName : "初始状态",
        group:{name:"动画片段",id:"animationclips"}
    })
    protected animationclip_initstate : AnimationClip;
    @property({
        type : AnimationClip,
        displayName : "开始",
        group:{name:"动画片段",id:"animationclips"}
    })
    protected animationclip_start : AnimationClip;
    @property({
        type : AnimationClip,
        displayName : "循环",
        group:{name:"动画片段",id:"animationclips"}
    })
    protected animationclip_loop : AnimationClip;
    @property({
        type : AnimationClip,
        displayName : "结束",
        group:{name:"动画片段",id:"animationclips"}
    })
    protected animationclip_end : AnimationClip;

    @property({
        type : Animation,
        displayName : "背部光",
        group:{name:"循环子动画",id:"animationloop"}
    })
    protected animation_loop_2 : Animation;

    @property({
        type : AudioClip,
        displayName : "点击音效"
    })
    protected audioclip_click;
    @property({
        type : AudioClip,
        displayName : "提示声音"
    })
    protected audioclip_show_1;

    //内部变量
    private _cb : Function = null;
    //内部变量---

    showView(args: any, cb: () => void) {
        this._cb = cb;
        //设置免费的次数
        this.label_freeSpin.string = args.score.toString();
    }

    start(){
        this.animation.play(this.animationclip_start.name);
        this.animation.on(Animation.EventType.FINISHED,this.onAnimationCallback.bind(this),this);

        AudioManager.getInstance().playSound(this.audioclip_show_1);
    }

    onAnimationCallback(eventType : Animation.EventType,state : AnimationState) {
        if(eventType === Animation.EventType.FINISHED && state.name == this.animationclip_start.name) {
            this.animation.play(this.animationclip_loop.name);
        } else if(eventType === Animation.EventType.FINISHED && state.name == this.animationclip_end.name) {
            this._onCloseView();
        }
    }

    private _onCloseView() {
        if(this._cb) {
            this._cb();
        }

        UIManager.getInstance().closeView(js.getClassName(this));
    }

    reqCloseView(){
        AudioManager.getInstance().playSound(this.audioclip_click);
        this.animation.play(this.animationclip_end.name);
    }

    //动画事件回调
    onAnimEvent(type : string) {
        if(type === "rotate") {
            
        } else if(type === "light") {
            this.animation_loop_2.play();
        }
    }
}

