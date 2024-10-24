
import { 
    _decorator,
    js,
    Animation,AnimationClip,AnimationState
} from 'cc';
import { UIManager } from '../../../../Main/script/Controller/UIManager';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
const { ccclass, property } = _decorator;

@ccclass('special_lookup')
export class special_lookup extends AlertView {

    @property({
        type : Animation,
        displayName : "动画组件"
    })
    private animation : Animation;

    @property({
        type : AnimationClip,
        displayName : "动画片段"
    })
    private animationclip : AnimationClip;

    //内部变量
    private _callback? : ()=>void;
    //内部变量---


    showView(args: unknown, cb: () => void) {
        this._callback = cb;
    }

    onLoad() {
        super.onLoad?.();
     
        this.animation.on(Animation.EventType.FINISHED,this._onViewAnimEvent,this);
    }

    start() {
        super.start?.();

        this.animation.play(this.animationclip.name);
    }

    private _onViewAnimEvent(eventType : Animation.EventType,state : AnimationState) {
        if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip.name) {
            this._callback?.();
            UIManager.getInstance().closeView(js.getClassName(this));
        }
    }
}
