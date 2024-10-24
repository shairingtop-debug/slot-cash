import {_decorator, Component, Node, TextAsset, assetManager, resources} from 'cc';
import ConsoleLog from '../../Utils/ConsoleLog';
import CustomTools from '../../Utils/CustomTools';
import {NotificationCenter} from '../NotificationCenter';
import {SlotCommon} from '../SlotCommon';
import {ALEERT_VIEW_NAME, SUB_VIEW_NAME, UIManager, VIEW_TYPE} from '../UIManager';
import {WSInterface} from './WSInterface';
import {HttpManager} from "./HttpManager";
import ResourcesManager from "../ResourcesManager";

const {ccclass, property} = _decorator;

/**
 * Predefined variables
 * Name = SlotSocketManager
 * DateTime = Mon Jan 24 2022 16:28:16 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = SlotSocketManager.ts
 * FileBasenameNoExtension = SlotSocketManager
 * URL = db://assets/Main/script/Controller/network/SlotSocketManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.4/manual/zh/
 *
 */

@ccclass('SlotSocketManager')
export class SlotSocketManager extends WSInterface {
    private m_machineId: number = -1;

    constructor() {
        super();
    }

// 读取自签名证书
// 	const cert = fs.readFileSync('path/to/cert');

    connect(url: string, errorCb?: () => void) {
        ConsoleLog.getInstance().info(this, url);
        // const asset = resources.get('cert') as TextAsset;
        // if (asset) {
        //     const certData = asset.text;
        const socket = new WebSocket(url);
        socket.onopen = (event: Event) => {
            ConsoleLog.getInstance().info(this, "WebSocket onopen:" + url);
            this.connectSuccess();
            this.m_socket = socket;
            UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
            this.checkHeartbeat();
            if (SlotCommon.SlotConfig.SLOT_IS_RUNNING) {
                // this.sendMsg(SlotCommon.SLOT_CMD.CS_MACHINE_SPIN);
            }
        }

        socket.onerror = (event: Event) => {
            let slotBundle = ResourcesManager.getInstance().getSlotBundle();
            if (slotBundle) {
                HttpManager.uploadEvent(slotBundle.name + "_socket_error");
            }
            ConsoleLog.getInstance().error(this, "============start=============");
            ConsoleLog.getInstance().error(this, "WebSocket onerror:" + url);
            ConsoleLog.getInstance().error(this, "=============end============");
            if (this.m_socket) {
                this.m_socket.close();
            }
            this.m_socket = null;
            errorCb && errorCb();
        };

        socket.onclose = (event: CloseEvent) => {
            ConsoleLog.getInstance().info(this, "WebSocket onclose:" + url);
            if (!this.m_isUserClose) {
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.STOP_SLOT);
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_ERROR);
                if (SlotCommon.SlotConfig.IS_AUTO_SPIN) {
                    NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.CLOSE_AUTO_SPIN);
                }
                if (!SlotCommon.SlotConfig.SPIN_BTN_ENABLE) {
                    SlotCommon.SlotConfig.SPIN_BTN_ENABLE = true;
                }
                if (SlotCommon.SlotConfig.SLOT_IS_RUNNING) {
                    SlotCommon.SlotConfig.SLOT_IS_RUNNING = false;
                }
                let slotBundle = ResourcesManager.getInstance().getSlotBundle();
                if (slotBundle) {
                    HttpManager.uploadEvent(slotBundle.name + "_socket_close");
                }
                // UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
                this.reconnect(url, errorCb);
            }
            this.stopCheckHeartbeat();
        }

        socket.onmessage = (event: MessageEvent) => {
            this.onRecvData(event.data);
        }
        //
        // } else {
        //     console.error('Certificate not found, make sure it was preloaded.');
        // }
    }

    setMachineId(machineId: number) {
        this.m_machineId = machineId;
    }

    protected reconnectFailed() {
        ConsoleLog.getInstance().error(this, "Slot reconnect failed!");
        UIManager.getInstance().closeView(VIEW_TYPE.TOP_VIEW, SUB_VIEW_NAME.RECONNECT_VIEW);
        // Modify By Zack@20230531
        // UIManager.getInstance().addView(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW);
        NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.SHOW_NETWORK_VIEW);
    }

    closeSocket() {
        this.m_isUserClose = true;
        if (this.m_socket) {
            this.m_socket.close();
        }
        this.m_socket = null;
    }

    sendMsg(cmd: number, msg?: { [name: string]: any }) {
        if (!msg) {
            msg = {machineId: this.m_machineId};
        } else {
            msg.machineId = this.m_machineId;
        }
        super.sendMsg(cmd, msg);
    }

    protected onRecvMsg(msg: SlotCommon.MsgType) {
        // if (msg.cmd != SlotCommon.SLOT_CMD.HEARTBEAT) {
        // 	ConsoleLog.getInstance().flow(this, `onRecvMsg ${msg.cmd}`);
        // }
        switch (msg.cmd) {
            //心跳
            case SlotCommon.SLOT_CMD.HEARTBEAT:
                this.checkHeartbeat();
                break;

            //机台部分
            case SlotCommon.SLOT_CMD.SC_MACHINE_CONFIG:
                SlotCommon.SlotConfig.WHEEL_CONFIGS = msg.data['wheelList'];
                SlotCommon.SlotConfig.WHEEL_NORMAL_CONFIGS = msg.data['wheelList'];
                SlotCommon.SlotConfig.WHEEL_SPECIAL_CONFIGS = msg.data['wheelListSpecial'];
                NotificationCenter.getInstance().emitEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_SLOT_SERVER_SUCCESS);
                break;
            case SlotCommon.SLOT_CMD.SC_MACHINE_SPIN:
                const multiple = msg.data['awardTimes'];
                const indexList = msg.data['indexList'];
                const winCount = CustomTools.toDecimal(msg.data['awards'] / 100, 2);
                const isSpecial = msg.data['enterSpecial'];
                const isOpenLottery: boolean = msg.data['openWheelFlag'];
                let specialInfoStr: string = msg.data['specialInfo'];
                if (specialInfoStr.length < 2) {
                    specialInfoStr = null;
                }
                let specialInfo: string[] = specialInfoStr ? specialInfoStr.split(":") : null;
                let specialInfoArr: number[] = null;
                if (specialInfo) {
                    specialInfo.shift();
                    specialInfoArr = specialInfo.map((value) => {
                        return parseInt(value);
                    });
                }
                let symbolTimesList = msg.data['symbolTimesList'];
                let batUpdateList = msg.data['draculaRisesBatSymbols'];
                SlotCommon.SlotConfig.IS_SPECIAL = isSpecial && isSpecial > 0;

                const winLinesData = msg.data['draculaRisesSymbolCodeList'];

                const spinResult: SlotCommon.SPIN_RESULT_DATA = {
                    total_coin: 10000,
                    level: 1,
                    exp: 0,
                    bank_is_full: false,
                    win_coin: winCount,
                    multiple: multiple,
                    wheels: indexList,
                    enter_special: SlotCommon.SlotConfig.IS_SPECIAL,
                    special_info: specialInfoArr,
                    symbolTimesList: symbolTimesList,
                    isOpenLottery: isOpenLottery,
                    batUpdateList: batUpdateList,
                    winLines: winLinesData,
                    lotteryPrice: msg.data['needCoins']
                }
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPIN_RESULT, spinResult);
                if (msg.data['draculaRisesSymbols'] && msg.data['draculaRisesSymbols'].length != 0) {
                    SlotCommon.SlotConfig.SPECIAL_LIST = msg.data['draculaRisesSymbols'];
                }
                break;
            case SlotCommon.SLOT_CMD.SC_BET_INFO:
                SlotCommon.SlotConfig.BET_DATA = {
                    step: msg.data['step'],
                    bet: CustomTools.toDecimal(msg.data['bet'] / 100, 2),
                    maxStep: msg.data['maxStep'],
                    maxBet: msg.data['maxBet']
                };
                if (msg.data['symbolList'] && msg.data['symbolList'].length != 0) {
                    SlotCommon.SlotConfig.SPECIAL_LIST = msg.data['symbolList'];
                    NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_LIST);
                } else if (msg.data['draculaRisesSymbols'] && msg.data['draculaRisesSymbols'].length != 0) {
                    SlotCommon.SlotConfig.SPECIAL_LIST = msg.data['draculaRisesSymbols'];
                    NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_LIST);
                }
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_BET_NUM, SlotCommon.SlotConfig.BET_DATA);
                break;
            case SlotCommon.SLOT_CMD.SC_JACKPOT:
                const jackpotData = msg.data['jackpot'];
                const jackpot: SlotCommon.JACKPOT_INFO[] = [];
                if (jackpotData) {
                    for (let i = 0, count = jackpotData.length; i < count; i++) {
                        const data = jackpotData[i];
                        const info: SlotCommon.JACKPOT_INFO = {
                            min: CustomTools.toDecimal(data['min'] / 100, 2),
                            max: CustomTools.toDecimal(data['max'] / 100, 2),
                            start: CustomTools.toDecimal(data['start'] / 100, 2),
                            id: data['id'],
                            time: data['time']
                        }
                        jackpot.push(info);
                    }
                    SlotCommon.SlotConfig.JACKPOT_DATA = jackpot;
                }
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.UPDATE_JACKPOT);
                break;
            case SlotCommon.SLOT_CMD.SC_TAKE_OFFER:
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TAKE_RESULT, msg.data);
                break;
            case SlotCommon.SLOT_CMD.SC_TRY_AGAIN:
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SPECIAL_TRY_AGAIN_RESULT, msg.data);
                break;
            case SlotCommon.SLOT_CMD.SC_SLOT16_COIN_RESULT:
                NotificationCenter.getInstance().emitEvent(SlotCommon.SLOT_NOTIFICATION_NAME.SLOT16_SPECIAL_COIN_RESULT, msg.data);
                break;
        }
    }
}
