
import { _decorator, Component, Node, Tween, tween, v3, BlockInputEvents } from 'cc';
import { NotificationCenter } from '../Controller/NotificationCenter';
import { CustomCommonButton } from './CustomCommonButton';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = VipBenefitsBtn
 * DateTime = Fri Feb 11 2022 09:37:23 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = VipBenefitsBtn.ts
 * FileBasenameNoExtension = VipBenefitsBtn
 * URL = db://assets/Main/script/Model/VipBenefitsBtn.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('VipBenefitsBtn')
export class VipBenefitsBtn extends Component {
    @property(Node)
	private m_infoView: Node = null;

	onLoad(){
		NotificationCenter.getInstance().onEvent("click_benefits_info_btn", ()=>{
			if (this.m_infoView.active){
				Tween.stopAllByTarget(this.m_infoView);
				this.m_infoView.scale = v3(0, 0, 1);
				this.m_infoView.active = false;
			}
		}, this);
	}

	private onClick(){
		if (this.m_infoView.active) {
			Tween.stopAllByTarget(this.m_infoView);
			this.m_infoView.scale = v3(0, 0, 1);
			this.m_infoView.active = false;
			return;
		}
		NotificationCenter.getInstance().emitEvent("click_benefits_info_btn");
		this.m_infoView.active = true;
		tween(this.m_infoView).to(0.1, {scale: v3(1, 1, 1)}).delay(2).call(() => {
			this.m_infoView.active = false;
			this.m_infoView.scale = v3(0, 0, 1);
		}).start();
	}

	onDestroy(){
		NotificationCenter.getInstance().offEvent("click_benefits_info_btn", this);
	}
}
