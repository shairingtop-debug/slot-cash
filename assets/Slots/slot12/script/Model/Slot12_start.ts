
import { _decorator, ccenum, Label, Animation, AnimationClip, AnimationState,AudioClip, js} from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { UIManager } from '../../../../Main/script/Controller/UIManager';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
const { ccclass, property,type,disallowMultiple } = _decorator;

enum ModeType {
    none = 0,
    basic = 1,
    super = 2,
}
ccenum(ModeType);
 
@ccclass('Slot12_start')
@disallowMultiple(true)
export class Slot12_start extends AlertView {
    
    @property({
        type : ModeType,
        displayName : "模式"
    })
    public modeType : ModeType = ModeType.none;
    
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
        type : AudioClip,
        displayName : "点击音效"
    })
    protected audioclip_click;

    //内部变量
    private _cb : Function = null;
    //内部变量---

    showView(args: any, cb: () => void) {
        this._cb = cb;

        //设置免费的次数
        this.label_freeSpin.string = args.freeSpinCount.toString();
    }

    start(){
        this.animation.play(this.animationclip_start.name);
        this.animation.on(Animation.EventType.FINISHED,this.onAnimationCallback.bind(this),this);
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
            this._cb(this.modeType);
        }
        
        UIManager.getInstance().closeView(js.getClassName(this));
    }

    onClickStart(){
        AudioManager.getInstance().playSound(this.audioclip_click);
        this.animation.play(this.animationclip_end.name);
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