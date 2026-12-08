import {useLayoutEffect,useRef} from 'react';
import {afterAudioFade,holdAudioGain} from './games/star-breaker/core/audioFadeV99.js';
import SpaceMusic from './games/star-breaker/core/SpaceMusic.js';
import {nativeAndroidApp,watchAppBackground} from './androidLifecycle.js';

// Rankings and Arena are part of the menu. Keep its existing score and phase.
export function menuMusicScreenEnabled({startupReady,locale,firstBattlePending,activeGame}){
 return Boolean(startupReady&&locale&&!firstBattlePending&&!activeGame);
}

const chords=[[45,52,55,60],[41,48,52,55],[48,55,59,64],[43,50,57,62]];
// A separate mix gain keeps the existing player volume and the combat score unchanged.
export const menuMusicGain=volume=>.42*Math.min(1,Math.max(0,Number(volume)||0));
class MenuMusic extends SpaceMusic {
 setVolume(volume){
  this.volume=volume;
  this.master.gain.setTargetAtTime(menuMusicGain(volume),this.ctx.currentTime,.08);
 }
 schedule(){
  if(!this.running||this.ctx.state!=='running')return;
  const now=this.ctx.currentTime;
  if(this.next<now-.1)this.next=now+.05;
  if(this.next>=now+.17)return;
  const beat=this.step%8, notes=chords[Math.floor(this.step/8)%chords.length];
  const t=this.next;
  if(beat===0)for(const n of notes)this.tone(n,t,5.7,.050,'triangle',1.15,890,-4);
  if(beat===1||beat===4||beat===6){
   const n=notes[beat===1?1:beat===4?3:2]+12;
   this.tone(n,t,1.72,.034,'sine',.045);
   this.tone(n,t+.27,1.43,.013,'sine',.035,800,2);
  }
  this.step++;this.next+=.75;
 }
}
// On touch devices autoplay activation is delivered on pointerup, not pointerdown.
// A first gesture may also belong to startup/battle rather than the menu.
export function watchMenuAudioActivation(win,unlock){
 const activate=event=>{
  if(!event.isTrusted||(event.type==='pointerdown'&&event.pointerType!=='mouse')||
   (event.type==='pointerup'&&event.pointerType==='mouse'))return;
  unlock();
 };
 const events=['pointerdown','pointerup','keydown','click'];
 for(const event of events)win.addEventListener(event,activate,true);
 return ()=>{for(const event of events)win.removeEventListener(event,activate,true);};
}

export function createMenuMusicController({createContext,createScore,readPreferences,schedule=setTimeout,cancel=clearTimeout}){
 let current=null, background=false, disposed=false;
 const allowed=()=>{
  const {enabled,volume,pause}=readPreferences();
  return enabled&&volume>0&&(!pause||!background);
 };
 const cancelSilence=state=>{
  if(state.silenceTimer!=null){cancel(state.silenceTimer);state.silenceTimer=null;}
 };
 const silence=state=>{
  const {score,ctx}=state;
  score.pause();
  if(state.suspending||state.silenceTimer!=null||ctx.state!=='running')return;
  state.fading=true;
  state.silenceTimer=afterAudioFade(ctx,score.master.gain,()=>{
   state.silenceTimer=null;
   if(disposed||current!==state||allowed()||ctx.state!=='running')return;
   state.suspending=true;
   void ctx.suspend().then(()=>{
    state.suspending=false;
    if(!disposed&&current===state&&allowed())sync();
   }).catch(()=>{state.suspending=false;});
  },schedule);
 };
 const sync=(activation=false)=>{
  if(disposed)return;
  if(activation&&!current){
   const ctx=createContext();
   if(!ctx)return;
   try{current={ctx,score:createScore(ctx)};}
   catch{void ctx.close().catch(()=>{});return;}
  }
  const state=current;
  if(!state)return;
  const {ctx,score}=state;
  if(!allowed()){
   // Keep the output silent, but let a trusted gesture unlock the engine for
   // the later menu transition. Once unlocked, background and battle stay quiet.
   if(!activation||state.unlocked){silence(state);return;}
  }
  const finish=()=>{
   if(disposed||current!==state)return;
   if(ctx.state==='running')state.unlocked=true;
   if(!allowed()){silence(state);return;}
   cancelSilence(state);
   if(ctx.state==='running'){
    if(state.fading){holdAudioGain(score.master.gain,ctx.currentTime);state.fading=false;}
    score.setVolume(readPreferences().volume);score.start();
   }
  };
  if(allowed())cancelSilence(state);
  if(state.suspending)return;
  if(ctx.state==='running'){finish();return;}
  if(ctx.state!=='closed')void ctx.resume().then(finish).catch(()=>{});
 };
 return {
  sync:()=>sync(),
  unlock:()=>{try{sync(true);}catch{}},
  setBackground(value){background=value;sync();},
  dispose(){
   disposed=true;
   const state=current;current=null;
   if(state){
    cancelSilence(state);
    state.score.pause();
    afterAudioFade(state.ctx,state.score.master.gain,()=>{
     state.score.stop();
     void state.ctx.close().catch(()=>{});
    },schedule);
   }
  },
 };
}

export function useMenuMusicV74(enabled,audio){
 const controller=useRef(null), prefs=useRef(null);
 prefs.current={enabled,volume:Math.min(1,Math.max(0,Number(audio.music)||0)),pause:audio.pauseMusicInBackground!==false};
 useLayoutEffect(()=>{
  const music=createMenuMusicController({
   createContext:()=>{const Context=window.AudioContext||window.webkitAudioContext;return Context?new Context():null;},
   createScore:ctx=>new MenuMusic(ctx,()=>({}),prefs.current.volume),
   readPreferences:()=>prefs.current,
  });
  controller.current=music;
  const stopWatching=watchAppBackground({doc:document,win:window,app:nativeAndroidApp},music.setBackground);
  const stopListening=watchMenuAudioActivation(window,music.unlock);
  return ()=>{controller.current=null;stopListening();stopWatching();music.dispose();};
 },[]);
 useLayoutEffect(()=>controller.current?.sync(),[enabled,audio.music,audio.pauseMusicInBackground]);
}
