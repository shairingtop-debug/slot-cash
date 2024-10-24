
import { _decorator, sys } from 'cc';
import ConsoleLog from '../Utils/ConsoleLog';
import CustomTools from '../Utils/CustomTools';
import { NotificationCenter } from './NotificationCenter';
const { ccclass } = _decorator;

/**
 * Predefined variables
 * Name = LocalConfigManager
 * DateTime = Fri Dec 03 2021 17:59:49 GMT+0800 (中国标准时间)
 * Author = 风流鼻涕淌
 * FileBasename = LocalConfigManager.ts
 * FileBasenameNoExtension = LocalConfigManager
 * URL = db://assets/Main/script/Controller/LocalConfigManager.ts
 * ManualUrl = https://docs.cocos.com/creator/3.3/manual/zh/
 *
 */
const enum LOCAL_CONFIG_KEY{
	SYSTEM = "config_system",
	USER_INFO = "user_info",
	NEWS_INFO = "news_info",
}

export const enum SYSTEM_CONFIG_NAME{
	SOUND_SWITCH = "sound_switch",
	MUSIC_SWITCH = "music_switch"
}

interface CONFIG_TYPE{
	name: string,
	config: boolean|number
}

const SYSTEM_DEFAULT_CONFIG = {
	"sound_switch": true,
	"music_switch": true
}

interface PLAYER_INFO{
	playerId: string,
	facebookId?: string,
	nickName?: string,
	headImg?: string,
	invitorId?: string
}
 
@ccclass('LocalConfigManager')
export class LocalConfigManager {
    private static m_instance: LocalConfigManager = null;

	private m_configList: { [name: string]: any} = {};

	private m_isFirstPlayAdSlot: number = -1;

	private m_isLogout: string = null;

	private m_invitorId: string = null;
	
	private constructor(){
		
	}

	static getInstance(): LocalConfigManager{
		if(!this.m_instance){
			this.m_instance = new LocalConfigManager();
		}
		return this.m_instance;
	}

	getNewsNum(): number{
		let newsInfo = this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO];
		const currDate = CustomTools.getCurrDateStr();
		if (!newsInfo) {
			this.initConfig(LOCAL_CONFIG_KEY.NEWS_INFO, { 
				date: currDate,
				tags: [true, true, true, true],
				num: 4
			});
			newsInfo = this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO];
		}
		if (newsInfo.date != currDate){
			this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO] = {
				date: currDate,
				tags: [true, true, true, true],
				num: 4
			}
			sys.localStorage.setItem(LOCAL_CONFIG_KEY.NEWS_INFO, JSON.stringify(this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO]));
			return 5;
		}
		return newsInfo.num;
	}

	reduceNewsNum(index: number){
		let newsInfo = this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO];
		const currDate = CustomTools.getCurrDateStr();
		if (newsInfo.date != currDate) {
			newsInfo = this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO] = {
				date: currDate,
				tags: [true, true, true, true],
				num: 4
			}
			sys.localStorage.setItem(LOCAL_CONFIG_KEY.NEWS_INFO, JSON.stringify(this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO]));
		} 
		if (newsInfo.tags[index]) {
			newsInfo.num--;
			newsInfo.tags[index] = false;
			NotificationCenter.getInstance().emitEvent("update_news_num");
			sys.localStorage.setItem(LOCAL_CONFIG_KEY.NEWS_INFO, JSON.stringify(this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO]));
		}
	}

	getNewsTags(): boolean[]{
		this.getNewsNum();
		return this.m_configList[LOCAL_CONFIG_KEY.NEWS_INFO].tags;
	}

	getLocalVersion(): any{
		let localVersion = sys.localStorage.getItem("local_version");
		let versionInfo = {
			version: "",
			time: null
		};
		if(localVersion){
			try{
				versionInfo = JSON.parse(localVersion);
			}catch(e){
				versionInfo = {
					version: "",
					time: null
				};
			}
		}
		return versionInfo;
	}

	setLocalVersion(version: string, time: number){
		const versionInfo = {
			version: version,
			time: time
		};
		sys.localStorage.setItem("local_version", JSON.stringify(versionInfo));
	}

	getIsLogout(): boolean{
		if (!this.m_isLogout){
			this.m_isLogout = sys.localStorage.getItem("isLogout");
			!this.m_isLogout && (this.m_isLogout = "no");
		}
		return this.m_isLogout=="yes";
	}

	getPlayerId(): string{
		const userInfo = this.m_configList[LOCAL_CONFIG_KEY.USER_INFO];
		if (!userInfo){
			this.initConfig(LOCAL_CONFIG_KEY.USER_INFO, { playerId: null });
		}
		return this.m_configList[LOCAL_CONFIG_KEY.USER_INFO].playerId;
	}

	set invitorId(id: string){
		this.m_invitorId = id;
	}

	get invitorId(): string{
		return this.m_invitorId; 
	}

	getPlayerInfo(): PLAYER_INFO{
		const userInfo = this.m_configList[LOCAL_CONFIG_KEY.USER_INFO];
		if (!userInfo) {
			this.initConfig(LOCAL_CONFIG_KEY.USER_INFO, { playerId: null });
		}
		return userInfo;
	}

	setPlayerInfo(playerId: string, facebookId: string, nickName: string, headImg: string){
		this.m_isLogout = "no";
		sys.localStorage.setItem("isLogout", "no");
		this.m_configList[LOCAL_CONFIG_KEY.USER_INFO] = {
			playerId: playerId,
			facebookId: facebookId,
			nickName: nickName,
			headImg: headImg
		};
		sys.localStorage.setItem(LOCAL_CONFIG_KEY.USER_INFO, JSON.stringify(this.m_configList[LOCAL_CONFIG_KEY.USER_INFO]));
	}

	/**
	 * 数据懒加载，用到的时候再去读取
	 */
	private initConfig(name: LOCAL_CONFIG_KEY, defaultConfig: any){
		let config: any = sys.localStorage.getItem(name);
		if (!config){
			config = defaultConfig;
		} else {
			try{
				config = JSON.parse(config);
			} catch(e){
				ConsoleLog.getInstance().error(this, "Read local configs error: " + name);
				config = defaultConfig;
			}
		}
		this.m_configList[name] = config;
	}

	getSystemConfig(name: SYSTEM_CONFIG_NAME): boolean|number{
		if (!this.m_configList[LOCAL_CONFIG_KEY.SYSTEM]){
			this.initConfig(LOCAL_CONFIG_KEY.SYSTEM, SYSTEM_DEFAULT_CONFIG);
		}
		const configs: CONFIG_TYPE = this.m_configList[LOCAL_CONFIG_KEY.SYSTEM];
		return configs[name];
	}

	setSystemConfig(name: SYSTEM_CONFIG_NAME, value: boolean|number){
		if (!this.m_configList[LOCAL_CONFIG_KEY.SYSTEM]) {
			this.initConfig(LOCAL_CONFIG_KEY.SYSTEM, SYSTEM_DEFAULT_CONFIG);
		}
		this.m_configList[LOCAL_CONFIG_KEY.SYSTEM][name] = value;
		sys.localStorage.setItem(LOCAL_CONFIG_KEY.SYSTEM, JSON.stringify(this.m_configList[LOCAL_CONFIG_KEY.SYSTEM]));
	}

	clear(){
		// Delete By Zack@20230612
		// sys.localStorage.clear();
		sys.localStorage.removeItem(LOCAL_CONFIG_KEY.USER_INFO);
		sys.localStorage.removeItem(LOCAL_CONFIG_KEY.NEWS_INFO);
		this.m_isLogout = "yes";
		sys.localStorage.setItem("isLogout", "yes");
		this.m_configList = {};
	}

	isGuideFreeCoin(): boolean{
		const isGuideFreeCoin = sys.localStorage.getItem("guide_free_coin");
		return isGuideFreeCoin && isGuideFreeCoin=="yes";
	}

	setIsGuideFreeCoin(){
		sys.localStorage.setItem("guide_free_coin", "yes");
	}

	getStampIsNewById(id: number): boolean{
		return false;
	}

	removeNewStampById(id: number){
		
	}

	addNewStampWithId(id: number){
		
	}

	isFirstPlayAdSlot(): boolean{
		if(this.m_isFirstPlayAdSlot == -1){
			this.m_isFirstPlayAdSlot = Number(sys.localStorage.getItem("isFirstPlayAdSlot"));
			if(!this.m_isFirstPlayAdSlot){
				this.m_isFirstPlayAdSlot = 1;
			}
		}
		return this.m_isFirstPlayAdSlot==1;
	}

	setNotFirstPlayAdSlot(){
		this.m_isFirstPlayAdSlot = 2;
		sys.localStorage.setItem("isFirstPlayAdSlot", "2");
	}

	getLastLoginPhone() {
		let phone = sys.localStorage.getItem("lastLoginPhone");
		return phone ? phone : "";
	}

	setLastLoginPhone(phone: string) {
		sys.localStorage.setItem("lastLoginPhone", phone);
	}

	setItem(key: string, value: any) {
		sys.localStorage.setItem(key, value);
	}

	getItem(key: string) {
		return sys.localStorage.getItem(key);
	}
}
