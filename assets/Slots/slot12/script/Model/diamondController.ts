
import { _decorator, Component, Node, ProgressBar, tween, Tween } from 'cc';
const { ccclass, property, disallowMultiple } = _decorator;

const actiontag = 1100125;

/**
 * 钻石的能量控制，主要是给界面用的,energyController会控制在界面上面的能量进度
 * 这里只有给界面控制用的api
 */
 

@ccclass('diamondController')
@disallowMultiple(true)
export class diamondController extends Component {
    //在界面上时部分node是不需要的，因为的clone的，所以可用直接删除
    @property({
        type: [Node],
        displayName:"UI模式不需要的的node"
    })
    protected unneed_nodes : Node[] = [];
    
    @property({
        type : ProgressBar,
        displayName:"能量进度"
    })
    protected processbar_energy : ProgressBar;

    onLoad() {
        this.clearEnerey();
    }

    public setToUIState(energy : number) {
        for (const node of this.unneed_nodes) {
            node.destroy();
        }

        this.node.walk((node :Node)=> {
            node.layer = this.node.layer;
        })

        this.processbar_energy.progress = energy / 100;
    }

    public getRootNode() : Node {
        return this.node;
    }

    //time 为-1时会自己计算
    public changeEnerey(time : number, cur : number, callback? : ()=>void) {
        const lastEnerryCount  = this.processbar_energy.progress * 100
        
        Tween.stopAllByTag(actiontag, this.processbar_energy);

        if(time === -1) {
            time = Math.max(0.2,Math.abs(cur - lastEnerryCount) / 50)
        }

        tween(this.processbar_energy)
            .to(
                time,
                {progress:cur / 100}
            )
            .call(()=>{
                if(callback) {
                    callback();
                }
            })
            .tag(actiontag)
            .start();
    }

    public clearEnerey() {
        this.processbar_energy.progress = 0;
    }
}

