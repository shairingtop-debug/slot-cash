
import { _decorator, Component, Node, widgetManager, Widget, renderer, View,UITransform, ccenum } from 'cc';
const { ccclass, property,requireComponent } = _decorator;
 
/*
调整ui容器的scale以匹配屏幕的大小
*/

export enum AdjustType {
    FILL = 1,
    ONLY_WIDTH = 2,
    ONLY_HEIGHT = 3,
    MIN = 4,
}
ccenum(AdjustType);

@ccclass('AdjustContentSizeInScreen')
@requireComponent(Widget)
@requireComponent(UITransform)
export class AdjustContentSizeInScreen extends Component {  

    @property({
        type : AdjustType,
        displayName : "适配类型"
    })
    private adjustType : AdjustType = AdjustType.FILL;

    onLoad () {
        this._do();

        View.instance.on("design-resolution-changed",this._onViewDesignResolutionChanged,this);
    }

    protected _do() {
        let winSize = View.instance.getVisibleSize();
        let nodeSize = this.node.getComponent(UITransform).contentSize;
        
        if(this.adjustType === AdjustType.FILL) {
            if(nodeSize.width * this.node.scale.x > winSize.width || nodeSize.height * this.node.scale.y > winSize.height) { //只有在size大于visibleSize 时才会适配大小
                let scaleWidth = winSize.x / (nodeSize.width * this.node.scale.x);
                let scaleHeight = winSize.y / (nodeSize.height * this.node.scale.y);
         
                let fixScale = Math.min(scaleWidth,scaleHeight);
                this.node.setScale(fixScale * this.node.getScale().x, fixScale * this.node.getScale().y);
        
                let widget = this.getComponent(Widget);
                widgetManager.refreshWidgetOnResized(widget.node);
            }
        } else if(this.adjustType === AdjustType.ONLY_HEIGHT) {
            let fixScale = winSize.y / (nodeSize.height * this.node.scale.y);
     
            this.node.setScale(fixScale * this.node.getScale().x, fixScale * this.node.getScale().y);
    
            let widget = this.getComponent(Widget);
            widgetManager.refreshWidgetOnResized(widget.node);
        } else if(this.adjustType === AdjustType.ONLY_WIDTH) {
            let fixScale = winSize.x / (nodeSize.width * this.node.scale.x);
     
            this.node.setScale(fixScale * this.node.getScale().x, fixScale * this.node.getScale().y);
    
            let widget = this.getComponent(Widget);
            widgetManager.refreshWidgetOnResized(widget.node);
        } else if(this.adjustType === AdjustType.MIN) {
            let scaleWidth = winSize.x / (nodeSize.width * this.node.scale.x);
            let scaleHeight = winSize.y / (nodeSize.height * this.node.scale.y);
         
            let fixScale = Math.max(scaleWidth,scaleHeight);
            this.node.setScale(fixScale * this.node.getScale().x, fixScale * this.node.getScale().y);
        
            let widget = this.getComponent(Widget);
            widgetManager.refreshWidgetOnResized(widget.node);
        }
    }

    private _onViewDesignResolutionChanged() {
        this._do();
    }

    onDestroy() {
        View.instance.off("design-resolution-changed",this._onViewDesignResolutionChanged,this);
    }
}
