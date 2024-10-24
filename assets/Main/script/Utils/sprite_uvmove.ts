
import { _decorator, Component, Node,Sprite,renderer,assert, CCFloat, ccenum } from 'cc';
const { ccclass, property,requireComponent,executionOrder } = _decorator;

export enum UVType {
    none = 0,
    x = 1,
    y = 2,
    xy = 3,
}
ccenum(UVType);
 
@ccclass('sprite_uvmove')
@requireComponent(Sprite)
@executionOrder(110 + 1000) //需要比sprite晚（sprite 是110），不然获取sprite的材质实例会有问题
export class sprite_uvmove extends Component {
    
    @property({
        type : UVType,
        displayName : "类型"
    })
    protected uvType : UVType = UVType.none;


    @property({
        type : CCFloat,
        displayName : "UV偏移量"
    })
    public get offest() : number {
        return this._offest;
    }
    public set offest(offest_ : number){
        this._offest = offest_;
        this._offest %= 1;

        this._pass?.setUniform(this._uniformhandle_offest,this._offest);
    }

    @property({
        displayName : "速度"
    })
    protected speed : number = 0.5;

    private _offest : number = 0.0;

    private _matInstance : renderer.MaterialInstance;
    private _pass : renderer.Pass;
    private _uniformhandle_offest : number;

    onEnable() {
        const curMatInstance = this.getComponent(Sprite).getMaterialInstance(0);
        if(!this._matInstance ||(this._matInstance && curMatInstance != this._matInstance)) {
            this._matInstance = curMatInstance;

            this._pass = this._matInstance.passes[0];

            this._matInstance.recompileShaders({UVMOVETYPE:this.uvType});

            
            this._uniformhandle_offest = this._pass.getHandle("offest");

            assert(this._uniformhandle_offest != 0);
        }
    }

    update(dt : number) {
        this._offest += this.speed * dt;
        this.offest = this._offest % 1;
    }
}

