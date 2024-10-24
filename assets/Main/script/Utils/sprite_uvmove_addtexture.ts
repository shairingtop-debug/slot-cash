
import { _decorator, Component, Node,Sprite, Texture2D,renderer, CCFloat, math, clamp, assert, Eventify, ccenum, CCInteger, Size, CCBoolean } from 'cc';
const { ccclass, property,requireComponent,executionOrder,executeInEditMode,playOnFocus } = _decorator;

export enum UVY_TYPE {
    none = 0,//使用默认uv y
    set = 1, //设置固定uv y
    mutli = 2, //uv y  x  mutli
}
ccenum(UVY_TYPE);

export enum UVX_TYPE {
    realsize = 1,
    repeat = 2,
}
ccenum(UVX_TYPE);

@ccclass('sprite_uvmove_addtexture')
@requireComponent(Sprite)
@executionOrder(110 + 1000) //需要比sprite晚（sprite 是110），不然获取sprite的材质实例会有问题
//@executeInEditMode(true)
//@playOnFocus(true)
export class sprite_uvmove_addtexture extends Eventify(Component) {
    @property({
        type : Texture2D,
        displayName : "叠加纹理",
        displayOrder : 100
    })
    protected texture2d_add : Texture2D;

    @property({
        group : {name:"材质参数",id:"matparams"},
        displayName : "颜色叠加系数",
        displayOrder : 1000
    })
    protected addRatio : number = 1.0;

    @property({
        type : UVY_TYPE,
        group : {name:"材质参数",id:"matparams"},
        displayName : "UV y类型",
        displayOrder : 1000
    })
    protected uvy_type : UVY_TYPE = UVY_TYPE.none;

    @property({
        displayName : "UV y 设置值",
        group : {name:"材质参数",id:"matparams"},
        displayOrder : 1000,
        visible : function(this : sprite_uvmove_addtexture) {
            return this.uvy_type === UVY_TYPE.set;
        }
    })
    protected uvy_set_number : number = 0.5;

    @property({
        displayName : "UV y 倍率",
        group : {name:"材质参数",id:"matparams"},
        displayOrder : 1000,
        visible : function(this : sprite_uvmove_addtexture) {
            return this.uvy_type === UVY_TYPE.mutli;
        }
    })
    protected uvy_mutli_number : number = 1.0;


    @property({
        type : UVX_TYPE,
        displayName : "UV x类型",
        group : {name:"材质参数",id:"matparams"},
        displayOrder : 1500,
    })
    protected uvx_type : UVX_TYPE = UVX_TYPE.realsize;
    
    @property({
        type : CCInteger,
        displayName : "UV x repeat数量",
        group : {name:"材质参数",id:"matparams"},
        displayOrder : 1500,
        step : 1,
        visible : function(this : sprite_uvmove_addtexture) {
            return this.uvx_type === UVX_TYPE.repeat;
        }
    })
    protected uvx_repeat : number = 1;


    @property({
        displayName : "自增",
        displayOrder : 2000,
    })
    protected auto_add : boolean = false;

    @property({
        displayName : "速度",
        displayOrder : 2000,
        visible : function(this : sprite_uvmove_addtexture) {
            return this.auto_add;
        }
    })
    protected addSpeed : number = 0.5;

    @property({
        displayName : "是否循环",
        displayOrder : 2000,
        visible : function(this : sprite_uvmove_addtexture) {
            return this.auto_add;
        }
    })
    protected loop : boolean = true;

    @property({
        displayName : "循环间隔时间（s）",
        displayOrder : 2000,
        visible : function(this : sprite_uvmove_addtexture) {
            return this.auto_add;
        }
    })
    protected loopInterval : number = 0.0;

    @property({
        displayName : "是否自动开始",
        displayOrder : 2000,
        visible : function(this : sprite_uvmove_addtexture) {
            return this.auto_add;
        }
    })
    protected playOnload : boolean = false;

    @property({
        type : CCFloat,
        displayName : "进度"
    })
    public get percent() {
        return this._percent;
    }
    public set percent(data : number) {
        clamp(data, 0.0, 1.0);
        this._percent = data;

        this._pass?.setUniform(this._uniformhandle_percent,data);
    }

    @property({
        type : CCBoolean,
        displayName : "开始播放",
        tooltip : "给动画K帧用的"
    })
    public set animStartPlay(play_ : boolean) {
        if(play_) {
            this.startPlay();
        }
    }

    private _percent : number;

    private _matInstance : renderer.MaterialInstance;
    private _pass : renderer.Pass;
    private _uniformhandle_percent : number;

    private _loop_waittime : number = 0.0;

    private _pause = true;

    onEnable() {
        const curMatInstance = this.getComponent(Sprite).getMaterialInstance(0);
        if(!this._matInstance || (this._matInstance && curMatInstance !== this._matInstance)) {
            this._matInstance = curMatInstance;            

            if(this.texture2d_add) {
                this._matInstance.setProperty("uvMoveTexture",this.texture2d_add);
            }
    
            this._pass = this._matInstance.passes[0];


            if(this.uvy_type === UVY_TYPE.set) {

                this._matInstance.recompileShaders({"UV_SET":1,"UV_MUTLI":0});
                this._matInstance.setProperty("uvy",this.uvy_set_number);
            } else if(this.uvy_type === UVY_TYPE.mutli) {

                this._matInstance.recompileShaders({"UV_MUTLI":1,"UV_SET":0});
                this._matInstance.setProperty("uvy",this.uvy_mutli_number);
            }

            if(this.uvx_type === UVX_TYPE.repeat) {
                this._matInstance.setProperty("repeat",this.uvx_repeat);
            } else if(this.uvx_type === UVX_TYPE.realsize) {
                const spritframe = this.getComponent(Sprite).spriteFrame;
                const originTextureSize_width = spritframe.width;
                const addTextureSize_width = this.texture2d_add.width;

                this._matInstance.setProperty("repeat",originTextureSize_width / addTextureSize_width);
            }

            
            this._uniformhandle_percent = this._pass.getHandle("percent");
            

            this._matInstance.setProperty("addColorRatio",this.addRatio);

            if(this.playOnload && this.auto_add) {
                this._pause = false;
                this.percent = 0.0;
            } else {
                this.percent = -1.0; //不显示
            }
            
            assert(this._uniformhandle_percent != 0);
        }
    }

    startPlay() {
        this._pause = false;
    }

    update(dt : number) {
        super.update?.(dt);

        if(this.auto_add && !this._pause) {
            if(this.loop) {
                if(this._loop_waittime > 0) {
                    this._loop_waittime -= dt;
                } else if(this._loop_waittime <= 0 && this.loopInterval > 0 && this.percent >= 1.0) {
                    this._loop_waittime = this.loopInterval;
                    this.percent = -1.0;
                } else {
                    if(this._percent >= 1.0) {
                        this._percent -= 1.0;
                    }
                    if(this._percent === -1.0) {
                        this._percent = 0.0;
                    }
                    this.percent += this.addSpeed * dt;
                }
            } else {
                if(this._percent === -1.0) {
                    this._percent = 0.0;
                }
                this.percent += this.addSpeed * dt;

                if(this.percent >= 1.0) {
                    this._pause = true;
                    this.percent = -1.0;
                    this.emit(sprite_uvmove_addtexture.EventType.Finish,this);
                }
            }
        }
    }
}

export namespace sprite_uvmove_addtexture {
    export enum EventType {
        Finish = "Finish"
    }
}