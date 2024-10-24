import { SlotCommon } from "../SlotCommon";
import { GAME_DEFINE } from "../../Utils/GameDefine";
import { LocalConfigManager } from "../LocalConfigManager";
import { HallSocketManager } from "./HallSocketManager";
import { SlotSocketManager } from "./SlotSocketManager";
import ConsoleLog from "../../Utils/ConsoleLog";

export enum WS_STATUS{
	HALL_CONNECTED = 0,
	HALL_LOST,

}

export default class WSManager {
	private static m_instance: WSManager = null;

	private m_wsHall: HallSocketManager = null;

	private m_wsSlot: SlotSocketManager = null;

	private m_currMachineUrl: string = "";

	private constructor(){
		this.m_wsHall = new HallSocketManager();
		this.m_wsSlot = new SlotSocketManager();
	}

	static getInstance(): WSManager{
		if(!this.m_instance){
			this.m_instance = new WSManager();
		}
		return this.m_instance;
	}

	initCert(cert: any) {
		if (this.m_wsHall) {
			this.m_wsHall.setCert(cert);
		}
		if (this.m_wsSlot) {
			this.m_wsSlot.setCert(cert);
		}
	}

	initHall(){
		const playerId = LocalConfigManager.getInstance().getPlayerId();
		// Modify By Zack@20230510
		this.m_wsHall.connect(`${GAME_DEFINE.WS_SERVER.HALL_URL}?userId=${playerId}`);
		// this.m_wsHall.connect(`${GAME_DEFINE.WS_SERVER.HALL_URL}:${GAME_DEFINE.WS_SERVER.HALL_PORT}?userId=${playerId}`);
	}

	/**
	 * isH2S 是否从大厅进入机台
	 */
	initSlot(url: string, slotId: number, isH2S: boolean = true){
		// Modify By Zack@20230510
		// let slotUrl = url;
		// slotUrl = "agent.teenpattimart.vip/slot1";
		this.m_currMachineUrl = `ws://${url}/?userId=${LocalConfigManager.getInstance().getPlayerId()}&machineId=${slotId}&isH2S=${isH2S}`;
		this.m_wsSlot.setMachineId(slotId);
		this.m_wsSlot.connect(this.m_currMachineUrl);
	}

	reconnectSlot(){
		this.m_wsSlot.connect(this.m_currMachineUrl);
	}

	closeSlotSocket(){
		ConsoleLog.getInstance().info(this, `closeSlotSocket ${this.m_wsSlot.getIsConnected()}`);
		this.m_wsSlot.closeSocket();
	}

	closeHallSocket() {
		ConsoleLog.getInstance().info(this, `closeHallSocket ${this.m_wsHall.getIsConnected()}`);
		this.m_wsHall.closeSocket();
	}

	sendHallMsg(cmd: SlotCommon.HALL_CMD, msg?: { [name: string]: any }){
		if (cmd != SlotCommon.HALL_CMD.HEARTBEAT) {
			ConsoleLog.getInstance().flow(this, `sendHallMsg ${cmd}`);
		}
		this.m_wsHall.sendMsg(cmd, msg);
	}

	sendSlotMsg(cmd: SlotCommon.SLOT_CMD, msg?: { [name: string]: any }){
		if (cmd != SlotCommon.SLOT_CMD.HEARTBEAT) {
			ConsoleLog.getInstance().flow(this, `sendSlotMsg ${cmd}`);
		}
		this.m_wsSlot.sendMsg(cmd, msg);
	}

	getHallIsConnected(): boolean{
		return this.m_wsHall.getIsConnected();
	}

	getSlotIsConnected(): boolean{
		return this.m_wsSlot.getIsConnected();
	}
}
