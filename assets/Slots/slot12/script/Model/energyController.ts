
import { _decorator, Component, Node, assert,Animation, 
    ProgressBar, Label,Font, AnimationClip, 
    Vec3, input,Input,KeyCode,EventKeyboard, 
    tween, Tween, 
    ParticleAsset,
    SpriteFrame, Sprite, 
    AudioClip
    } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
const { ccclass, property,type,disallowMultiple } = _decorator;
import ConsoleLog from '../../../../Main/script/Utils/ConsoleLog';
import { EnergyCollectInfo } from './energy_collect_info';

const actiontag = 1100123;

/*
* 机台上面的能量控制
*/
@ccclass('energyController')
@disallowMultiple(true)
export class energyController extends Component {
    
    //钻石的底图
    private node_di : Node;
    //上面的闪电图标
    private node_flash : Node;
    //两边的闪电图
    private node_shandian_light : Node;
    //浮动的闪电特效
    private node_effect_shandian : Node;
    //边缘扩散的效果
    private node_edge_anim : Node

    private processbar_energy : ProgressBar;

    @property({
        type : Label,
        displayName: "特殊模式倍率数字"
    })
    protected superModeMutli : Label;

    @property({
        type : Animation,
        displayName : "特殊模式倍率动画"
    })
    protected superModeMutilAnim : Animation

    @property({
        type : Node,
        displayName : "特殊模式倍率根节点"
    })
    protected superModeMutilNode : Node

    @property({
        type : Sprite,
        displayName : "特殊模式倍率底图精灵"
    })
    protected superModeMutilSprite : Sprite

    @property({
        type : Font,
        group:{name:"倍率字体",id:"fontsofnumber"},
        displayName: "紫色"
    })
    protected font_purplenumber : Font
    @property({
        type : Font,
        group:{name:"倍率字体",id:"fontsofnumber"},
        displayName: "绿色"
    })
    protected font_greennumber : Font
    @property({
        type : Font,
        group:{name:"倍率字体",id:"fontsofnumber"},
        displayName: "黄色"
    })
    protected font_yellownumber : Font
    @property({
        type : Font,
        group:{name:"倍率字体",id:"fontsofnumber"},
        displayName: "蓝色"
    })
    protected font_bluenumber : Font

    @property({
        type : SpriteFrame,
        group:{name:"倍率背景图",id:"bgofnumber"},
        displayName: "紫色"
    })
    protected sf_purple : SpriteFrame
    @property({
        type : SpriteFrame,
        group:{name:"倍率背景图",id:"bgofnumber"},
        displayName: "绿色"
    })
    protected sf_green : SpriteFrame
    @property({
        type : SpriteFrame,
        group:{name:"倍率背景图",id:"bgofnumber"},
        displayName: "黄色"
    })
    protected sf_yellow : SpriteFrame
    @property({
        type : SpriteFrame,
        group:{name:"倍率背景图",id:"bgofnumber"},
        displayName: "蓝色"
    })
    protected sf_blue : SpriteFrame

    @property({
        type : ParticleAsset,
        displayName : "能量拖尾粒子"
    })
    protected emergy_particleAsset : ParticleAsset

    @property({
		type : AudioClip,
		group : {name : "音效", id:"auido_effects"},
		displayName : "收集能量"
	})
	protected audioclip_collectenergy : AudioClip;


    private _showfulleffecting = false;


    onLoad() {
        this.node_di = this.node.getChildByName("diamond_di");
        this.node_flash = this.node_di.getChildByName("diamond_flash");
        this.node_shandian_light = this.node.getChildByName("shandian_light");
        this.node_effect_shandian = this.node.getChildByName("shandian2");
        this.node_edge_anim = this.node.getChildByName("img_edge_anim");
        this.node_edge_anim.scale = Vec3.ZERO;

        assert(this.node_di && this.node_flash && this.node_shandian_light && this.node_effect_shandian && this.node_edge_anim);

        this.node_flash.active = false;

        this.processbar_energy = this.node_di.getComponent(ProgressBar);
        this.processbar_energy.progress = 0;

        this.node_effect_shandian.active = false;
        this.node_shandian_light.active = false;

        this.superModeMutilNode.active = false;

        this.node_edge_anim.active = false;
    }

    start () {
        //test
        input.on(Input.EventType.KEY_DOWN,(event : EventKeyboard) => {
            // if(event.keyCode === KeyCode.DIGIT_1) {
            //     this.showSuperMode(2);
            // }
            // if(event.keyCode === KeyCode.DIGIT_2) {
            //     this.showSuperMode(5);
            // }
            // if(event.keyCode === KeyCode.DIGIT_3) {
            //     this.showSuperMode(10);
            // }
            // if(event.keyCode === KeyCode.DIGIT_4) {
            //     this.showSuperMode(100);
            // }
            // if(event.keyCode === KeyCode.DIGIT_5) {
            //     this.hideSuperMode();
            // }

            if(event.keyCode === KeyCode.BACK_QUOTE) {
                this.addEnerey(10);
            }
            if(event.keyCode === KeyCode.DASH) {
                this.hideFullEffect();
            }
        },this);
    }

    private _curEnereyCount : number = 0;

    public get energy() {
        return this._curEnereyCount;
    }

    public get diamondNode() : Node {
        return this.node_di;
    }

    public addEnerey(add : number = 0) {
        if(add === 0) {
            return;
        }
        
        if(this._curEnereyCount >= 100) {
            //已经满了，就返回不重置动画状态
            return;
        }

        this._curEnereyCount =  Math.min(100,add + this._curEnereyCount);

        const lastEnerryCount  = this.processbar_energy.progress * 100
        
        this.node_shandian_light.active = true;
        
        Tween.stopAllByTag(actiontag,this.processbar_energy);

        tween(this.processbar_energy)
            .to(
                Math.max(0.2,(this._curEnereyCount - lastEnerryCount) / 50),
                {progress:this._curEnereyCount / 100}
            )
            .call(()=>{
                if(this.processbar_energy.progress >= 1.0) {
                    this.showFullEffect();
                }  
            })
            .tag(actiontag)
            .start();
    }

    public setEnergy(energy : number) {
        if(energy === 0) {
            this.clearEnergy();
        } else {
            let anim_flash = this.node_flash.getComponent(Animation);
            let anim_effect_shandian = this.node_effect_shandian.getComponent(Animation);

            anim_flash.stop();
            this.node_flash.active = false;
            anim_effect_shandian.stop();
            this.node_effect_shandian.active = false;

            this.node_shandian_light.active = true;

            this._curEnereyCount = energy;
            this.processbar_energy.progress = energy / 100;

            this.node_edge_anim.active = false;

            this._showfulleffecting = false;
        }
    }

    public clearEnergy() {
        let anim_flash = this.node_flash.getComponent(Animation);
        let anim_effect_shandian = this.node_effect_shandian.getComponent(Animation);

        anim_flash.stop();
        this.node_flash.active = false;
        anim_effect_shandian.stop();
        this.node_effect_shandian.active = false;

        this.node_shandian_light.active = false;

        this._curEnereyCount = 0;
        this.processbar_energy.progress = 0;

        this.node_edge_anim.active = false;

        this._showfulleffecting = false;
    }

    public showFullEffect(){
        if(!this._showfulleffecting) {
            this._showfulleffecting = true;
        }

        this.node_flash.active = true;
        let anim_flash = this.node_flash.getComponent(Animation);
        anim_flash.play();

        this.node_effect_shandian.active = true;
        let anim_effect_shandian = this.node_effect_shandian.getComponent(Animation);
        anim_effect_shandian.play();

        const animState = anim_flash.getState("diamond_breathe");
        animState.wrapMode = AnimationClip.WrapMode.Loop;

        this.node_edge_anim.active = true;
        let edgeAnim = this.node_edge_anim.getComponent(Animation);
        edgeAnim.play();
    }

    public hideFullEffect(){
        this._showfulleffecting = false;

        let anim_flash = this.node_flash.getComponent(Animation);
        anim_flash.stop();
        this.node_flash.active = false;
        this.node_flash.scale = Vec3.ONE;

        this.node_effect_shandian.active = false;
        this.node_edge_anim.active = false;
    }

    public showSuperMode(mutli : number) { //2x(绿) 5x(蓝) 10x(紫) 100x(黄)
        if(mutli === 2) {
            if(this.font_greennumber){
                this.superModeMutli.font = this.font_greennumber
                this.superModeMutli.string = "2x";
                this.superModeMutilSprite.spriteFrame = this.sf_green;
            }
        } else if(mutli === 5) {
            if(this.font_bluenumber){
                this.superModeMutli.font = this.font_bluenumber
                this.superModeMutli.string = "5x";
                this.superModeMutilSprite.spriteFrame = this.sf_blue;
            }
        } else if(mutli === 10) {
            if(this.font_purplenumber){
                this.superModeMutli.font = this.font_purplenumber
                this.superModeMutli.string = "10x";
                this.superModeMutilSprite.spriteFrame = this.sf_purple;
            }
        } else if(mutli === 100) {
            if(this.font_yellownumber){
                this.superModeMutli.font = this.font_yellownumber
                this.superModeMutli.string = "100x";
                this.superModeMutilSprite.spriteFrame = this.sf_yellow;
            }
        }
        
        this.superModeMutilNode.active = true;
        let curAnimState = this.superModeMutilAnim.getState(this.superModeMutilAnim.defaultClip.name);
        if(!curAnimState || !curAnimState.isPlaying) {
            this.superModeMutilAnim.play();
        }
    }

    public hideSuperMode(){
        this.superModeMutilAnim.stop();
        this.superModeMutilNode.active = false;
    }

    //收集能量
    public collectEnergy(energyNode : Node, callback? : ()=>void) {
        energyNode.setParent(this.node,true);
        const comp = energyNode.getComponent(EnergyCollectInfo);
        tween(energyNode)
            .call(()=>{
                comp?.playAnim.call(comp);

                AudioManager.getInstance().playSound(this.audioclip_collectenergy);
            })
            .delay(0.3)
            .to(0.8,{position:new Vec3(0,0,0)})
            .call(()=>{
                ConsoleLog.getInstance().info(this, "here");
            })
            .call(()=>{
              energyNode.destroy();
              this.addEnerey(comp?.energy)
            })
            .call(()=>{
                energyNode.destroy();
                if(callback) {
                    callback();
                }
            })
            .tag(actiontag)
            .start();
    }

    onDestroy() {
        Tween.stopAllByTag(actiontag);
    }
}
