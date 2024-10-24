
import { _decorator, Component, Sprite, renderer,Material, assert } from 'cc';
const { ccclass, property,requireComponent,executeInEditMode,executionOrder } = _decorator;

/*
* sprite_color_mutli 材质参数设置的组件， 用于再动画里K帧
*   并没有检测是否是sprite_color_mutli材质，默认认为是
*/
 
@ccclass('SpriteMutliSet')
@requireComponent(Sprite)
@executeInEditMode(true)
@executionOrder(110 + 1000) //需要比sprite晚（sprite 是110），不然获取sprite的材质实例会有问题
export class SpriteMutliSet extends Component {
    
    @property({
        displayName : "颜色倍率"
    })
    public get mutliFactor() {
        return this._mutliFactor;
    }
    public set mutliFactor(factor : number) {
        this._mutliFactor = factor;
        //this._matInstance?.setProperty("mutliFactor",factor);
        this._pass?.setUniform(this._uniformhandle,this._mutliFactor);
    }

    private _mutliFactor = 1.0;

    private _matInstance : renderer.MaterialInstance;
    private _pass : renderer.Pass;
    private _uniformhandle : number;

    onEnable() {
        this._matInstance = this.getComponent(Sprite).getMaterialInstance(0);
        this._pass = this._matInstance.passes[0];
        this._uniformhandle = this._pass.getHandle("mutliFactor");
        
        assert(this._uniformhandle != 0);
    }
}
