import { Asset, assetManager, AssetManager, ImageAsset, Prefab, resources, SpriteFrame,sys } from "cc";
import { JSB } from "cc/env";
import ConsoleLog from "../Utils/ConsoleLog";
import { GAME_DEFINE } from "../Utils/GameDefine";

interface LoadProgressCb {
	(completeCount: number, totalCount: number):void;
}
interface LoadCompleteCb {
	(isSuccess: boolean):void;
}

export default class ResourcesManager {
	private static m_instance: ResourcesManager = null;
	private m_resUrlArr : string[] = [];
	private m_resDataList = {};
	// private m_bundleList: { [name: string]: AssetManager.Bundle} = {};
	private m_slotBundle: AssetManager.Bundle = null;

	private constructor(){}
	static getInstance(){
		if (!this.m_instance){
			this.m_instance = new ResourcesManager();
		}
		return this.m_instance;
	}

	loadDir(path:string, resType: any, cb: (objList: any)=>void){
		resources.loadDir(path, resType, (error: Error, assets: any)=>{
			if(error){
				ConsoleLog.getInstance().error(this, "ResourceManager:loadDir error: "+ path);
				cb && cb(null);
				return;
			}
			cb && cb(assets);
		});
	}

	loadResWithPath(path:string, resType: any, cb: (obj: any)=>void){
		resources.load(path, resType, (error: Error, assets:any)=>{
			if(error){
				cb && cb(null);
				return;
			}
			cb && cb(assets);
		});
	}

	async getResWithPath(path: string, resType: any): Promise<any>{
		return new Promise((resolve, reject) => {
			resources.load(path, resType, (error: Error, assets: any) => {
				if (error) {
					ConsoleLog.getInstance().error(this, error.message);
					resolve(null);
					return;
				}
				resolve(assets);
			});
		});
	}

	loadResWithArr(pathArr:any[], progressCb:LoadProgressCb, completeCb:LoadCompleteCb){
		this.releaseAllRes();
		resources.load(pathArr, (completeCount: number, totalCount: number, item: AssetManager.RequestItem)=>{
			// @ts-ignore
			if(!this.m_resUrlArr.includes(item.url)){
				this.m_resUrlArr.push(item.url);
			}
			progressCb && progressCb(completeCount, totalCount);
		}, (err: Error, res: Asset[])=>{
			if(err){
				ConsoleLog.getInstance().error(this, "ResourceManager:loadResWithArr arr error");
				completeCb && completeCb(false);
			} else {
				this.m_resDataList = {};
				for (let i: number = 0, count = pathArr.length; i < count; i++) {
					const resInfo = pathArr[i];
					this.m_resDataList[resInfo["name"]] = res[i];
				}
				completeCb && completeCb(true);
			}
		});
	}

	loadFrameWithUrl(url: string, cb: (texture: SpriteFrame)=>void){
		if (!url || url.length < 0) {
			return;
		}
		assetManager.loadRemote(url, { ext: '.png' }, ((err, asset: ImageAsset) => {
			if (err) {
				ConsoleLog.getInstance().info(this, JSON.stringify(err));
				return;
			}
			try {
				const frame = SpriteFrame.createWithImage(asset);
				cb && cb(frame);
			} catch (e) { }
			
		}));
	}

	releaseResWithPath(path: string, resType: any) {
		resType = resType as Asset;
		if(resType){
			ConsoleLog.getInstance().info(this, "reslease resource: "+path);
			resources.release(path, resType);
		}
	}

	releaseAllRes(){
		for (let k in this.m_resDataList) {
			let res = this.m_resDataList[k];
			assetManager.releaseAsset(res);
		};
	}

	getResWithName(name:string){
		return this.m_resDataList[name];
	}

	loadLocalBundle(bundleName: string, cb: (slotViewFab: Prefab)=>void) {
		ConsoleLog.getInstance().info(this, `loadLocalBundle ${bundleName}`);
		bundleName = bundleName.toLowerCase();
		let hasBundle = assetManager.getBundle(bundleName);
		ConsoleLog.getInstance().info(this, `loadLocalBundle ${bundleName} ${hasBundle}`);

		assetManager.loadBundle(bundleName, (error: Error, bundle: AssetManager.Bundle) => {
			if (error) {
				ConsoleLog.getInstance().error(this, "loadLocalBundle-" + bundleName + " Error!");
				ConsoleLog.getInstance().error(this, error.message);
				cb && cb(null);
				return;
			}

			this.m_slotBundle = bundle;
			bundle.load("res/prefab/SlotView", (err: Error, prefab: Prefab)=>{
				if(err){
					ConsoleLog.getInstance().error(this, "Load SlotView prefab error: " + bundleName);
					cb && cb(null);
					return;
				}
				cb && cb(prefab);
			});
		});
	}

	loadBundle(bundleName: string, cb: (slotViewFab: Prefab)=>void){
		let bundlePath = bundleName;
		if(GAME_DEFINE.HOT_UPDATE_URL_ROOT && JSB){
			bundlePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'remote-asset/' + bundleName);
		}

		if (sys.platform === sys.Platform.DESKTOP_BROWSER) {
			bundlePath = bundlePath.toLowerCase(); //url小写
		}

		assetManager.loadBundle(bundlePath, null, (err: Error, bundle: AssetManager.Bundle) => {
			if(err){
				ConsoleLog.getInstance().error(this, "loadBundleWithName-" + bundleName + " Error!");
				ConsoleLog.getInstance().error(this, err.message);
				cb && cb(null);
				return;
			}
			// this.m_bundleList[bundleName] = bundle;
			this.m_slotBundle = bundle;
			bundle.load("res/prefab/SlotView", (err: Error, prefab: Prefab)=>{
				if(err){
					ConsoleLog.getInstance().error(this, "Load slot view prefab error: " + bundleName);
					cb && cb(null);
					return;
				}
				cb && cb(prefab);
			});
		});
	}

	loadDirResInBundle(bundle: AssetManager.Bundle, path: string, assetType: any, cb:(resList: any)=>void){
		bundle.loadDir(path, assetType, (err: Error, date: any)=>{
			if (err) {
				ConsoleLog.getInstance().error(this, "Load slot dir res error: " + path);
				return;
			}
			cb && cb(date);
		});
	}

	getSlotBundle(): AssetManager.Bundle{
		return this.m_slotBundle;
	}

	releaseCurrentBundle(){
		if (this.m_slotBundle) {
			ConsoleLog.getInstance().info(this, "releaseBundleWithName" );
			this.m_slotBundle.releaseAll();
			assetManager.removeBundle(this.m_slotBundle);
		}
		this.m_slotBundle = null;
		// this.m_bundleList[bundleName] = null;
	}
}
