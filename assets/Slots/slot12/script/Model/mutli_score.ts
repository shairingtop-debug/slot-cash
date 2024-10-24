
import { _decorator, Component, Node, Animation, AnimationState, AnimationClip, Label, Tween, tween, find, Camera, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
const { ccclass, property } = _decorator;


 /*
 *特殊模式分数加倍特效动画
 */
@ccclass('mutli_score')
export class mutli_score extends Component {

    @property({
        type : Animation,
        displayName : "动画"
    })
    protected animation_root : Animation;

    @property({
        type : Node,
        displayName : "内部根节点",
        tooltip:"便于隐藏"
    })
    protected inner_root : Node;

    @property({
        type : Animation,
        displayName : "闪电动画"
    })
    protected animation_flash : Animation;

    @property({
        type : Label,
        displayName : "数字label"
    })
    protected label_number : Label;

    @property({
        type : Node,
        displayName : "用于拦截输入的节点"
    })
    protected node_blockinput : Node;

    @property({
        type : AudioClip,
        group : {name:"音效",id:"audios"},
        displayName : "长"
    })
    protected audioclip_long : AudioClip;
    @property({
        type : AudioClip,
        group : {name:"音效",id:"audios"},
        displayName : "短"
    })
    protected audioclip_short : AudioClip;

    private _score : number;
    private _mutli : number;
    private _originCameraOrthoHeight : number;
    private _callback? : Function;


    onLoad() {
        const canvas = find("Canvas");
        const camera = canvas.getComponentInChildren(Camera);
        this._originCameraOrthoHeight = camera.orthoHeight;

        this.inner_root.active = false;
        this.animation_flash.node.active = false;
    }

    play(score : number,mutli : number,callback? : ()=>void) {
        this._score = score;
        this._mutli = mutli;

        this.inner_root.active = true;
        this._callback = callback;

        if(this.node_blockinput){
            this.node_blockinput.active = true;
        }

        this.animation_root.play();
        this.animation_root.once(Animation.EventType.FINISHED, this.onAnimFinish.bind(this), this);

        AudioManager.getInstance().playSound(this.audioclip_short);
    }

    onAnimFinish(type, state) {
        this.   inner_root.active = false;
        if(this.node_blockinput){
            this.node_blockinput.active = false;
        }
        if(this._callback) {
            this._callback();
            this._callback = undefined;
        }
    }

    onAnimEvent(type : string,param2 : number | string) {
        if(type === "show_flash") {
            this.animation_flash.node.active = true;
            const animationState = this.animation_flash.getState(this.animation_flash.defaultClip.name);
            animationState.wrapMode = AnimationClip.WrapMode.Loop;
            this.animation_flash.play();
        } else if(type === "hide_flash") {
            this.animation_flash.stop();
            this.animation_flash.node.active = false;
        } else if(type === "cameraZoomIn") {
            const canvas = find("Canvas");
			const camera = canvas.getComponentInChildren(Camera);
            tween(this.node)
                .to(0.3,{},{onUpdate : (target?, ratio?)=>{
                    camera.orthoHeight = this._originCameraOrthoHeight - ratio * 150;
                }})
                .start();
        } else if(type === "cameraZoomOut") {
            const canvas = find("Canvas");
			const camera = canvas.getComponentInChildren(Camera);
            tween(this.node)
                .to(0.2 ,{},{onUpdate : (target?, ratio?)=>{
                    camera.orthoHeight = this._originCameraOrthoHeight - 150 + ratio * 150;
                }})
                .start();
        } else if(type === "add_score_1") {
            if(typeof (param2) == "number") {
                this.label_number.string = "";
                tween(this.label_number)
                    .to(param2 as number,{},{onUpdate:(target?: object, ratio?: number)=>{
                        this.label_number.string = Math.floor(this._score * ratio).toString();
                    }})
                    .start();
            }
        } else if(type === "add_score_2") {
            if(typeof (param2) == "number") {
                this.label_number.string = "";
                tween(this.label_number)
                    .to(param2 as number,{},{onUpdate:(target?: object, ratio?: number)=>{
                        this.label_number.string = (this._score + Math.floor(this._score * (this._mutli - 1) * ratio)).toString();
                    }})
                    .start();
            }
        }
    }

    onDestroy() {
        Tween.stopAllByTarget(this.label_number);
        Tween.stopAllByTarget(this.node)
        const canvas = find("Canvas");
		const camera = canvas.getComponentInChildren(Camera);
        camera.orthoHeight = this._originCameraOrthoHeight;
    }
}
