
import { _decorator, Component, ParticleSystem2D, EditBox } from 'cc';
import { EDITOR } from 'cc/env';
const { ccclass, executeInEditMode,playOnFocus } = _decorator;

 
@ccclass('playParticle2dInEditor')
@executeInEditMode(true)
@playOnFocus(true)
export class playParticle2dInEditor extends Component {
    
    start () {
        if(EDITOR) {
            this.getComponent(ParticleSystem2D)?.resetSystem();
        }
    }
}
