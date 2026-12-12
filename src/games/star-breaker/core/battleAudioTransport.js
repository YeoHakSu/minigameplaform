import {afterAudioFade,fadeAudioGain,holdAudioGain} from './audioFadeV99.js';

// One transport owns the battle mix. Keep sources in the same AudioContext so
// suspending freezes their playhead, rather than stopping them mid-waveform.
export function createBattleAudioTransport(ctx,gain,{schedule=setTimeout,cancel=clearTimeout}={}){
 let paused=false, disposed=false, faded=false, timer=null, pending=null;
 const clearPendingFade=()=>{
  if(timer!=null){cancel(timer);timer=null;}
 };
 const hardSilence=()=>{
  if(!gain)return;
  holdAudioGain(gain,ctx.currentTime);
  gain.setValueAtTime(0,ctx.currentTime);
 };
 const open=()=>{
  if(!faded||!gain)return;
  faded=false;
  fadeAudioGain(gain,ctx.currentTime,1);
 };
 function transition(method){
  let result;
  try{result=ctx[method]();}catch{return;}
  pending=Promise.resolve(result).catch(()=>{}).finally(()=>{
   pending=null;
   if(disposed||ctx.state==='closed')return;
   // If the user changed direction while the underlying transition was
   // inflight, reconcile once it settles. Never queue duplicate resumes.
   if(paused!==(method==='suspend'))sync();
   else if(!paused&&ctx.state==='running')open();
  });
 }
 function sync(){
  if(disposed||ctx.state==='closed'||pending)return;
  if(!paused){
   clearPendingFade();
   if(ctx.state==='running')open();
   else transition('resume');
   return;
  }
  if(timer!=null)return;
  if(ctx.state!=='running'){
   if(!faded){faded=true;hardSilence();}
   return;
  }
  faded=true;
  if(!gain){transition('suspend');return;}
  timer=afterAudioFade(ctx,gain,()=>{
   timer=null;
   if(paused&&!disposed&&!pending&&ctx.state==='running')transition('suspend');
  },schedule);
 }
 const onStateChange=()=>{if(ctx.state==='running')sync();};
 ctx.addEventListener?.('statechange',onStateChange);
 return {
  setPaused(value){paused=Boolean(value);sync();},
  dispose(){disposed=true;clearPendingFade();ctx.removeEventListener?.('statechange',onStateChange);},
 };
}
