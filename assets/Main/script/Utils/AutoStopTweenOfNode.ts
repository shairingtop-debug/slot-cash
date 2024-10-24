
import { _decorator, Component, Node, Tween } from 'cc';
const { ccclass, property,disallowMultiple } = _decorator;

/**
 * 自动停止node的tween
 */
 
@ccclass('AutoStopTweenOfNode')
@disallowMultiple(true)
export class AutoStopTweenOfNode extends Component {
    onDestroy() {
        Tween.stopAllByTarget(this.node);
    }
}