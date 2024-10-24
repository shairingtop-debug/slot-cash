
import { _decorator, Component, Node,ParticleSystem,input,Input,KeyCode,EventKeyboard } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('playCoinParticleSystem')
export class playCoinParticleSystem extends Component {
    @property({
        type : ParticleSystem,
        displayName : "钱袋金币粒子特效"
    })
    private particlesystem_coin : ParticleSystem;

    public playParticleSystem(){
        this.particlesystem_coin.play();
    }

    public stopParticleSsystem(){
        this.particlesystem_coin.stop();
        this.particlesystem_coin.clear();
    }
}
