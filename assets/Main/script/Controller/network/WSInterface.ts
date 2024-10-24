
import { _decorator, Component, Asset } from 'cc';
import ConsoleLog from '../../Utils/ConsoleLog';
import { SlotCommon } from '../SlotCommon';
const { ccclass, property } = _decorator;

/**
 * Predefined variables
 * Name = WSInterface
 * DateTime = Mon Jan 24 2022 15:27:18 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = WSInterface.ts
 * FileBasenameNoExtension = WSInterface
 * URL = db://assets/Main/script/Controller/network/WSInterface.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */
 
@ccclass('WSInterface')
export abstract class WSInterface extends Component {
	protected m_cert: Asset = null;
	protected m_socket: WebSocket = null;
	// private m_heartbeatTimeout: number = -1;
	protected m_isUserClose: boolean = false;
	private m_reconnectTimes: number = 0;
	protected m_csCmdList: SlotCommon.HALL_CMD[] = [];

    protected abstract connect(url: string, errorCb:()=>void);
	protected abstract onRecvMsg(msg: SlotCommon.MsgType);
	protected abstract closeSocket();
	protected abstract reconnectFailed();

	setCert(cert: Asset) {
		this.m_cert = cert;
	}

	protected connectSuccess(){
		this.m_isUserClose = false;
		this.m_reconnectTimes = 0;
	}

	getIsConnected(): boolean{
		return this.m_socket && this.m_socket.readyState ==this.m_socket.OPEN;
	}

	protected onRecvData(data: string){
		const msg: SlotCommon.MsgType = SlotCommon.MsgBuff.DecodeMsg(data);
		if (msg.cmd != SlotCommon.HALL_CMD.HEARTBEAT) {
			ConsoleLog.getInstance().info(this, "WebSocket recv data:" + msg.cmd + "-" + JSON.stringify(msg.data));
		}

		setTimeout(()=>{
			this.onRecvMsg(msg);
		});
	}

	protected checkHeartbeat() {
		this.unscheduleAllCallbacks();
		this.scheduleOnce(()=>{
			ConsoleLog.getInstance().info(this, "WebSocket checkHeartbeat");
			this.m_socket && this.m_socket.close();
		}, 20);
		// this.m_heartbeatTimeout != -1 && clearTimeout(this.m_heartbeatTimeout);
		// this.m_heartbeatTimeout = setTimeout(() => {
		// 	this.m_socket && this.m_socket.close();
		// }, 6000);
	}

	protected stopCheckHeartbeat(){
		// this.m_heartbeatTimeout != -1 && clearTimeout(this.m_heartbeatTimeout);
		ConsoleLog.getInstance().info(this, "WebSocket stopCheckHeartbeat");
		this.unscheduleAllCallbacks();
	}

	sendMsg(cmd: number, msg?: {[name: string]: any}) {
		if (cmd != SlotCommon.HALL_CMD.HEARTBEAT) {
			ConsoleLog.getInstance().info(this, "WebSocket send data:" + cmd);
		}
		if (!this.m_socket || this.m_socket.readyState != WebSocket.OPEN) {
			if(cmd == SlotCommon.HALL_CMD.CS_AD_COMPLETE){
				this.m_csCmdList.push(cmd);
			}
			return;
		}
		//这里将消息编码加密再发送
		const msgData: string = SlotCommon.MsgBuff.EncodeMsg(cmd, msg);
		this.m_socket.send(msgData);
	}

	reconnect(url: string, errorCb?: () => void) {
		if (this.m_reconnectTimes >= 3) {
			this.m_isUserClose = false;
			this.m_reconnectTimes = 0;
			ConsoleLog.getInstance().info(this, "WebSocket reconnect fail!");
			this.reconnectFailed();
			return;
		}
		setTimeout(() => {
			this.m_reconnectTimes++;
			ConsoleLog.getInstance().info(this, `第 ${this.m_reconnectTimes} 次重连`);
			const urls: string[] = url.split("&");
			let newUrl: string = "";
			for(let temp of urls){
				if (temp.indexOf('isH2S')<0){
					newUrl += (temp + "&");
				}
			}
			newUrl += "isH2S=false";
			this.connect(newUrl, errorCb);
		}, 2000);
	}
}
