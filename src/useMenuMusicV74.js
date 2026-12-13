import {useLayoutEffect,useRef} from 'react';
import {afterAudioFade,holdAudioGain} from './games/star-breaker/core/audioFadeV99.js';
import SpaceMusic from './games/star-breaker/core/SpaceMusic.js';
import {nativeAndroidApp,watchAppBackground} from './androidLifecycle.js';

// Rankings and the Arena lobby keep the menu score, never active Arena combat.
export function menuMusicScreenEnabled({startupReady,locale,firstBattlePending,activeGame,arenaCombat}){
 return Boolean(startupReady&&locale&&!firstBattlePending&&!activeGame&&!arenaCombat);
}

const chords=[[45,52,55,60],[41,48,52,57],[48,55,59,64],[43,50,57,62]];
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
  if(beat===0){
   this.tone(notes[0]-12,t,5.9,.055,'sine',1.6);
   for(const n of notes)this.tone(n,t,5.9,.038,'triangle',1.4,760,-4);
  }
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

const deckSounds=new WeakMap();
// Two soft strokes of band-limited friction, capped by a low track resonance.
// Cache PCM per context so rapid toggles only allocate one source and its gain.
export function lobbyDeckEffectPcm(sampleRate,closing=false){
 const length=Math.ceil(sampleRate*.24),out=new Float32Array(length);
 let seed=0x71c63d9,upper=0,lower=0,phase=0;
 const alpha=f=>1-Math.exp(-2*Math.PI*f/sampleRate);
 const top=alpha(1400),bottom=alpha(110);
 const stroke=(t,start,duration)=>{
  const x=Math.max(0,Math.min(1,(t-start)/duration));
  return Math.pow(Math.sin(Math.PI*x),1.5)*(1-.35*x);
 };
 for(let i=0;i<length;i++){
  const t=i/sampleRate;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;
  upper+=top*(noise-upper);lower+=bottom*(noise-lower);
  phase+=2*Math.PI*(closing?128-42*t/.24:100+26*t/.24)/sampleRate;
  const slide=stroke(t,.006,.117);
  const latch=stroke(t,.099,.132);
  out[i]=(upper-lower)*(.75*slide+.50*latch)+Math.sin(phase)*(.11*slide+.17*latch);
 }
 return out;
}
function playDeckEffect(ctx,volume,closing,at){
 let byDirection=deckSounds.get(ctx);
 if(!byDirection){byDirection=[];deckSounds.set(ctx,byDirection);}
 const index=closing?1:0;
 let buffer=byDirection[index];
 if(!buffer){
  const data=lobbyDeckEffectPcm(ctx.sampleRate,closing);
  buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);
  buffer.getChannelData(0).set(data);
  byDirection[index]=buffer;
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=buffer;gain.gain.value=.34*volume;
 source.connect(gain).connect(ctx.destination);
 source.onended=()=>{source.disconnect();gain.disconnect();};
 source.start(at);return at+buffer.duration;
}

const dungeonLaunchSounds=new WeakMap();
// A single quiet sample, with silence at both edges, avoids overlapping voices
// and gives Android's audio output a clean tail before the battle handoff.
export function dungeonLaunchPcm(sampleRate){
 const length=Math.ceil(sampleRate*.23),out=new Float32Array(length);
 for(let i=0;i<length;i++){
  const t=i/sampleRate,x=i/(length-1);
  const env=Math.sin(Math.PI*x)**2*Math.exp(-1.35*x);
  const phase=2*Math.PI*(290*t-115*t*t);
  out[i]=env*(.62*Math.sin(phase)+.075*Math.sin(2*phase));
 }
 return out;
}
function playDungeonLaunch(ctx,volume){
 let buffer=dungeonLaunchSounds.get(ctx);
 if(!buffer){
  const data=dungeonLaunchPcm(ctx.sampleRate);
  buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);
  buffer.getChannelData(0).set(data);
  dungeonLaunchSounds.set(ctx,buffer);
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain(),at=ctx.currentTime;
 source.buffer=buffer;gain.gain.value=.16*volume;
 source.connect(gain).connect(ctx.destination);
 source.onended=()=>{source.disconnect();gain.disconnect();};
 source.start(at);
 const latency=Math.min(.20,Math.max(0,ctx.baseLatency||0)+Math.max(0,ctx.outputLatency||0));
 return at+buffer.duration+latency+.032;
}

export function menuOrbitalButtonKind(button){
 if(button.matches('.sr77-dungeon-start'))return null;
 if(button.matches('.sr61-start'))return 'launch';
 if(button.matches('.sr123-rail-switch'))return button.getAttribute('aria-expanded')==='true'?'deck-close':'deck-open';
 return button.matches('[data-facility-tile],.sr124-facility-back,[aria-pressed]')?'switch':'tap';
}

function playOrbitalButton(ctx,volume,kind){
 const notes=kind==='launch'?[196,370,554]:kind==='switch'?[587,880]:[520];
 let finishAt=ctx.currentTime;
 notes.forEach((frequency,index)=>{
  const at=ctx.currentTime+index*.044;
  const duration=kind==='launch'?.19:.105;
  const oscillator=ctx.createOscillator(),envelope=ctx.createGain();
  oscillator.type=index?'sine':'triangle';
  oscillator.frequency.setValueAtTime(frequency,at);
  oscillator.frequency.exponentialRampToValueAtTime(frequency*.92,at+duration);
  envelope.gain.setValueAtTime(.0001,at);
  envelope.gain.linearRampToValueAtTime(.095*volume,at+.012);
  envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
  oscillator.start(at);oscillator.stop(at+duration);
  finishAt=Math.max(finishAt,at+duration);
 });
 return finishAt;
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
  const finishSilence=()=>{
   state.silenceTimer=null;
   if(disposed||current!==state||allowed()||ctx.state!=='running')return;
   const {enabled,pause}=readPreferences();
   // The launch cue is sent directly to the output, not the music fader.
   // Its last note must finish even when entering battle disables the menu score.
   const tail=Math.max(enabled?(state.deckUntil??0):0,state.launchUntil??0);
   const remaining=tail-ctx.currentTime;
   if(!(pause&&background)&&remaining>.005){
    state.silenceTimer=schedule(finishSilence,Math.ceil(remaining*1000)+12);
    return;
   }
   state.suspending=true;
   void ctx.suspend().then(()=>{
    state.suspending=false;
    if(!disposed&&current===state&&allowed())sync();
   }).catch(()=>{state.suspending=false;});
  };
  state.silenceTimer=afterAudioFade(ctx,score.master.gain,finishSilence,schedule);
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
  effect(kind){
   const {enabled,effects,pause}=readPreferences();
   if(disposed||!enabled||!(effects>0)||(pause&&background))return;
   sync(true);
   const ctx=current?.ctx;
   if(!ctx||ctx.state==='closed')return;
   const requestedAt=Date.now();
   const launch=kind==='launch'||kind==='dungeon-launch';
   const play=()=>{
    const prefs=readPreferences();
    const state=current;
    const eligible=prefs.enabled||(launch&&Date.now()-requestedAt<=140);
    if(disposed||state?.ctx!==ctx||ctx.state!=='running'||!eligible||!(prefs.effects>0)||(prefs.pause&&background))return;
    try{
     if(kind==='deck-open'||kind==='deck-close'){
      const at=ctx.currentTime;
      if(at<(state.nextDeckAt??0))return;
      state.deckUntil=playDeckEffect(ctx,prefs.effects,kind==='deck-close',at);
      state.nextDeckAt=at+.16;
     }else{
      if(kind==='dungeon-launch'&&ctx.currentTime<(state.launchUntil??0))return;
      const finishAt=kind==='dungeon-launch'?playDungeonLaunch(ctx,prefs.effects):playOrbitalButton(ctx,prefs.effects,kind);
      if(launch){
       state.launchUntil=Math.max(state.launchUntil??0,finishAt);
       if(!allowed())silence(state);
      }
     }
    }catch{/* Audio is optional. */}
   };
   if(ctx.state==='running')play();
   else void ctx.resume().then(play).catch(()=>{});
  },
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
 prefs.current={enabled,volume:Math.min(1,Math.max(0,Number(audio.music)||0)),effects:Math.min(1,Math.max(0,Number(audio.effects)||0)),pause:audio.pauseMusicInBackground!==false};
 useLayoutEffect(()=>{
  const music=createMenuMusicController({
   createContext:()=>{const Context=window.AudioContext||window.webkitAudioContext;return Context?new Context():null;},
   createScore:ctx=>new MenuMusic(ctx,()=>({}),prefs.current.volume),
   readPreferences:()=>prefs.current,
  });
  controller.current=music;
  const stopWatching=watchAppBackground({doc:document,win:window,app:nativeAndroidApp},music.setBackground);
  const stopListening=watchMenuAudioActivation(window,music.unlock);
  const onClick=event=>{
   const button=event.target?.closest?.('button');
   if(!event.isTrusted||!button||button.disabled||!button.closest('[data-orbital-screen]'))return;
   const kind=menuOrbitalButtonKind(button);
   if(kind)music.effect(kind);
  };
  window.addEventListener('click',onClick,true);
  return ()=>{
   controller.current=null;
   window.removeEventListener('click',onClick,true);
   stopListening();stopWatching();music.dispose();
  };
 },[]);
 useLayoutEffect(()=>controller.current?.sync(),[enabled,audio.music,audio.pauseMusicInBackground]);
}
