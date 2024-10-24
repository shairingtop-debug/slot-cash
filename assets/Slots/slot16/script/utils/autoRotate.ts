
import { _decorator, Component, Vec3, CCBoolean } from 'cc';
const { ccclass, property,executeInEditMode,playOnFocus } = _decorator;


@ccclass('autoRotate')
@executeInEditMode(true)
@playOnFocus(true)
export class autoRotate extends Component {
    @property({
        displayName : "旋转速度（/s）"
    })
    public rotateSpeed : Vec3 = new Vec3();

    update(dt : number){
        const toAngle = this.node.eulerAngles.clone().add(this.rotateSpeed.clone().multiplyScalar(dt));
        toAngle.x = toAngle.x % 360;
        toAngle.y = toAngle.y % 360;
        toAngle.z = toAngle.z % 360;
        this.node.eulerAngles = toAngle;
    }
}

