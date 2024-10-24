
import { _decorator, Component, Animation, macro } from 'cc';
import {EDITOR} from "cc/env"
const { ccclass, property,executeInEditMode,playOnFocus } = _decorator;
 
@ccclass('playAnimInEditor')
@executeInEditMode(true)
@playOnFocus(true)
export class playAnimInEditor extends Component {
    
    start () {
        if(EDITOR) {
            this.getComponent(Animation)?.play();
        }
    }
}
