
import { _decorator, Component, Node, Size, ResolutionPolicy, Vec3, view, Canvas, UITransform } from 'cc';
import ConsoleLog from '../Utils/ConsoleLog';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = FixedScreen
 * DateTime = Tue Nov 30 2021 16:50:52 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = FixedScreen.ts
 * FileBasenameNoExtension = FixedScreen
 * URL = db://assets/Main/script/Controller/FixedScreen.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */

// const DESIGN_SIZE: Size = new Size(1334, 750);
 
@ccclass('FixedScreen')
export class FixedScreen extends Component {
	@property(Node)
	private m_centerView: Node = null;

	onLoad() {
		const canvas = this.node.getComponent(Canvas);
		if (canvas) {
			this.fixedCanvas(canvas);
		}
	}

	private fixedCanvas(canvas: Canvas){
		//保存原始设计分辨率，供屏幕大小变化时使用
		const designSize: Size = view.getDesignResolutionSize();
		var frameWidth = screen.width;
		var frameHeight = screen.height;
		var finalWidth = frameWidth;
		var finalHeight = frameHeight;

		if ((frameWidth / frameHeight) > (designSize.width / designSize.height)) {
			//!#zh: 是否优先将设计分辨率高度撑满视图高度。 */
			//cvs.fitHeight = true;

			//如果更长，则用定高
			finalHeight = designSize.height;
			finalWidth = finalHeight * frameWidth / frameHeight;
		}
		else {
			/*!#zh: 是否优先将设计分辨率宽度撑满视图宽度。 */
			//cvs.fitWidth = true;
			//如果更短，则用定宽
			finalWidth = designSize.width;
			finalHeight = frameHeight / frameWidth * finalWidth;
		}
		this.fixedCenterView(finalHeight / designSize.height);
		view.setDesignResolutionSize(finalWidth, finalHeight, ResolutionPolicy.FIXED_WIDTH);
		canvas.getComponent(UITransform).width = finalWidth;
		canvas.getComponent(UITransform).height = finalHeight;
		canvas.node.emit('resize');
	};

	private fixedCenterView(scale: number) {
		if (!this.m_centerView) {
			return;
		}
		this.m_centerView.scale = new Vec3(scale, scale, scale);
	}
}
