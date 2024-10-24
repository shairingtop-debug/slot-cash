
import { _decorator, Component, Node, tween, Vec3, CCString, EventHandler } from 'cc';
import { AutoStopTweenOfNode } from '../../../../Main/script/Utils/AutoStopTweenOfNode';
const { ccclass, property,type } = _decorator;

@ccclass('EnergyCollectCallback')
export class EnergyCollectCallback {
    @type(Node)
    public target : Node | null = null;
    @property
    public component : string = '';
    @property
    public handler = '';

}
 
/*
*模式选择滚轮界面，能量返回动效
*/
@ccclass('RandomEnergycollect')
export class RandomEnergycollect extends Component {
    
    @property({
        type : Node,
        displayName : "能量节点"
    })
    protected node_energy : Node

    @property({
        type : Node,
        displayName : "钻石节点"
    })
    protected node_diamond : Node

    @property({
        type : EnergyCollectCallback,
        displayName : "回调"
    })
    protected callbackData : EnergyCollectCallback | null = null;

    onLoad() {
        this.node_energy.active = false;
    }

    onAnimEvent(eventData : string) {
        if(eventData === "collect") {
            this.node_energy.active = true;

            this.node_energy.addComponent(AutoStopTweenOfNode);
            
            tween(this.node_energy)
                .set({scale : new Vec3(2.3,2.3,1)})
                .by(0.2,{position: new Vec3(-35.0,0,0)})
                .parallel(
                    tween(this.node_energy)
                        .to(0.6,{worldPosition:this.node_diamond.worldPosition})
                    ,
                    tween(this.node_energy)
                        .to(0.6,{scale: new Vec3(0.2,0.2,1)})
                )
                .call(()=>{
                    if(this.callbackData) {
                        const comp = this.callbackData.target.getComponent(this.callbackData.component);
                        if(comp && comp.isValid) {
                            const handler = comp[this.callbackData.handler];
                            if(typeof (handler) === "function") {
                                handler.call(comp);
                            }
                        }
                        
                        this.node_energy.active = false;
                        this.node_energy.position = Vec3.ZERO;
                        this.node_energy.scale = Vec3.ONE;
                    }
                })
                .start();
        }
    }
}

