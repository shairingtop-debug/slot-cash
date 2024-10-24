import {
    _decorator,
    Component,
    Label,
    director,
    assetManager,
    macro,
    AssetManager,
    find,
    TextAsset,
    resources,
    RawAsset
} from 'cc';
import GameManager from "./GameManager";
import LogManager from "./LogManager";

const {ccclass, property} = _decorator;


export interface HTTP_RESPONSE {
    [name: string]: string
}

// const BUNDLE_NAME = "login";
// const SCENE_NAME = "res/login/LoginScene";

// const BUNDLE_NAME = "test";
// const SCENE_NAME = "testScene";

const BUNDLE_NAME = "Hall";
const SCENE_NAME = "LoginScene";

@ccclass('SplashScene')
export class SplashScene extends Component {

    @property(Label)
    private txt: Label = null;
    private ws: any = null;
    private state: boolean = false;
    private mGameManager: GameManager = null;

    loadBundleScene(bundleName: string, sceneName: string, cb: (scene: any) => void) {
        let bundlePath = bundleName;
        bundlePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'remote-asset/' + bundleName);
        LogManager.getInstance().log(this, "loadBundleScene-" + bundleName + "-" + bundlePath);
        assetManager.loadBundle(bundlePath, null, (err: Error, bundle: AssetManager.Bundle) => {
            if (err) {
                LogManager.getInstance().error(this, "loadBundleWithName-" + bundleName + " Error!");
                LogManager.getInstance().error(this, err.message);
                cb && cb(null);
                return;
            }
            LogManager.getInstance().log(this, "loadBundle-" + bundle.name);
            bundle.loadScene(sceneName, (err: Error, scene: any) => {
                if (err) {
                    LogManager.getInstance().error(this, "loadBundleScene error: " + bundleName);
                    LogManager.getInstance().error(this, JSON.stringify(err));
                    if (scene) {
                        LogManager.getInstance().log(this, "loadBundleScene-" + scene.name);
                    } else {
                        LogManager.getInstance().log(this, "loadBundleScene-" + "InvalidScene");
                    }
                    cb && cb(null);
                    return;
                }
                cb && cb(scene);
            });
        });
    }

    startBundleScene(bundleName, sceneName) {
        console.log("startBundleScene", bundleName, "-", sceneName);

        let that = this;
        let hasBundle = assetManager.getBundle(bundleName);
        console.log("startBundleScene", bundleName, "hasBundle", hasBundle);

        assetManager.loadBundle(bundleName, (error: Error, bundle: AssetManager.Bundle) => {
            if (error) {
                console.log("startBundleScene loadBundle2", JSON.stringify(error));
                return;
            }

            if (bundle) {
                bundle.loadScene(sceneName, (err: Error, scene: any) => {
                    if (err) {
                        console.log("startBundleScene loadScene2", JSON.stringify(err));
                        return;
                    }

                    if (scene) {
                        director.runScene(scene);
                    }
                });
            }
        });
    }

    gotoLogin() {
        this.scheduleOnce(() => {
            console.log("onLoad", "startLoginScene");
            this.startBundleScene(BUNDLE_NAME, SCENE_NAME);
        }, 3);
    }

    loadBundle() {
        this.scheduleOnce(() => {
            LogManager.getInstance().log(this, "startLoginScene");
            this.loadBundleScene(BUNDLE_NAME, SCENE_NAME, (scene) => {
                director.runScene(scene);
            });
        }, 1);
    }

    startCheck(path) {
        LogManager.getInstance().log(this, "startCheck " + path);
        this.mGameManager = new GameManager(path, BUNDLE_NAME, null, null);
        this.mGameManager.alreadyNewVersionCb = this.alreadyNewVersionCb.bind(this);
        this.mGameManager.checkErrorCb = this.checkErrorCb.bind(this);
        this.mGameManager.hasNewVersionCb = this.hasNewVersionCb.bind(this);
        this.mGameManager.updateErrorCb = this.updateErrorCb.bind(this);
        this.mGameManager.updateCompleteCb = this.updateCompleteCb.bind(this);
        this.mGameManager.updateProgressCb = this.updateProgressCb.bind(this);
        this.mGameManager.checkUpdate(path);
    }

    private alreadyNewVersionCb() {
        LogManager.getInstance().log(this, "alreadyNewVersionCb");
        this.loadBundle();
        // this.m_loadingNode.active = true;
        // this.m_lblStatus.node.parent.active = false;
        // this.m_lblStatus.string = "Server Connecting, Please wait...";
        // this.m_lblProgress.string = "100%";
        // this.m_progressBar.progress = 1;
        // NotificationCenter.getInstance().onEvent(SlotCommon.HALL_NOTIFICATION_NAME.CONNECT_HALL_SERVER_SUCCESS, () => {
        //     PlatformManager.getInstance().postEvent(GAME_DEFINE.POST_EVENT_NAME.LOGIN_SUCCESS);
        //     this.m_lblStatus.string = "Connect Success!";
        //     director.loadScene("MainScene");
        // }, this);
        // let playerId: string = LocalConfigManager.getInstance().getPlayerId();
        // if(!playerId){
        //     // Modify By Zack@20230526
        //     // UIManager.getInstance().addView(VIEW_TYPE.ALERT_VIEW, ALEERT_VIEW_NAME.PRIVACY_VIEW, false, null, () => {
        //     PlatformManager.getInstance().initDevice(() => {
        //         this.checkDevice();
        //     });
        //     // });
        // } else {
        //     HttpManager.checkDeviceId(null, playerId, (status: boolean, isB: boolean)=>{
        //         if (!status) {
        //             return;
        //         }
        //         SlotCommon.HallConfig.IS_B = isB;
        //         WSManager.getInstance().initHall();
        //     });
        // }
    }

    private checkErrorCb() {
        LogManager.getInstance().log(this, "checkErrorCb");
        // if(this.m_isFirstUpdate){
        //     this.alreadyNewVersionCb();
        //     return;
        // }
        // if (this.m_autoRetryUpdateTimes < 3) {
        //     this.m_autoRetryUpdateTimes++;
        //     this.scheduleOnce(() => {
        //         this.initUpdate();
        //     }, 2);
        //     return;
        // }
        // this.m_autoRetryUpdateTimes = 0;
        // UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, this.networkAlertView, false, null, () => {
        //     this.m_isFirstUpdate = true;
        //     this.initUpdate();
        // });
    }

    private hasNewVersionCb(totalByte: number) {
        LogManager.getInstance().log(this, "hasNewVersionCb " + totalByte);
        // if(this.m_currPercent == 0){
        //     this.m_totalBytes = `${(totalByte / 1024 / 1024).toFixed(2)}M`;
        //     this.m_lblStatus.string = `0M/${this.m_totalBytes}`;
        //     this.m_lblProgress.string = "0%";
        //     this.m_progressBar.node.active = true;
        // }
        this.mGameManager.startUpdate();
    }

    private updateErrorCb() {
        LogManager.getInstance().log(this, "updateErrorCb");
        // if(this.m_autoRetryUpdateTimes < 3){
        //     this.m_autoRetryUpdateTimes++;
        //     this.m_isFirstUpdate = false;
        //     this.scheduleOnce(()=>{
        //         this.initUpdate();
        //     }, 2);
        //     return;
        // }
        // this.m_autoRetryUpdateTimes = 0;
        // UIManager.getInstance().addViewByPrefab(VIEW_TYPE.TOP_VIEW, ALEERT_VIEW_NAME.NETWORK_VIEW, this.networkAlertView, false, null, () => {
        //     this.initUpdate();
        // });
    }

    private updateCompleteCb() {
        LogManager.getInstance().log(this, "updateCompleteCb");
        this.loadBundle();
        // this.m_lblProgress.string = "100%";
        // this.m_lblStatus.string = `${this.m_totalBytes}/${this.m_totalBytes}`;
        // this.m_progressBar.progress = 1;
        // this.scheduleOnce(()=>{
        //     game.restart();
        // }, 1);
    }

    private updateProgressCb(percent: number, currBytes: number, totalByte: number) {
        LogManager.getInstance().log(this, `updateProgressCb ${currBytes == 0 ? 0 : (currBytes / 1024 / 1024).toFixed(2)}M/${(totalByte / 1024 / 1024).toFixed(2)}M`);
        // percent = percent?percent:0;
        // if(percent<this.m_currPercent){
        //     return;
        // }
        // this.m_currPercent = percent;
        // this.m_lblProgress.string = `${percent == 0 ? "0%" :(percent * 100).toFixed(2)}%`;
        // this.m_lblStatus.string = `${currBytes == 0 ? 0 : (currBytes / 1024 / 1024).toFixed(2)}M/${(totalByte / 1024 / 1024).toFixed(2)}M`;
        // this.m_progressBar.progress = percent;
    }

    private loadCert() {
        resources.load('cert', TextAsset, (err, asset) => {
            if (err) {
                console.error('Failed to preload certificate:', err);
                return;
            }
            // 将 RawAsset 转换为文本
            const certData = asset.text; // 获取原始数据
        });
    }

    onLoad() {
        LogManager.getInstance().log(this, "onLoad");
        // this.loadCert()
        this.gotoLogin();
    }
}
