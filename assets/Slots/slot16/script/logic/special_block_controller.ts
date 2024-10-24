
import { _decorator, Component, Node, AnimationClip, Prefab, Label, instantiate, 
    Animation, 
    Tween, tween,
    Vec3,
    AudioSource,AudioClip,
} from 'cc';
import { JackpotType } from '../utils/typeDefine';
import { Coin } from '../Model/coin';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
const { ccclass, property } = _decorator;

export enum EventType {
    AnimTiming = "AnimTiming", //硬币转换状态的时间点
    AnimFinish = "ANIMFINISH",//动画全部完成的的时间点，这里改变按钮可点击状态和结算
    ShouldAddScore = "ShouldAddScore", //需要播放加分动画
}

/**
 * 特殊玩法方框的控制逻辑
 */

@ccclass("slot16.blcokdata")
export class BlockData {
    @property({
        type : Node,
        displayName : "图"
    })
    public node_block : Node;
    @property({
        type : Node,
        displayName : "序列帧的挂载节点"
    })
    public node_animAttachNode : Node;
    @property({
        type : Label,
        displayName : "数量label"
    })
    public label_count : Label;
    @property({
        type : Animation,
        displayName:"动画"
    })
    public animtion : Animation;
    @property({
        type : Node,
        displayName : "倍率node"
    })
    public mutliNode : Node;
}

@ccclass('slot16.speicalBlockController')
export class SpeicalBlockController extends Component {
    @property({
        type : AnimationClip,
        group : {name:"边缘序列帧动画片段",id:"animclip_edge"},
        displayName : "第1个使用",
        displayOrder : 1,
    })
    protected animclip_edge_1 : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"边缘序列帧动画片段",id:"animclip_edge"},
        displayName : "第2个到第7个使用",
        displayOrder : 1,
    })
    protected animclip_edge_2to7 : AnimationClip;
    @property({
        type : AnimationClip,
        group : {name:"边缘序列帧动画片段",id:"animclip_edge"},
        displayName : "第8个使用",
        displayOrder : 1,
    })
    protected animclip_edge_8 : AnimationClip;

    @property({
        type : Prefab,
        displayName : "边缘序列帧动画的预制",
        displayOrder : -1,
    })
    protected prefab_edgeanim;
    @property({
        type : Prefab,
        displayName : "发光序列帧动画的预制",
        displayOrder : -1,
    })
    protected prefab_light;

    @property({
        type : [BlockData],
        displayName : "图块的相关数据",
        displayOrder : 5,
    })
    protected blockdatas : BlockData[] = [];

    @property({
        type : Node,
        displayName : "总分label",
        tooltip : "动画计算位置用"
    })
    private scoreLabelNode : Node;

    @property({
        type : AudioSource,
        group : {name : "播放组件", id:"audios"},
        displayName : "audio"
    })
    private audiosource : AudioSource;
    @property({
        type : AudioClip,
        group : {name : "jackpot音效", id:"audios"},
        displayName : "mini"
    })
    private audioclip_jackpot_mini : AudioClip;
    @property({
        type : AudioClip,
        group : {name:"jackpot音效", id:"audios"},
        displayName : "minor"
    })
    private audioclip_jackpot_minor : AudioClip;
    @property({
        type : AudioClip,
        group : {name:"jackpot音效", id:"audios"},
        displayName : "major"
    })
    private audioclip_jackpot_major : AudioClip;

    @property({
        type : Animation,
        displayName : "预览动画"
    })
    private animation_quicklook : Animation;


    //内部数据
    private _curBlockIndex = 0;//当前在摇的阶段图块
    //内部数据---
    

    onLoad() {
        for (const blockdata of this.blockdatas) {
            blockdata.label_count.string = "";
            blockdata.node_animAttachNode.removeAllChildren();
            blockdata.node_block.active = true;
        }
    }
    
    public resetToStart(){
        for (const blockdata of this.blockdatas) {
            blockdata.label_count.string = "";
            blockdata.node_animAttachNode.removeAllChildren();
            blockdata.node_block.active = false;
        }

        this._curBlockIndex = 0;
        
    }

    public quickLook(callback : ()=>void){
        this.animation_quicklook.play();
        this.animation_quicklook.once(Animation.EventType.FINISHED,()=>{
            if(callback) {
                callback();
            }
        },this);
    }

    public getCurBlockNode() {
        return this.blockdatas[this.curBlockIndex].node_block;
    }

    //开始播放图块的动画
    public startPlayBlock1Anim() {
        this.playLoopAnim(0); //默认播放第一个的loop动画
    }

    public get curBlockIndex(){
        return this._curBlockIndex;
    }

    public get curJackpotType() {
        if(this._curBlockIndex === 4) {
            return JackpotType.mini;
        } else if(this._curBlockIndex === 5) {
            return JackpotType.minor;
        } else if(this._curBlockIndex === 6) {
            return JackpotType.major;
        } else if(this._curBlockIndex === 7) {
            return JackpotType.grand;
        }

        return JackpotType.none;
    }

    public get lastJackpotType() {
        if(this._curBlockIndex-1 === 4) {
            return JackpotType.mini;
        } else if(this._curBlockIndex-1 === 5) {
            return JackpotType.minor;
        } else if(this._curBlockIndex-1 === 6) {
            return JackpotType.major;
        } else if(this._curBlockIndex-1 === 7) {
            return JackpotType.grand;
        }

        return JackpotType.none;
    }

    public get isFinalBlock() {
        return this._curBlockIndex === 7;
    }

    //count为没中需要结算的硬币数量
    public nextBlock(lostCoins? : Readonly<Coin[]>) {
        if(this._curBlockIndex > 7) {
            return;
        }

        if(this._curBlockIndex === 7) {
            //最后一层全部结算完毕
            let blockData = this.blockdatas[this._curBlockIndex];
            blockData.label_count.string = lostCoins !== undefined ? lostCoins.length.toString() : "";
            blockData.node_block.active = true;

            this.stopLoopAnim(this._curBlockIndex);

            this.playAddScore(this._curBlockIndex);
            return;
        }
        
        let blockData = this.blockdatas[this._curBlockIndex];
        blockData.label_count.string = lostCoins !== undefined && lostCoins.length > 0 ? lostCoins.length.toString() : "";
        blockData.node_block.active = true;
        
        this._curBlockIndex++;

        this.playLoopAnim(this._curBlockIndex);

        if(lostCoins && lostCoins.length > 0) { //有需要结算的硬币
            this.playAddScore(this._curBlockIndex - 1); //结算是上个阶段的
        } else {
            //需要消失的硬币为0
            this.scheduleOnce(()=>{
                this.node.emit(EventType.AnimTiming);
                this.node.emit(EventType.AnimFinish);
            },0.5);    
        } 
    }

    //最后一层结算时使用
    public showLastBlock(count : number) {
        let blockData = this.blockdatas[this.blockdatas.length - 1];
        blockData.label_count.string = count.toString();
        blockData.node_block.active = true;
    }

    //当前阶段图块待机动画
    public playLoopAnim(index : number) {
        if(index < 0 || index > 7) {
            return;
        }

        this.stopLoopAnim(index-1); //自己会处理越界

        let blockData = this.blockdatas[index];

        const node1 = instantiate(this.prefab_light) as Node;
        const node2 = instantiate(this.prefab_edgeanim) as Node;
        blockData.node_animAttachNode.addChild(node1);
        blockData.node_animAttachNode.addChild(node2);

        node1.getComponent(Animation)?.play();
        const anim2 = node2.getComponent(Animation);
        if(anim2){
            if(index === 0) {
                anim2.play(this.animclip_edge_1.name);
            } else if(index === 7) {
                anim2.play(this.animclip_edge_8.name);
            } else {
                anim2.play(this.animclip_edge_2to7.name)
            }
        }
    }

    public stopLoopAnim(index : number) {
        if(index < 0 || index > 7) {
            return;
        }

        let blockData = this.blockdatas[index];

        blockData.node_animAttachNode.removeAllChildren();
    }

    //播放阶段结算加分动画
    public playAddScore(scoreIndex : number) {
        if(scoreIndex > 3) { //jackpot的不一样
            let blockData = this.blockdatas[scoreIndex];
            blockData.animtion.play();
            blockData.animtion.once(Animation.EventType.FINISHED,()=>{
                this.node.emit(EventType.AnimTiming);

                switch (this.curJackpotType - 1) {
                    case JackpotType.mini:
                         AudioManager.getInstance().playSound(this.audioclip_jackpot_mini,this.audiosource);
                         break;
                    case JackpotType.minor:
                         AudioManager.getInstance().playSound(this.audioclip_jackpot_minor,this.audiosource);
                         break;
                    case JackpotType.major:
                         AudioManager.getInstance().playSound(this.audioclip_jackpot_major,this.audiosource);
                         break;
                    case JackpotType.grand:
                         //
                         break;
               }

                tween(blockData.mutliNode)
                    .to(0.15,{scale : new Vec3(1.5,1.5,1)})
                    .then(
                        tween(blockData.mutliNode)
                            .to(0.2,{scale : new Vec3(1.4,1.4,1)})
                            .to(0.2,{scale : new Vec3(1.5,1.5,1)})
                    )
                    .repeat(3)
                    .to(0.15,{scale : new Vec3(1,1,1)})
                    .call(()=>{
                        this.node.emit(EventType.AnimFinish);
                        this.node.emit(EventType.ShouldAddScore);
                    })
                    .start();
            });
        } else {
            let blockData = this.blockdatas[scoreIndex];
            blockData.animtion.play();
            blockData.animtion.once(Animation.EventType.FINISHED,()=>{
                this.node.emit(EventType.AnimTiming);

                let cloneNode = instantiate(blockData.mutliNode);
                cloneNode.addComponent(AutoStopTweenOfNode);
                
                cloneNode.parent = this.scoreLabelNode.parent;
                cloneNode.worldPosition = blockData.mutliNode.worldPosition;
                cloneNode.worldScale = blockData.mutliNode.worldScale;
                cloneNode.worldRotation = blockData.mutliNode.worldRotation;

                let toScale = new Vec3(1.8,1.8,1);
                tween(cloneNode)
                    .set({scale : toScale})
                    .to(0.15,{scale : toScale.add(new Vec3(0.4,0.4,0))})
                    .to(0.15,{scale : toScale})
                    .to(0.5,{position: this.scoreLabelNode.position},{easing:"quintIn"})
                    .hide() //在发送事件前隐藏，要不后面可能会弹出界面导致被暂停后无法显示正常
                    .call(()=>{
                        this.node.emit(EventType.AnimFinish);
                    })
                    .call(()=>{
                        this.node.emit(EventType.ShouldAddScore);
                    })
                    .removeSelf()
                    .start();
            });
        }
    }

    onDestroy(){
        for(let blockdata of this.blockdatas) {
            Tween.stopAllByTarget(blockdata.mutliNode);
        }
    }
}
