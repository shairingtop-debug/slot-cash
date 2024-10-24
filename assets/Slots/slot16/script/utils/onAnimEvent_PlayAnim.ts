
import { _decorator, Component, Node, AnimationClip, RenderComponent,Animation, AnimationState, CCString, ccenum, animation } from 'cc';
const { ccclass, property } = _decorator;


/*
*动画片段内播放动画使用，3.6才支持嵌套动画
*使用动画事件实现
*/
 
enum StopActionType {
    none = 1,
    disVisible = 2,
    destory = 3,
}

ccenum(StopActionType)

@ccclass("AnimationInfo")
class AnimationInfo {
    @property({
        type : Animation,
        displayName : "动画"
    })
    public anim : Animation;
    @property({
        type : AnimationClip,
        displayName : "动画片段"
    })
    public animclip : AnimationClip;
}

@ccclass("AnimationInfo_none")
class AnimationInfo_none extends AnimationInfo {
    
}

@ccclass("AnimationInfo_disVisible")
class AnimationInfo_disVisible extends AnimationInfo {
    @property({
        type : RenderComponent,
        displayName : "要隐藏的渲染组件"
    })
    public renderComp : RenderComponent;
}

@ccclass("AnimationInfo_destory")
class AnimationInfo_destory extends AnimationInfo {
    @property({
        type : Node,
        displayName : "要销毁的节点",
        visible : function(this : AnimationInfo_destory) {
            return !this.renderComp;
        }
    })
    public renderNode : Node;
    @property({
        type : RenderComponent,
        displayName : "要销毁的渲染组件",
        visible : function(this : AnimationInfo_destory) {
            return !this.renderNode;
        }
    })
    public renderComp : RenderComponent;
}

@ccclass('onAnimEvent_PlayAnim')
export class onAnimEvent_PlayAnim extends Component {

    @property({
        type : StopActionType,
        displayName : "停止行为",
    })
    protected stopAction : StopActionType = StopActionType.none;

    @property({
        type : [AnimationInfo_none],
        visible: function (this: onAnimEvent_PlayAnim) {
            return this.stopAction === StopActionType.none;
        },
        displayName : "动画信息"
    })
    protected animationInfo_none_s : AnimationInfo_none[] = [];

    @property({
        type : [AnimationInfo_disVisible],
        visible: function (this: onAnimEvent_PlayAnim) {
            return this.stopAction === StopActionType.disVisible;
        },
        displayName : "动画信息"
    })
    protected animationInfo_disVisible_s : AnimationInfo_disVisible[] = [];

    @property({
        type : [AnimationInfo_destory],
        visible: function (this: onAnimEvent_PlayAnim) {
            return this.stopAction === StopActionType.destory;
        },
        displayName : "动画信息"
    })
    protected animationInfo_destory_s : AnimationInfo_destory[] = [];

    @property({
        displayName : "事件参数",
        tooltip : "多个时用于区分触发哪个"
    })
    protected eventArg : string = "";

    private _playAnim(info : AnimationInfo) {
        if(!info || !info.anim){
            return;
        }

        if(info.animclip) {
            let state : AnimationState = info.anim.getState(info.animclip.name);
            if(state === null) {
                state = info.anim.createState(info.animclip);
            }
        }

        let state = info.animclip ? info.anim.getState(info.animclip.name) : info.anim.getState(info.anim.defaultClip?.name);

        if(state && state.wrapMode === AnimationClip.WrapMode.Normal && this.stopAction !== StopActionType.none) {
            info.anim.once(Animation.EventType.FINISHED,()=>{
                this._stopPlay(info);
            });
        }

        if(state) {
            info.anim.play(state.clip.name);
        }
    }

    startPlay(eventArg_ : string = "") {
        if(this.eventArg !== "" && eventArg_ !== this.eventArg) {
            return;
        }

        if(this.stopAction === StopActionType.none) {
            for(let info of this.animationInfo_none_s) {
                this._playAnim(info);
            }
        } else if(this.stopAction === StopActionType.disVisible) {
            for(let info of this.animationInfo_disVisible_s) {
                info.renderComp.enabled = true; //
                this._playAnim(info);
            }
        } else if(this.stopAction === StopActionType.destory) {
            for(let info of this.animationInfo_destory_s) {
                info.renderNode.active = true;
                this._playAnim(info);
            }
        }
    }

    _stopPlay(info : AnimationInfo) {
        if(info instanceof AnimationInfo_destory) {
            info.anim.stop();
            info.renderNode?.destroy();
            info.renderNode?.destroy();
            for (let index = 0; index < this.animationInfo_destory_s.length; index++) {
                if(info === this.animationInfo_destory_s[index]) {
                    this.animationInfo_destory_s[index] = null;
                    break;
                }
            }
        } else if(info instanceof AnimationInfo_disVisible) {
            info.anim.stop();
            info.renderComp.enabled = false;
        }
    }

    stopPlay(eventArg_ : string) {
        if(this.eventArg !== "" && eventArg_ !== this.eventArg) {
            return;
        }

        if(this.stopAction === StopActionType.disVisible) {
            for(let info of this.animationInfo_disVisible_s) {
                info.anim.stop();
                info.renderComp.enabled = false;
            }
        } else if(this.stopAction === StopActionType.destory) {
            for (let index = 0; index < this.animationInfo_destory_s.length; index++) {
                const info = this.animationInfo_destory_s[index];
                if(info) {
                    if(info.anim && info.anim.isValid) {
                        info.anim.stop();
                    }
    
                    if(info.renderNode && info.renderNode.isValid) {
                        info.renderNode.destroy();
                    }
                    if(info.renderComp && info.renderComp.isValid) {
                        info.renderComp.destroy();
                    }
    
                    this.animationInfo_destory_s[index] = null;
                }
            }
        }
    }
}
