
import { _decorator, Animation, AnimationState, AnimationClip, js, Sprite, SpriteFrame, Label, Tween, tween, AudioClip, AudioSource } from 'cc';
import { AudioManager } from '../../../../Main/script/Controller/AudioManager';
import { UIManager } from '../../../../Main/script/Controller/UIManager';
import { AlertView } from '../../../../Main/script/View/SubView/AlertView';
import {JackpotType} from '../utils/typeDefine'
import CustomTools from "../../../../Main/script/Utils/CustomTools";
const { ccclass, property } = _decorator;

export type ArgType = {
     score : number,
     jackpotType : JackpotType
 }
 
@ccclass('speical_jackpot_result')
export class speical_jackpot_result extends AlertView {

     @property({
          type : Animation,
          displayName : "动画组件"
      })
      private animation : Animation;
  
      @property({
          type : AnimationClip,
          group : {name :"界面动画片段", id:"viewanimationclips"},
          displayName : "显示"
      })
      private animationclip_show : AnimationClip;
      @property({
          type : AnimationClip,
          group : {name :"界面动画片段", id:"viewanimationclips"},
          displayName : "循环"
      })
      private animationclip_loop : AnimationClip;
      @property({
          type : AnimationClip,
          group : {name :"界面动画片段", id:"viewanimationclips"},
          displayName : "消失"
      })
      private animationclip_hide : AnimationClip;

      @property({
          type : Label,
          displayName : "分数文本"
      })
      private label_number : Label;

      @property({
          type : Sprite,
          displayName : "jackpot精灵"
      })
      private sprite_jackpottype : Sprite;

      @property({
          type : SpriteFrame,
          group : {name : "jackpot精灵帧",id:"jackpot_spriteframe"},
          displayName : "mini"
      })
      private spriteframe_mini : SpriteFrame;
      @property({
          type : SpriteFrame,
          group : {name : "jackpot精灵帧",id:"jackpot_spriteframe"},
          displayName : "minor"
      })
      private spriteframe_minor : SpriteFrame;
      @property({
          type : SpriteFrame,
          group : {name : "jackpot精灵帧",id:"jackpot_spriteframe"},
          displayName : "major"
      })
      private spriteframe_major : SpriteFrame;
      @property({
          type : SpriteFrame,
          group : {name : "jackpot精灵帧",id:"jackpot_spriteframe"},
          displayName : "grand"
      })
      private spriteframe_grand : SpriteFrame;

      @property({
          displayName : "自动关闭"
      })
      private autocloseself : boolean = true;


     //内部变量
     private _callback? : ()=>void;
     private _args : ArgType;
     private _tween_score : Tween<Label> = null;
     //内部变量---

     onLoad() {
          super.onLoad?.();

          this.animation.on(Animation.EventType.FINISHED,this._onViewAnimEvent,this);
     }

     showView(args : any, cb:()=>void) {
          this._callback = cb;
          this._args = args as ArgType;

          this._changeJackpotFrame(this._args.jackpotType);

          this.label_number.string = "0";
     }

     private _changeJackpotFrame(type : JackpotType) {
          switch (type) {
               case JackpotType.mini:
                    this.sprite_jackpottype.spriteFrame = this.spriteframe_mini;
                    break;
               case JackpotType.minor:
                    this.sprite_jackpottype.spriteFrame = this.spriteframe_minor;
                    break;
               case JackpotType.major:
                    this.sprite_jackpottype.spriteFrame = this.spriteframe_major;
                    break;
               case JackpotType.grand:
                    this.sprite_jackpottype.spriteFrame = this.spriteframe_grand;
                    break;
          }
     }

     start() {
          super.start?.();

          this.animation.play(this.animationclip_show.name);

          this._tween_score = tween(this.label_number)
               .delay(0.6)
               .to(3.6,{},{onUpdate:(target : Label,ratio : number)=>{
                   target.string = CustomTools.toDecimal(this._args.score * ratio, 2).toString();
                   // target.string = Math.floor(this._args.score * ratio).toString();
               }})
               .call(()=>{
                    this._tween_score = null;
                    if(this.autocloseself){
                         this._autoDelayCloseSelf();
                    }
               })
               .start();
     }

     private _onViewAnimEvent(eventType : Animation.EventType, state : AnimationState) {
          if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_hide.name) {
               this._callback?.();
               UIManager.getInstance().closeView(js.getClassName(this));
          } else if(eventType === Animation.EventType.FINISHED && state.name === this.animationclip_show.name) {
               this.animation.play(this.animationclip_loop.name);
          }
     }

     protected onReqClose() {
          if(!(this.animation.getState(this.animationclip_hide.name)?.isPlaying)) {
               this.animation.play(this.animationclip_hide.name);
          }
     }

     onClickBg(){
          if(this._tween_score) {
               Tween.stopAllByTarget(this.label_number);
               this._tween_score = null;
               this.label_number.string = this._args.score.toString();

               Tween.stopAllByTag(444,this); //确保自动关闭也停止
          } else {
               this.onReqClose();
          }
     }

     protected _autoDelayCloseSelf() {
          if(!this.autocloseself) {
               return;
          }

          Tween.stopAllByTag(444,this);
          tween(this)
               .delay(1.0)
               .call(()=>{
                    this.onReqClose();
               })
               .tag(444)
               .start();
     }

     onDestroy() {
          super.onDestroy?.();
          Tween.stopAllByTarget(this);
          Tween.stopAllByTarget(this.label_number);
     }
}


