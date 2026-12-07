import {useEffect,useLayoutEffect,useRef} from 'react';
import SpaceMusic from './games/star-breaker/core/SpaceMusic.js';
import {nativeAndroidApp,watchAppBackground} from './androidLifecycle.js';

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
export function useMenuMusicV74(enabled,audio){
 const holder=useRef(null), prefs=useRef(null), background=useRef(false);
 prefs.current={enabled,volume:Math.min(1,Math.max(0,Number(audio.music)||0)),pause:audio.pauseMusicInBackground!==false};
 const allowed=()=>prefs.current.enabled&&prefs.current.volume>0&&(!prefs.current.pause||!background.current);
 const apply=()=>{
  const state=holder.current;if(!state)return;
  if(!allowed()){
   state.score.pause();
   state.score.master.gain.cancelScheduledValues(state.ctx.currentTime);
   state.score.master.gain.setValueAtTime(0,state.ctx.currentTime);
   void state.ctx.suspend().catch(()=>{});
   return;
  }
  void state.ctx.resume().then(()=>{
   if(holder.current===state&&allowed()){state.score.setVolume(prefs.current.volume);state.score.start();}
  }).catch(()=>{});
 };
 useLayoutEffect(apply,[enabled,audio.music,audio.pauseMusicInBackground]);
 useEffect(()=>{
  const unlock=()=>{
   if(!allowed())return;
   try{if(!holder.current){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    const ctx=new Context();holder.current={ctx,score:new MenuMusic(ctx,()=>({}),prefs.current.volume)};
   }apply();}catch{}
  };
  const stopWatching=watchAppBackground({doc:document,win:window,app:nativeAndroidApp},value=>{background.current=value;apply();});
  window.addEventListener('pointerdown',unlock,true);window.addEventListener('keydown',unlock,true);
  return ()=>{
   stopWatching();window.removeEventListener('pointerdown',unlock,true);window.removeEventListener('keydown',unlock,true);
   const state=holder.current;holder.current=null;
   if(state){state.score.stop();void state.ctx.close().catch(()=>{});}
  };
 },[]);
}
