import { Asset, Label, loader, sys } from "cc";
import LogManager from "./LogManager";

export default class GameManager{
    private m_gameName: string = "";
    private m_lblVersion: Label = null;

    private m_manifestUrl: Asset = null;
    private m_storagePath: string = "";
    private m_assetsManager: jsb.AssetsManager = null;
    private m_updating: boolean = false;
    private m_isFristDownload: boolean = false;

    private m_alreadyNewVersionCb: ()=>void = null;
    private m_hasNewVersionCb: (totalByte: number, isFristDownload: boolean) => void = null;
    private m_checkErrorCb: () => void = null;
    private m_updateErrorCb: () => void = null;
    private m_updateCompleteCb: () => void = null;
    private m_updateProgressCb: (percent: number, currByte: number, totalByte: number) => void = null;

    set alreadyNewVersionCb(cb: ()=>void){
        this.m_alreadyNewVersionCb = cb;
    }

    private runAlreadyNewVersionCb(){
        if(!this.m_alreadyNewVersionCb){
            LogManager.getInstance().log(this, `${this.m_gameName} 未找到alreadyNewVersion方法！`);
            return;
        }
        this.m_alreadyNewVersionCb();
    }

    set hasNewVersionCb(cb: (totalByte: number) => void) {
        this.m_hasNewVersionCb = cb;
    }

    private runHasNewVersionCb(totalByte: number) {
        if (!this.m_hasNewVersionCb) {
            LogManager.getInstance().log(this, `${this.m_gameName} 未找到hasNewVersion方法！`);
            return;
        }
        this.m_hasNewVersionCb(totalByte, this.m_isFristDownload);
    }

    set checkErrorCb(cb: () => void) {
        this.m_checkErrorCb = cb;
    }

    private runCheckErrorCb() {
        if (!this.m_checkErrorCb) {
            LogManager.getInstance().log(this, `${this.m_gameName} 未找到checkError方法！`);
            return;
        }
        this.m_checkErrorCb();
    }

    set updateErrorCb(cb: () => void) {
        this.m_updateErrorCb = cb;
    }

    private runUpdateErrorCb() {
        if (!this.m_updateErrorCb) {
            LogManager.getInstance().log(this, `${this.m_gameName} 未找到updateError方法！`);
            return;
        }
        this.m_updateErrorCb();
    }

    set updateCompleteCb(cb: () => void) {
        this.m_updateCompleteCb = ()=>{
            const searchPaths = jsb.fileUtils.getSearchPaths();
            const newPaths = this.m_assetsManager.getLocalManifest().getSearchPaths();
            Array.prototype.unshift.apply(searchPaths, newPaths);
            sys.localStorage.setItem('HotUpdateSearchPaths', JSON.stringify(searchPaths));
            jsb.fileUtils.setSearchPaths(searchPaths);
            cb();
        };
    }

    private runUpdateCompleteCb() {
        if (!this.m_updateCompleteCb) {
            LogManager.getInstance().log(this, `${this.m_gameName} 未找到updateComplete方法！`);
            return;
        }
        this.m_updateCompleteCb();
    }

    set updateProgressCb(cb: (percent: number, currByte: number, totalByte: number) => void) {
        this.m_updateProgressCb = cb;
    }

    private runUpdateProgressCb(percent: number, currByte: number, totalByte: number) {
        if (!this.m_updateProgressCb) {
            LogManager.getInstance().log(this, `${this.m_gameName} 未找到updateProgress方法！`);
            return;
        }
        this.m_updateProgressCb(percent, currByte, totalByte);
    }

    constructor(gamePath: string, gameName: string, versionLabel: Label | null, manifest?: Asset){
        this.m_gameName = gameName;
        this.m_lblVersion = versionLabel;
        this.m_manifestUrl = manifest;

        LogManager.getInstance().log(this, gameName + "-" + gamePath);
        this.m_storagePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'remote-asset/' + this.m_gameName);
        LogManager.getInstance().log(this, this.m_storagePath);

        this.m_assetsManager = new jsb.AssetsManager('', this.m_storagePath, this.compareVersion.bind(this));

        if(this.m_manifestUrl){
            if (this.m_assetsManager.getState() === jsb.AssetsManager.State.UNINITED) {
                var url = this.m_manifestUrl.nativeUrl;
                if (loader.md5Pipe) {
                    url = loader.md5Pipe.transformURL(url);
                }
                this.m_assetsManager.loadLocalManifest(url);
                LogManager.getInstance().log(this, url);
            }
        } else {
            const localManifestPath = this.m_storagePath + `/project.manifest`;
            let jsbGameManifest: jsb.Manifest = null;
            //先检测本地是否已经存在子游戏版本控制文件
            if (jsb.fileUtils.isFileExist(localManifestPath)) {
                LogManager.getInstance().log(this, this.m_gameName + ":本地存在清单文件！");
                let content = jsb.fileUtils.getStringFromFile(localManifestPath);
                jsbGameManifest = new jsb.Manifest(content, this.m_storagePath);
            } else {
                LogManager.getInstance().log(this, this.m_gameName + ":本地不存在清单文件，初始化一个清单文件！");
                this.m_isFristDownload = true;
                let gameManifest = {
                    version: gameName == "Main" ? "1.0.0" : "0.0.1",
                    packageUrl: gamePath,
                    remoteManifestUrl: `${gamePath}${gameName}/${gameName == "Main" ? "project" : gameName}.manifest`,
                    remoteVersionUrl: `${gamePath}${gameName}/${gameName == "Main" ? "version" : gameName + "-ver"}.manifest`,
                    assets: {},
                    searchPaths: []
                };
                let gameManifestContent = JSON.stringify(gameManifest);
                jsbGameManifest = new jsb.Manifest(gameManifestContent, this.m_storagePath);
                LogManager.getInstance().log(this, gameManifestContent);
            }
            this.m_assetsManager.loadLocalManifest(jsbGameManifest, "");
        }

        this.m_assetsManager.setVerifyCallback(function (path, asset) {
            return true;
        }.bind(this));
    }

    private compareVersion(localVersion: string, serverVersion: string) {
        LogManager.getInstance().log(this, `${this.m_gameName}: LocalVersion is " + ${localVersion} + ', ServerVersion is ' + ${serverVersion}`);
        if (this.m_lblVersion) {
            this.m_lblVersion.string = "version:" + localVersion;
        }
        // if (this.m_gameName == "Main") {
        //     SlotCommon.HallConfig.GAME_RES_VERSION = localVersion;
        // }
        const vA = localVersion.split('.');
        const vB = serverVersion.split('.');
        for (let i = 0; i < vA.length; ++i) {
            const a = parseInt(vA[i]);
            var b = parseInt(vB[i]);
            if (a === b) {
                continue;
            } else {
                return a - b;
            }
        }

        if (vB.length > vA.length) {
            return -1;
        } else {
            return 0;
        }
    }

    checkUpdate(url){
        if (this.m_updating) {
            return;
        }
        this.m_updating = true;
        if(url == null){
            this.runAlreadyNewVersionCb();
            return;
        }
        this.m_assetsManager.setEventCallback(this.checkUpdateCb.bind(this));
        this.m_assetsManager.checkUpdate();
    }

    private checkUpdateCb(event: jsb.EventAssetsManager){
        let isEnd: boolean = false;
        let isNeedUpdate: boolean = false;
        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                LogManager.getInstance().log(this, "CheckUpdateGameResult: " + this.m_gameName + "-ERROR_NO_LOCAL_MANIFEST");
                isEnd = true;
                isNeedUpdate = true;
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
                LogManager.getInstance().log(this, "CheckUpdateGameResult: " + this.m_gameName + "-ERROR_DOWNLOAD_MANIFEST");
                this.runCheckErrorCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                LogManager.getInstance().log(this, "CheckUpdateGameResult: " + this.m_gameName + "-ERROR_PARSE_MANIFEST");
                this.runCheckErrorCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.UPDATE_PROGRESSION:
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                LogManager.getInstance().log(this, "CheckUpdateGameResult: " + this.m_gameName + "-ALREADY_UP_TO_DATE");
                this.runAlreadyNewVersionCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.NEW_VERSION_FOUND:
                LogManager.getInstance().log(this, "CheckUpdateGameResult: " + this.m_gameName + "-NEW_VERSION_FOUND");
                isEnd = true;
                isNeedUpdate = true;
                break;
            default:
                LogManager.getInstance().log(this, "CheckUpdateGameResult: " + this.m_gameName + "-" + event.getEventCode());
                break;
        }

        if(isEnd){
            this.m_assetsManager.setEventCallback(null);
            this.m_updating = false;
            if(isNeedUpdate){
                this.runHasNewVersionCb(event.getTotalBytes());
            }
        }
    }

    startUpdate(){
        if(this.m_updating){
            return;
        }
        this.m_updating = true;
        this.m_assetsManager.setEventCallback(this.updateCb.bind(this));
        this.m_assetsManager.update();
    }

    private updateCb(event: jsb.EventAssetsManager) {
        let isEnd: boolean = false;
        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-ERROR_NO_LOCAL_MANIFEST");
                this.runUpdateErrorCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.UPDATE_PROGRESSION:
                this.runUpdateProgressCb(event.getPercent(), event.getDownloadedBytes(), event.getTotalBytes());
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-ERROR_DOWNLOAD_MANIFEST");
                this.runUpdateErrorCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-ERROR_PARSE_MANIFEST");
                this.runUpdateErrorCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-ALREADY_UP_TO_DATE");
                this.runAlreadyNewVersionCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FINISHED:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-UPDATE_FINISHED");
                this.runUpdateCompleteCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FAILED:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-UPDATE_FAILED");
                this.runUpdateErrorCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.ERROR_UPDATING:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-ERROR_UPDATING");
                this.runUpdateErrorCb();
                isEnd = true;
                break;
            case jsb.EventAssetsManager.ERROR_DECOMPRESS:
                LogManager.getInstance().log(this, "UpdateGameResult: " + this.m_gameName + "-ERROR_DECOMPRESS");
                this.runUpdateErrorCb();
                isEnd = true;
                break;
            default:
                break;
        }

        if (isEnd) {
            this.m_assetsManager.setEventCallback(null);
            this.m_updating = false;
        }
    }
}
