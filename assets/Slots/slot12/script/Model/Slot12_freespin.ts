
import { _decorator, Component, Node, Label, Animation, AnimationClip, AnimationState, tween, AudioClip, js } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { UIManager, VIEW_TYPE } from '../../../../Main/script/Controller/UIManager';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
const { ccclass, property,disallowMultiple } = _decorator;


 
@ccclass('Slot12_freespin')
@disallowMultiple(true)
export class Slot12_freespin extends AlertView {
    @property({
        type : Label,
        displayName : "免费spin次数"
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
        displayName : "旋转图",
        group:{name:"循环子动画",id:"animationloop"}
    })
    protected animation_loop_1 : Animation;
    @property({
        type : Animation,
        displayName : "背部光",
        group:{name:"循环子动画",id:"animationloop"}
    })
    protected animation_loop_2 : Animation;

    @property({
        type : Node,
        displayName : "布局根节点"
    })
    protected layoutRoot : Node;

    @property({
        type : AudioClip,
        group:{name:"音效",id:"audio_effect"},
        displayName : "出现"
    })
    protected audioclip_show;

    //内部变量
    private _cb : Function = null;
    private _freespinCount : number;
    //内部变量---

    public freespinCount() : number {
        return this._freespinCount;
    }

    showView(args: any, cb: () => void) {
        this._cb = cb;

        this._freespinCount = args.freeSpin;
        //设置免费的次数
        this.label_freeSpin.string = args.freeSpin.toString();
    }

    start(){
        this.animation.play(this.animationclip_start.name);
        this.animation.on(Animation.EventType.FINISHED,this.onAnimationCallback.bind(this),this);

        AudioManager.getInstance().playSound(this.audioclip_show);
    }

    onAnimationCallback(eventType : Animation.EventType,state : AnimationState) {
        if(eventType === Animation.EventType.FINISHED && state.name == this.animationclip_start.name) {
            this.animation.play(this.animationclip_loop.name);
            this.addComponent(AutoStopTweenOfNode);
            tween(this.node)
                .delay(2.5)
                .call(()=>{
                    this.reqCloseView();
                })
                .start()
        } else if(eventType === Animation.EventType.FINISHED && state.name == this.animationclip_end.name) {
            this._onCloseView();
        }
    }

    private _onCloseView() {
        if(this._cb) {
            this._cb({node:this.label_freeSpin.node,freespinCount:this._freespinCount});
        }

        UIManager.getInstance().closeView(js.getClassName(this));
    }

    reqCloseView(){
        this.animation.play(this.animationclip_end.name);
        this.label_freeSpin.node.setParent(this.layoutRoot,true);
    }

    //动画事件回调
    onAnimEvent(type : string) {
        if(type === "rotate") {
            this.animation_loop_1.play();
        } else if(type === "light") {
            this.animation_loop_2.play();
        }
    }
}


