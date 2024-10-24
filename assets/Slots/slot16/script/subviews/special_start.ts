
import { _decorator, Animation, AnimationClip, AnimationState, js, AudioClip, AudioSource } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { UIManager } from '../../../../Main/script/Controller/UIManager';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
const { ccclass, property } = _decorator;


@ccclass('special_start')
export class special_start extends AlertView {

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
        type : AudioSource,
        displayName : "按钮音效"
    })
    private audiosource_button : AudioSource;

    //内部变量
    private _callback? : ()=>void;
    //内部变量---

    showView(args: any, cb: () => void) { //#override
        this._callback = cb;
    }

    onLoad() {
        super.onLoad?.call(this);

        this.animation.on(Animation.EventType.FINISHED,this._onViewAnimEvent,this);
    }

    start () {
        super.start?.call(this);

        this.animation.play(this.animationclip_show.name);
    }
    

    private _onViewAnimEvent(eventType : Animation.EventType,state : AnimationState) {
        if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_hide.name) {
            this._callback?.();
            UIManager.getInstance().closeView(js.getClassName(this));
        } else if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_show.name) {
            this.animation.play(this.animationclip_loop.name);
        }
    }

    onClickClose() {
        this.audiosource_button.play();

        if(!(this.animation.getState(this.animationclip_hide.name)?.isPlaying)) {
            this.animation.play(this.animationclip_hide.name);
        }
    }
}

