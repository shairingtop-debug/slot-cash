
import { _decorator, Animation, AnimationClip,AnimationState,js, Label, Layout, tween, Tween, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { UIManager } from '../../../../Main/script/Controller/UIManager';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
import { JackpotType } from '../utils/typeDefine';
import CustomTools from "../../../../Main/script/Utils/CustomTools";
const { ccclass, property } = _decorator;

export type ArgType = {
    score_1 : number,
    score_2? : number,
    maxCoinType : JackpotType
}

@ccclass('special_end')
export class special_end extends AlertView {

    @property({
        type : Animation,
        displayName : "动画组件"
    })
    private animation : Animation;

    @property({
        type : AnimationClip,
        group : {name :"界面动画片段", id:"viewanimationclips"},
        displayName : "显示"
    })
    private animationclip_show : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name :"界面动画片段", id:"viewanimationclips"},
        displayName : "循环"
    })
    private animationclip_loop : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name :"界面动画片段", id:"viewanimationclips"},
        displayName : "消失"
    })
    private animationclip_hide : AnimationClip;

    @property({
        type : Layout,
        displayName : "硬币layout"
    })
    private layout_coins : Layout;

    @property({
        type : Label,
        group : {name : "分数文本",id:"scores_label"},
        displayName : "上"
    })
    private label_up : Label;
    @property({
        type : Label,
        group : {name : "分数文本",id:"scores_label"},
        displayName : "下"
    })
    private label_bottom : Label;

    @property({
        type : AudioClip,
        displayName : "界面出现音效"
    })
    private audioclip_congratulations : AudioClip;

    @property({
        type : AudioClip,
        displayName : "点击音效"
    })
    private audioclip_click : AudioClip;

    //内部变量
    private _callback? : ()=>void;
    private _arg : ArgType;
    //内部变量---

    showView(args: any, cb: () => void) { //#override
        this._arg = args as ArgType;
        this._callback = cb;

        let d1 = this._arg.maxCoinType as number;
        while (this.layout_coins.node.children.length > (this._arg.maxCoinType as number)) {
            this.layout_coins.node.removeChild(this.layout_coins.node.children[this.layout_coins.node.children.length - 1]);
        }
        if(this.layout_coins.node.children.length === 2) {
            this.layout_coins.spacingX = 80;
        } else if(this.layout_coins.node.children.length === 3) {
            this.layout_coins.spacingX = 30;
        } else {
            this.layout_coins.spacingX = 0;
        }
    }

    onLoad() {
        super.onLoad?.();

        this.animation.on(Animation.EventType.FINISHED,this._onViewAnimEvent,this);
    }

    start () {
        super.start?.();

        AudioManager.getInstance().stopMusic(); //现在停止播放背景音乐

        this.animation.play(this.animationclip_show.name);

        tween(this.label_up)
            .to(0.4,{},{onUpdate:(target : any, ratio:number)=>{
                this.label_up.string = CustomTools.toDecimal(this._arg.score_1 * ratio, 2).toString();
                // this.label_up.string = Math.floor(this._arg.score_1 * ratio).toString();
            }})
            .start();

        if(this._arg.score_2) {
            tween(this.label_bottom)
                .to(0.4,{},{onUpdate:(target : any, ratio:number)=>{
                    this.label_bottom.string = CustomTools.toDecimal(this._arg.score_2 * ratio, 2).toString();
                    // this.label_bottom.string = Math.floor(this._arg.score_2 * ratio).toString();
                }})
                .start();
        } else {
            this.label_bottom.string = "0";
        }
    }
    

    private _onViewAnimEvent(eventType : Animation.EventType,state : AnimationState) {
        if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_hide.name) {
            this._callback?.();
            UIManager.getInstance().closeView(js.getClassName(this));
        } else if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_show.name) {
            this.animation.play(this.animationclip_loop.name);
        }
    }

    onClickEnd() {
        AudioManager.getInstance().playSound(this.audioclip_click);
        if(!(this.animation.getState(this.animationclip_hide.name)?.isPlaying)) {
            this.animation.play(this.animationclip_hide.name);
        }
    }

    private onAnimEvent(type : string){
        if(type === "congratulations") {
            AudioManager.getInstance().playSound(this.audioclip_congratulations);
        }
    }

    onDestroy(){
        super.onDestroy?.();
        Tween.stopAllByTarget(this.label_up);
        Tween.stopAllByTarget(this.label_bottom);
    }
}

