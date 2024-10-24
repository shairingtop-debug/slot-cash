
import { _decorator, Component, Node, ProgressBar, CCFloat, error, CCBoolean } from 'cc';
const { ccclass, property, requireComponent, executeInEditMode, disallowMultiple, playOnFocus } = _decorator;


/*
* 圆形进度条的边缘图片放置
* 只是调整z旋转,不会自动调整锚点等
*/
 
@ccclass('CircleProgressBarEdgeRotate')
@requireComponent(ProgressBar)
@executeInEditMode(true)
@disallowMultiple(true)
@playOnFocus(true)
export class CircleProgressBarEdgeRotate extends Component {

    @property({
        type : Node,
        displayName : "图片节点"
    })
    protected imgNode : Node;

    @property({
        displayName : "旋转偏移量"
    })
    protected zrotateOffset : number = 0;

    @property({
        displayName : "旋转总量"
    })
    protected zrotateTotal : number = 0;

    @property({
        displayName : "在0或者1时隐藏"
    })
    protected hideWhen0Or1 : boolean = true;


    private _progressbar : ProgressBar;


    onLoad() {
        this._progressbar = this.getComponent(ProgressBar);
        if(this._progressbar.mode !== ProgressBar.Mode.FILLED) {
            error("CircleProgressBarEdgeRotate: ProgressBar mode is not FILLED ");
        }
    }

    update() {
        if(this.hideWhen0Or1 && (this._progressbar.progress <= 0 || this._progressbar.progress >= 1)) {
            this.imgNode.active = false;
        } else {
            this.imgNode.active = true;
            let rotation = this.imgNode.eulerAngles.clone();
            rotation.z = this.zrotateOffset + this.zrotateTotal * this._progressbar.progress;
            this.imgNode.eulerAngles = rotation;
        }
    }
}
