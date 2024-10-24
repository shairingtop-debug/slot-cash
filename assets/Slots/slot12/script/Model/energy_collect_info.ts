
import { _decorator, Component, CCInteger, Animation } from 'cc';
const { ccclass, property } = _decorator;
 
/*
* 机台滚轮能量节点组件
*/
@ccclass('EnergyCollectInfo')
export class EnergyCollectInfo extends Component {
    
    @property({
        type : CCInteger,
        displayName: "默认能量值"
    })
    private defaultEnergy : number = 0;

    @property({
        type : Animation,
        displayName : "动画"
    })
    private anim : Animation;


    private _energy : number = 0;

    onLoad() {
        this._energy = this.defaultEnergy;
    }

    public set energy(value : number) {
        this._energy = value;
    }
    
    public get energy() : number {
        return this._energy;
    }

    public playAnim() {
        if(this.anim) {
            this.anim.play();
        }
    }

}


