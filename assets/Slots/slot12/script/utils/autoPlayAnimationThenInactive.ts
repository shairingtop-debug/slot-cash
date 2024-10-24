
import { _decorator, Component, Node, Animation, tween } from 'cc';
const { ccclass, property } = _decorator;
 
@ccclass('autoPlayAnimatinThenInactive')
export class autoPlayAnimatinThenInactive extends Component {
    private _animation : Animation = null;
    onLoad() {
        this._animation = this.getComponent(Animation);
    }
    start() {
        if(this._animation) {
            this._animation.play();
            this._animation.on(Animation.EventType.FINISHED,()=>{
                this._animation.node.active = false;
            });
        }
    }
}