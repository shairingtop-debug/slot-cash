
import { _decorator, Node, ProgressBar, Label, Button,Sprite,
    Animation,AnimationClip, AnimationState,
    tween, Tween, 
    input, Input,EventKeyboard, KeyCode, 
    instantiate, 
    Vec3, 
    randomRangeInt,Color, 
    AudioClip, AudioSource,
    js,
    sys,
    log
    } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { UIManager } from '../../../../Main/script/Controller/UIManager';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
import { Slot12MachineView,Slot12EventType } from '../view/Slot12MachineView';
import { diamondController } from './diamondController';
const { ccclass, property,disallowMultiple } = _decorator;

type Slot12_SelectMode_Arg = {
    type : number, //1 basic and super 2 only basic
    freeSpin : number,
    energy : number,
    diamondNode : Node,
    machineView : Slot12MachineView,
}

@ccclass('Slot12_SelectMode')
@disallowMultiple(true)
export class Slot12_SelectMode extends AlertView {
    @property({
        type : Label,
        displayName : "免费spin次数"
    })
    protected label_freeSpinCount;

    @property({
        type : ProgressBar,
        group : {name:"SUPER界面组件",id:"selectmodsuper"},
        displayName : "左进度条"
    })
    protected progressBar_left : ProgressBar;
    @property({
        type : ProgressBar,
        group : {name:"SUPER界面组件",id:"selectmodsuper"},
        displayName : "右进度条"
    })
    protected progressBar_right : ProgressBar;
    @property({
        type : Label,
        group : {name:"SUPER界面组件",id:"selectmodsuper"},
        displayName : "进度文字"
    })
    protected label_energy_1 : Label;

    @property({
        type : Node,
        displayName: "超级模式界面闪电特效"
    })
    protected selectSuperMode_LightningEffects : Node[] = [];

    @property({
        type : Animation,
        group : {name:"选择界面出现动画",id:"selectmodopenanim"},
        displayName : "animation"
    })
    protected animation_openSelectMode : Animation;

    @property({
        type : AnimationClip,
        group : {name:"选择界面出现动画",id:"selectmodopenanim"},
        displayName : "basic和super"
    })
    protected animationclip_open_1 : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"选择界面出现动画",id:"selectmodopenanim"},
        displayName : "只有basic"
    })
    protected animationclip_open_2 : AnimationClip;

    @property({
        type : AnimationClip,
        group : {name:"选择界面循环动画",id:"selectmodloopanim"},
        displayName : "basic和super"
    })
    protected animationclip_open_loop_1 : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"选择界面循环动画",id:"selectmodloopanim"},
        displayName : "只有basic"
    })
    protected animationclip_open_loop_2 : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"选择界面关闭动画",id:"selectmodeselectcloseanim"},
        displayName : "关闭"
    })
    protected animationclip_select_close : AnimationClip;

    @property({
        type : Animation,
        group : {name:"选择界面super抖动",id:"selectmodesupershake"},
        displayName : "动画"
    })
    protected animation_super_shake : Animation;
    @property({
        type : AnimationClip,
        group : {name:"选择界面super抖动",id:"selectmodesupershake"},
        displayName : "循环"
    })
    protected animationclip_super_shake_loop : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"选择界面super抖动",id:"selectmodesupershake"},
        displayName : "重置"
    })
    protected animationclip_super_shake_reset : AnimationClip;

    @property({
        type : Node,
        group : {name:"界面根节点" ,id:"rootnodes"},
        displayName : "选择界面"
    })
    protected rootNode_select : Node;
    @property({
        type : Node,
        group : {name:"界面根节点" ,id:"rootnodes"},
        displayName : "随机界面"
    })
    protected rootNode_random : Node;
    @property({
        type : Node,
        group : {name:"界面根节点" ,id:"rootnodes"},
        displayName : "砖石图标的位置节点"
    })
    protected podNode_diamond : Node;

    @property({
        type : Label,
        displayName : "砖石图标上的能量label"
    })
    protected label_diamond_energy : Label;

    @property({
        type : Button,
        displayName: "super按钮",
        tooltip: "播放动画时禁用时使用的"
    })
    protected button_super : Button;

    @property({
        type : Animation,
        group : {name:"随机转盘界面动画",id:"randomanimtions"},
        displayName : "动画"
    })
    protected animation_random : Animation;

    @property({
        type : AnimationClip,
        group : {name:"随机转盘界面动画",id:"randomanimtions"},
        displayName : "开始动画片段"
    })
    protected animationclip_random_start : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"随机转盘界面动画",id:"randomanimtions"},
        displayName : "循环动画片段"
    })
    protected animationclip_random_loop : AnimationClip;
    @property({
        type : [Node],
        displayName : "转盘转时需要隐藏的节点"
    })
    protected nodes_random_hidenodes : Node[] = [];
    @property({
        type : AnimationClip,
        group : {name:"随机转盘界面动画",id:"randomanimtions"},
        displayName : "关闭动画片段"
    })
    protected animationclip_random_close : AnimationClip;

    @property({
        type : Animation,
        group : {name:"随机转盘界面内子动画",id:"randominanimtions"},
        displayName : "边缘闪电特效"
    })
    protected animation_random_edge : Animation;
    @property({
        type : Animation,
        group : {name:"随机转盘界面内子动画",id:"randominanimtions"},
        displayName : "背景光特效"
    })
    protected animation_random_bg : Animation;

    @property({
        type : ProgressBar,
        group : {name:"转盘界面组件",id:"selectmodrandom"},
        displayName : "左进度条"
    })
    protected progressBar_random_left : ProgressBar;
    @property({
        type : ProgressBar,
        group : {name:"转盘界面组件",id:"selectmodrandom"},
        displayName : "右进度条"
    })
    protected progressBar_random_right : ProgressBar;
    @property({
        type : Label,
        group : {name:"转盘界面组件",id:"selectmodrandom"},
        displayName : "进度文字"
    })
    protected label_energy_2 : Label;
    @property({
        type : Node,
        group : {name:"转盘界面组件",id:"selectmodrandom"},
        displayName : "转动的根节点"
    })
    protected node_rotateroot : Node;

    @property({
        type : Node,
        group : {name:"转盘中了的效果组件",id:"randomhitcoms"},
        displayName : "大闪电"
    })
    protected node_randomhit_bigflash : Node;
    @property({
        type : Node,
        group : {name:"转盘中了的效果组件",id:"randomhitcoms"},
        displayName : "小闪电上"
    })
    protected node_randomhit_smallflash_1 : Node;
    @property({
        type : Node,
        group : {name:"转盘中了的效果组件",id:"randomhitcoms"},
        displayName : "小闪电下"
    })
    protected node_randomhit_smallflash_2 : Node;

    @property({
        type : Animation,
        group : {name:"转盘没中的效果组件",id:"randomunhitcoms"},
        displayName : "动画"
    })
    protected animation_randomunhit : Animation;

    @property({
        type : Node,
        displayName : "开始转盘的点击Node"
    })
    protected node_touch : Node; //只有在转盘打开后才active
    
    @property({
        type : AudioSource,
        displayName : "音频播放组件"
    })
    protected audioSource;

    @property({
        type : AudioClip,
        group : {name:"音效",id:"audio_effects"},
        displayName : "充能"
    })
    protected audioclip_addenergy : AudioClip;

    @property({
        type : AudioClip,
        group : {name:"音效",id:"audio_effects"},
        displayName : "点击"
    })
    protected audioclip_click : AudioClip;

    @property({
        type : AudioClip,
        group : {name:"音效",id:"audio_effects"},
        displayName : "转轮出现"
    })
    protected audioclip_wheelshow : AudioClip;
    @property({
        type : AudioClip,
        group : {name:"音效",id:"audio_effects"},
        displayName : "转轮消失"
    })
    protected audioclip_wheelhide : AudioClip;
    @property({
        type : AudioClip,
        group : {name:"音效",id:"audio_effects"},
        displayName : "转轮返回能量"
    })
    protected audioclip_wheelreturn : AudioClip;
    @property({
        type : AudioClip,
        group : {name:"音效",id:"audio_effects"},
        displayName : "转轮中了"
    })
    protected audioclip_wheelhit : AudioClip;
    @property({
        type : AudioClip,
        group : {name:"音效",id:"audio_effects"},
        displayName : "转轮未中"
    })
    protected audioclip_wheelunhit : AudioClip;

    //内部变量
    private _args : Slot12_SelectMode_Arg;
    private _cb: Function = null;

    //是否服务器请求中
    private _isServerRequesting = false;
    //返还的能量值 这个是在服务器返回数据里的 这里只是暂存
    private _returnEnergy = 0;
    //

    public constructor() {
        super();
    }

    onLoad() {
        super.onLoad?.call(this);
        this.hideSelectModeSuperLightning();//默认关闭

        //进度清零
        this.progressBar_left.progress = 0;
        this.progressBar_right.progress = 0;

        this.node_touch.active = false;

        this.node_randomhit_smallflash_1.active = false;
        this.node_randomhit_smallflash_2.active = false;
        this.node_randomhit_bigflash.active = false;

        this.label_diamond_energy.node.active = false;
    }

    onEnable() {
        super.onEnable?.call(this);

        this.animation_openSelectMode.on(Animation.EventType.FINISHED,this.onViewAnimCallback.bind(this),this);

        input.once(Input.EventType.KEY_UP,(event : EventKeyboard) =>{
            if(event.keyCode == KeyCode.F5) {
                this.playAddEnergyAnim(-1,this._args.energy);
            }  
        },this);
    }

    onDisable() {
        super.onDisable?.call(this);
    }


    showView(args: any, cb: () => void) {
        this._args = args;

        this.setFreeSpinCount(this._args.freeSpin);
        
        this._cb = cb;
    }
    
    //1 basic and super 2 only basic
    public showMode(type : number) { 
        if(type === 2) {
            this.animation_openSelectMode.play(this.animationclip_open_1.name);
        } else if(type === 1) {
            this.animation_openSelectMode.play(this.animationclip_open_2.name);
        }
    }

    start() {
        super.start?.call(this);

        this.showMode(this._args.type)

        if(this._args.type == 2) {
            this.podNode_diamond.active = true;

            let diamondNode = instantiate(this._args.diamondNode) as Node;
    
            let lDiamondController = diamondNode.getComponent(diamondController);
            diamondNode.parent = this.podNode_diamond;
            
            //先切换layer setToUIState会使用node的layer来遍历设置子节点的layer
            diamondNode.layer = this.podNode_diamond.layer;
    
            lDiamondController.setToUIState(this._args.energy);
    
            diamondNode.worldPosition = this._args.diamondNode.worldPosition;
            diamondNode.worldScale = this._args.diamondNode.worldScale;
    
            diamondNode.addComponent(AutoStopTweenOfNode);

            {
                //设置转盘界面的状态
                this.progressBar_random_left.progress = this._args.energy / 100;
                this.progressBar_random_right.progress = this._args.energy / 100;
                this.label_energy_2.string = this._args.energy.toString() + "%";
            }
    
            tween(diamondNode)
                .to(0.3,{scale : new Vec3(1.7,1.7,1)})
                .to(1.0,{position : Vec3.ZERO})
                .call(()=>{
                    let animTime = Math.max(1.0,this._args.energy / 25)
                    this.playAddEnergyAnim(animTime, this._args.energy);
                    lDiamondController.changeEnerey(animTime,0,()=>{
                        //时间同步的无需回调
                    });
                })
                .start();
        } else {
            
        }
    }

    public onViewAnimCallback(type : string, state: AnimationState) {
        if(type === Animation.EventType.FINISHED && state.name === this.animationclip_open_1.name)  {
            this.animation_openSelectMode.play(this.animationclip_open_loop_1.name);
        } else if(type === Animation.EventType.FINISHED && state.name === this.animationclip_open_2.name)  {
            this.animation_openSelectMode.play(this.animationclip_open_loop_2.name);
        }
    }

    //播放从钻石图标转能量的动画
    public playAddEnergyAnim(time : number , energy : number) {
        this.progressBar_left.progress = 0;
        this.progressBar_right.progress = 0;

        let toEnergy = energy;
        if(time === -1){
            time = Math.max(1.5,energy / 25);
        }

        this.rootNode_select;
        tween(this.rootNode_random)
            .call(()=>{
                AudioManager.getInstance().playMusic(this.audioclip_addenergy,false,this.audioSource);

                this.showSelectModeSuperLightning();
                this.button_super.interactable = false;
                this.animation_super_shake.play(this.animationclip_super_shake_loop.name);

                tween(this.progressBar_left)
                    .to(time,{progress:toEnergy / 100})
                    .start();

                tween(this.label_energy_1)
                    .to(time,{},{onUpdate:() => {
                        this.label_energy_1.string = Math.floor(this.progressBar_left.progress * 100).toString() + "%";
                    }})
                    .start();
                
                tween(this.progressBar_right)
                    .to(time,{progress:toEnergy / 100})
                    .start();
            })
            .delay(time)
            .call(()=>{
                AudioManager.getInstance().stopMusic(this.audioSource);

                this.hideSelectModeSuperLightning();
                this.animation_super_shake.play(this.animationclip_super_shake_reset.name);

                this.button_super.interactable = true;
            })
            .start();
        
    }

    //设置免费spin的次数
    public setFreeSpinCount(count : number){
        this.label_freeSpinCount.string = count.toString();
    }

    //super 能量位置的边框闪电特效
    public showSelectModeSuperLightning(){
        for (const node of this.selectSuperMode_LightningEffects) {
            node.active = true;
            node.getComponent(Animation).play();
        }
    }
    public hideSelectModeSuperLightning(){
        for (const node of this.selectSuperMode_LightningEffects) {
            node.getComponent(Animation).stop();
            node.active = false;
        }
    }
    //super 能量位置的边框闪电特效 ----------

    public onClickBasic() {
        if(this._isServerRequesting === false) {
            AudioManager.getInstance().playSound(this.audioclip_click,this.audioSource);

            this._args.machineView.reqSelectMode(false);
            this._isServerRequesting = true;

            this._args.machineView.node.once(Slot12EventType.ResSelectMode,(modeType : number, returnEnery? : number)=>{
                this._isServerRequesting = false;
                
                this.animation_openSelectMode.play(this.animationclip_select_close.name);
                this.animation_openSelectMode.once(Animation.EventType.FINISHED,(type : string, state: AnimationState) => {
                    if(type == Animation.EventType.FINISHED && state.name == this.animationclip_select_close.name) {
                        if(this._cb) {
                            this._cb({type:1});
                        }
                        UIManager.getInstance().closeView(js.getClassName(this));
                    }
                },this);
            },this);
        }
    }

    public onClickSuper() {
        if(this._args.energy >= 100) { //满能量直接请求进去super模式
            if(this._isServerRequesting === false) {
                AudioManager.getInstance().playSound(this.audioclip_click,this.audioSource);

                this._args.machineView.reqSelectMode(false);
                this._isServerRequesting = true;
    
                this._args.machineView.node.once(Slot12EventType.ResSelectMode,(modeType : number, returnEnery? : number)=>{
                    this._isServerRequesting = false;
                    if(this._cb) {
                        this._cb({type:2});
                    }
                    UIManager.getInstance().closeView(js.getClassName(this));
                })
            }
        } else { //不是满的就显示转盘界面，在点击转盘界面时再请求
            AudioManager.getInstance().playSound(this.audioclip_click,this.audioSource);

            this.animation_openSelectMode.play(this.animationclip_select_close.name);

            AudioManager.getInstance().playSound(this.audioclip_wheelshow,this.audioSource);
            this.animation_openSelectMode.once(Animation.EventType.FINISHED,(type : string, state: AnimationState) => {
                if(type == Animation.EventType.FINISHED && state.name == this.animationclip_select_close.name) {
                    this.showRandom();
                }
            })
        }
    }

    //显示转盘随机界面
    public showRandom(callback? : ()=>void) {
        this.animation_random.play(this.animationclip_random_start.name);
        if(this.animation_random_edge) {
            this.animation_random_edge.play();
        }
        if(this.animation_random_bg) {
            this.animation_random_bg.play();
        }
        this.animation_random.once(Animation.EventType.FINISHED,(type : string, state: AnimationState) => {
            if(state.name === this.animationclip_random_start.name) {
                this.node_touch.active = true;
                if(callback) {
                    callback();
                }
                this.animation_random.play(this.animationclip_random_loop.name);
            }
        });
    }

    public closeRandom(callback? : ()=>void) {
        AudioManager.getInstance().playSound(this.audioclip_wheelhide,this.audioSource);

        this.animation_random.play(this.animationclip_random_close.name);
        this.animation_random.once(Animation.EventType.FINISHED,(type : string, state: AnimationState) => {
            if(state.name === this.animationclip_random_close.name) {
                if(callback) {
                    callback();
                }
            }
        });
    }

    
    onClickRandomEvent(){
        if(this._isServerRequesting === false) {
            this._args.machineView.reqSelectMode(false);
            this._isServerRequesting = true;

            this._args.machineView.node.once(Slot12EventType.ResSelectMode,(modeType : number , returnEnery? : number)=>{
                this._isServerRequesting = false;
                this.onServerRandomDataBack(modeType, returnEnery);
            },this);
        }
    }

    private onServerRandomDataBack(modeType : number, returnEnery? : number) {
        this.node_touch.active = false; //关闭touch

        for (const node of this.nodes_random_hidenodes) {
            node.active = false;
        }

        this._returnEnergy = returnEnery ? returnEnery : 0;

        if(modeType == 1) {
            AudioManager.getInstance().playSound(this.audioclip_wheelhit);
        } else {
            AudioManager.getInstance().playSound(this.audioclip_wheelunhit);
        }

        this.playRandomEffect(modeType == 1, (hit : boolean) => { //1是super 说明是中了
            if(hit) {
                this.playHitEffect(()=>{
                    this.closeRandom(()=>{
                        if(this._cb) {
                            this._cb({type:2});
                        }
                        UIManager.getInstance().closeView(js.getClassName(this));
                    })
                    
                });
            } else {
                this.playUnhitEffect(()=>{
                    //回调是动画同步过来的,在onCollectEnergy处理了 这里无需做任何事情
                });
            }
        });
    }

    //模拟转到抽奖效果
    protected playRandomEffect(hit : boolean, callback? : (arg : boolean)=>void){
        this.node_rotateroot.eulerAngles = Vec3.ZERO;

        let energy = this.progressBar_random_left.progress * 100
        let stopRotateZ = 0;

        const offestRotateZ = energy / 100 / 2 * 360;
        if(!hit) {
            let r1 = randomRangeInt(1,100 - energy);
            stopRotateZ = -((r1 * 3.6) + offestRotateZ);
        } else {
            let r2 = randomRangeInt(100 - energy + 1,100);
            stopRotateZ = -((r2 * 3.6) + offestRotateZ);
        }

        let rotateCount = 5;

        const speed1 = 90;
        const speed = 360 * 1.05;
        const toRotate = this.node_rotateroot.eulerAngles.clone();
        toRotate.z = stopRotateZ - 360 * rotateCount;

        let totalTime = 7.05;
        let stage1time = 110 / speed1;
        let stage2time = 10 / speed;
        let stage4time = Math.abs(stopRotateZ)/speed * 3;

        let stage3time = totalTime - stage1time - stage2time - stage4time;

        this.node_rotateroot.addComponent(AutoStopTweenOfNode);

        let tttime1 : number;
        tween(this.node_rotateroot)
            .call(()=>{
                tttime1 = sys.now();
                
            })
            .by(30 / speed1,{eulerAngles : new Vec3(0,0,30)})
            .by(40 / speed1,{eulerAngles : new Vec3(0,0,-40)})
            .by(40 / speed1,{eulerAngles : new Vec3(0,0,20)})
            .by(10 / speed, {eulerAngles : new Vec3(0,0,-10)})
            .by(stage3time / rotateCount,{eulerAngles : new Vec3(0,0,-360)})
            .repeat(rotateCount)
            .to(Math.abs(stopRotateZ)/speed * 3,{eulerAngles:toRotate},{easing:"sineOut"})
            .call(()=>{
                if(callback) {
                    callback(hit);
                }
            })
            .call(()=>{
                log("------" + (sys.now() - tttime1).toString());
            })
            .start();
    }

    //播放摇中的动画
    protected playHitEffect(callback? : ()=>void){
        this.node_randomhit_bigflash.active = true;
        let animBigFlash = this.node_randomhit_bigflash.getComponent(Animation);
        let animStateBigFlash = animBigFlash.getState(animBigFlash.defaultClip.name);
        animStateBigFlash.repeatCount = 1;
        animBigFlash.play();
        animBigFlash.once(Animation.EventType.STOP,()=>{
            this.node_randomhit_bigflash.active = false

            this.node_randomhit_smallflash_1.active = true;
            let animSmallFlash1 = this.node_randomhit_smallflash_1.getComponent(Animation);
            let animStateSmallFlash1 = animSmallFlash1.getState(animSmallFlash1.defaultClip.name);
            animStateSmallFlash1.repeatCount = 1;
            animSmallFlash1.play();
            animSmallFlash1.once(Animation.EventType.STOP,()=>{
                this.node_randomhit_smallflash_1.active = false;
            });

            this.node_randomhit_smallflash_2.active = true;
            this.node_randomhit_smallflash_2.addComponent(AutoStopTweenOfNode);
            this.node_randomhit_smallflash_2.getComponent(Sprite).color = new Color(255,255,255,0);
            tween(this.node_randomhit_smallflash_2)
                .delay(0.2)
                .call(()=>{
                    this.node_randomhit_smallflash_2.getComponent(Sprite).color = new Color(255,255,255,255);
                    let animSmallFlash2 = this.node_randomhit_smallflash_2.getComponent(Animation);
                    let animStateSmallFlash2 = animSmallFlash2.getState(animSmallFlash2.defaultClip.name);
                    animStateSmallFlash2.repeatCount = 1;
                    animSmallFlash2.play();
                    animSmallFlash2.once(Animation.EventType.STOP,()=>{
                        this.node_randomhit_smallflash_2.active = false;
                    });
                })
                .delay(0.4)
                .call(()=>{
                    if(callback) {
                        callback();
                    }
                })
                .start();
        });
    }
    //播放未摇中的动画
    protected playUnhitEffect(callback? : ()=>void){
        this.animation_randomunhit.play();
    }

    //没有摇中时的能量收集完成回调
    public onCollectEnergy(){
        const toEnergy = this._returnEnergy;

        this.label_diamond_energy.string = "0%"

        this.label_diamond_energy.node.active = true;
        this.label_diamond_energy.node.setSiblingIndex(2);

        this.label_diamond_energy.node.addComponent(AutoStopTweenOfNode);
        tween(this.label_diamond_energy.node)
            .to(Math.max(0.2,Math.min(2,toEnergy / 10)),{},{onUpdate : (target : object, ratio : number) => {
                this.label_diamond_energy.string = Math.floor(toEnergy * ratio).toString() + "%";
            },})
            .delay(1.0)
            .call(()=>{
                this.closeRandom(()=>{
                    UIManager.getInstance().closeView(js.getClassName(this));
                    if(this._cb) {
                        this._cb({type:1});
                    }
                })
            })
            .start();
    }

    onDestroy() {
        super.onDestroy?.call(this);
        
        Tween.stopAllByTarget(this.progressBar_left);
        Tween.stopAllByTarget(this.progressBar_right);
        Tween.stopAllByTarget(this.rootNode_random);
        Tween.stopAllByTarget(this.label_energy_1);
    }
}
