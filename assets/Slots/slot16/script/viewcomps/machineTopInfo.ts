
import { _decorator, Component, Animation, AnimationClip, AudioClip } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
const { ccclass, property, disallowMultiple } = _decorator;
 
@ccclass('slot16.machineTopInfo')
@disallowMultiple(true)
export class MachineTopInfo extends Component {
    
    @property({
        type : Animation,
        displayName : "动画组件",
    })
    protected animation : Animation;

    @property({
        type : AnimationClip,
        group : {name:"动画片段",id:"animationclips"},
        displayName : "开始"
    })
    protected animationclip_start : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"动画片段",id:"animationclips"},
        displayName : "触发"
    })
    protected animationclip_effect : AnimationClip;

    @property({
		type : Animation,
		group : {name:"金袋动画",id:"goldbag_anim"},
		displayName : "动画"
	})
	private animation_goldbag : Animation;
	@property({
		type : AnimationClip,
		group : {name:"金袋动画片段",id:"goldbag_anim"},
		displayName : "循环"
	})
	private animationclip_loop : AnimationClip;
	@property({
		type : AnimationClip,
		group : {name:"金袋动画片段",id:"goldbag_anim"},
		displayName : "增加"
	})
	private animationclip_add : AnimationClip;

    @property({
        type : AudioClip,
        displayName : "音效"
    })
    private audioclip_start : AudioClip;

    @property({
        displayName : "开始播放延迟时间",
    })
    private delayTime_startPlay : number = 0.3;

    onLoad() {
        if(this.animation_goldbag.getState(this.animationclip_add.name) === null) {
			this.animation_goldbag.createState(this.animationclip_add);
		}
		if(this.animation_goldbag.getState(this.animationclip_loop.name) === null) {
			this.animation_goldbag.createState(this.animationclip_loop);
		}
    }

    start () {
        // this.scheduleOnce(()=>{
        //     this.playStart();
        // },this.delayTime_startPlay);
    }

    public playStart() {
        this.animation.play(this.animationclip_start.name);
    }

    public playEffect() {
        this.animation.play(this.animationclip_effect.name);
    }

    public startPlayGoldbagLoop() {
        this.animation_goldbag.play(this.animationclip_loop.name);
    }

    private onAnimEvent(type : string) {
        if(type === "play_auido_1") {
            AudioManager.getInstance().playSound(this.audioclip_start);   
        }
    }
} 


