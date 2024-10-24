
import { _decorator, Component, 
    randomRangeInt,
    assert,
    AudioClip,AudioSource,
} from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { Coin,CallbackFunc as CoinCallbackFunc } from '../Model/coin';
import { CoinSide } from '../utils/typeDefine';
import { SpeicalBlockController } from './special_block_controller';
const { ccclass, property } = _decorator;



export enum EventType {
    Coins_PreClear = "Coin_PreDisappear", //开始播放coin结算动画
    Coins_Cleared = "Coin_Disappeared",//coin结算动画播放完毕
}

type SpecialGameControllerInterface = {
    reqRollCoin : (coinSide : CoinSide)=>void;
}

/**
 * 特殊玩法硬币的控制逻辑
 */
 
@ccclass('slot16.specialCoinController')
export class SpecialCoinController extends Component {
    
    @property({
        type : [Coin],
        displayName : "硬币节点组"
    })
    protected coins : Coin[] = [];

    @property({
        type : SpeicalBlockController,
        displayName : "图块控制",
        tooltip : "用于获取当前在哪一层"
    })
    protected speicalBlockController : SpecialCoinController;

    @property({
        type : [AudioClip],
        group : {name:"音效",id:"audios"},
        displayName : "硬币旋转音效"
    })
    protected audioclip_coinrotate : AudioClip[] = [];

    @property({
        type : AudioSource,
        group : { name : "背景音乐",id:"audios"},
        tooltip : "用于减弱背景音乐音量",
        displayName : "播放组件"
    })
    private audiosource_bgm : AudioSource;

    @property({
		type : AudioSource,
		group : { name : "音效",id:"audios"},
        displayName : "播放组件"
	})
	private audiosource_special : AudioSource;

    
    //内部变量
    protected _showCoins : Coin[] = []; //目前显示中的coin
    protected _curSelectCoinSide : CoinSide = CoinSide.none;
    protected _lostCoins : Coin[] = []; //需要结算的coin

    protected _speicalGameControler? : SpecialGameControllerInterface;

    //内部变量---

    onLoad() {
        for (const coin of this.coins) {
            coin.visible = true;
        }
    }

    public get curCoinCount() {
        return this._showCoins.length;
    }

    public resetToStart(count : number, speicalGameControler : SpecialGameControllerInterface) {
        assert(count > 0);

        this._showCoins = [];
        this._speicalGameControler = speicalGameControler;

        for (let index = 0; index < this.coins.length; index++) {
            const coin = this.coins[index];
            coin.visible = index <= count - 1;
            if(coin.visible) {
                coin.resetToStart(randomRangeInt(1,100) > 50 ? CoinSide.head : CoinSide.clover);

                this._showCoins.splice(randomRangeInt(0,this._showCoins.length - 1),0,coin); //随机插入，后续可以直接pop来暂时相对随机的表现
            }
        }
    }

    public playCoinNormalAnim() {
        for(const coin of this._showCoins) {
            coin.playNormalAnim();
        }
    }

    //玩家点击选择硬币面
    public rollCoin(expectSide : CoinSide) {
        this._curSelectCoinSide = expectSide;

        this.playCoinRotateEffect();
        
        this._speicalGameControler!.reqRollCoin(expectSide);
    }

    //服务端返回结果
    public onResponseRollCoin(lostCount : number) {
        assert(lostCount <= this._showCoins.length);
        if(lostCount > this._showCoins.length){
            lostCount = this._showCoins.length; //走到这里已经是错误的，但是保证不报错流程进行完
        }
        this.stopCoinRotateEffect(lostCount);
    }

    //开始旋转
    public playCoinRotateEffect(){
        for (const coin of this._showCoins) {
            coin.startRotate();
        }

        if(AudioManager.getInstance().getSetting(false)) { //音效在关闭就不处理
            this.audiosource_special.clip = this.audioclip_coinrotate[0];
            this.audiosource_special.play();
            this.audiosource_bgm.volume = 0.3;
            this.audiosource_bgm.node.off(AudioSource.EventType.ENDED,this._resetBgmVolume,this);
            this.audiosource_special.node.once(AudioSource.EventType.ENDED,this._resetBgmVolume,this);
        }
    }

    private _resetBgmVolume(audioSource : AudioSource) {
        this.audiosource_bgm.volume = 1.0;
    }

    //停止旋转并消失结算未中的硬币
    public stopCoinRotateEffect(lostCount : number){
        let isRotating = false;
        this._showCoins.forEach((coin : Coin)=>{
            isRotating = isRotating || coin.isRotating;
        })
        if(!isRotating) {
            return; //没有在旋转，不应该执行到这里
        }

        this._lostCoins.splice(0,this._lostCoins.length); //确保清空
        while (lostCount-- > 0) {
            this._lostCoins.push(this._showCoins.pop());
        }

        const promises : Promise<Coin>[] = [];

        for (const coin of this._lostCoins) {
            if(coin.isRotating) {
                promises.push(new Promise<Coin>((resolve : CoinCallbackFunc, reject : Function) =>{
                    coin.stopRotate(this._curSelectCoinSide === CoinSide.clover ? CoinSide.head : CoinSide.clover,resolve);
                }));
            }
        }
        for (const coin of this._showCoins) {
            if(coin.isRotating) {
                promises.push(new Promise<Coin>((resolve : CoinCallbackFunc, reject : Function) =>{
                    coin.stopRotate(this._curSelectCoinSide === CoinSide.clover ? CoinSide.clover : CoinSide.head,resolve);
                }));
            }
        }

        Promise.all(promises)
            .then(()=>{
                this.playCoinRotateFinishAnim();
            });
    }

    //播放停止后需要的动画
    private playCoinRotateFinishAnim() {
        const promises : Promise<Coin>[] = [];

        for (const coin of this._lostCoins) {
            promises.push(new Promise<Coin>((resolve : CoinCallbackFunc, reject : Function) =>{
                coin.playRotateFinish(false, resolve);
            }));
            
        }
        for (const coin of this._showCoins) {
            promises.push(new Promise<Coin>((resolve : CoinCallbackFunc, reject : Function) =>{
                coin.playRotateFinish(false, resolve);
            }));
        }

        Promise.all(promises)
            .then(()=>{
                this.coinClear();
            });
    }

    //结算硬币
    private coinClear(){
        this.node.emit(EventType.Coins_PreClear,this._lostCoins);

        const promises : Promise<Coin>[] = [];

        for (const coin of this._lostCoins) {
            promises.push(new Promise<Coin>((resolve : (coin : Coin)=>void, reject : Function) =>{
                coin.playDisappearAnim(resolve);
            }));
            
        }
        for (const coin of this._showCoins) {
            coin.playLiveAnim();
        }

        Promise.all(promises)
            .then(()=>{
                this.node.emit(EventType.Coins_Cleared,this._lostCoins);
                this._lostCoins = [];
            });
    }

    //到达最后一层调用，所有硬币结算
    public allCoinDisappearAnim() {
       if(this._showCoins.length > 0) {
            this._lostCoins = this._showCoins;
            this.playCoinDisappearAnim(this._lostCoins.slice());
       }
    }

    //icon消失动画
    protected playCoinDisappearAnim(lostCoins : Readonly<Coin[]>){
        for (const coin of lostCoins) {
            coin.playDisappearAnim((coin : Coin)=>{
                this._lostCoins.splice(this._lostCoins.indexOf(coin),1);
                if(this._lostCoins.length === 0) {
                    this.node.emit(EventType.Coins_Cleared,lostCoins);
                }
            });
        }
    }

    onDestroy(){
        if(this.audiosource_bgm.isValid) {
            this.audiosource_bgm.volume = 1.0;
        }
    }
}