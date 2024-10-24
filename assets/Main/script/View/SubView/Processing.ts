
import { _decorator, tween, Node, } from 'cc';
import {SubView} from "./SubView";
const { ccclass, property } = _decorator;

@ccclass('Processing')
export class Processing extends SubView {
	@property(Node)
	private loading: Node = null;

	showView(args: any, cb: () => void) {
		tween(this.loading).stop();
		tween(this.loading).by(1.5, {angle: -360}).repeatForever().start();
	}
}
