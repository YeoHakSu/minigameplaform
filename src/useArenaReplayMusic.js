import {useEffect,useRef} from 'react';
import GameEngine from './games/star-breaker/core/GameEngine.js';
import {nativeAndroidApp,watchAppBackground} from './androidLifecycle.js';

export const ARENA_AUDIO_HANDOFF_MS=140;
export const arenaCombatScene=({pveBattle,match})=>pveBattle?'pve':match?'pvp':null;

// A PvP match is a replay, not a second simulation. Use only the existing
// battle audio engine so it honors the same track, volume, fade and lifecycle.
export function useArenaReplayMusic(playing,audio={}){
 const prefs=useRef(audio),source=useRef(null);
 prefs.current=audio;
 useEffect(()=>{
  if(!playing)return;
  let engine=null,background=document.hidden;
  const hide=watchAppBackground({doc:document,win:window,app:nativeAndroidApp,nativeAudioBlur:true},value=>{
   background=value;engine?.setMusicInBackground(value&&prefs.current.pauseMusicInBackground!==false);
  });
  const timer=setTimeout(()=>{
   const a=prefs.current;
   engine=new GameEngine({width:640,height:640,getContext:()=>null},{readOnlyPreview:true});
   source.current=engine;
   engine.setAudioVolume('music',a.music??.65);
   engine.setAudioVolume('effects',a.effects??.7);
   engine.setBattleMusicTrack(a.battleMusic);
   engine.running=true;
   engine.setMusicInBackground(background&&a.pauseMusicInBackground!==false);
   engine.initAudio();engine.startBackgroundMusic();
  },ARENA_AUDIO_HANDOFF_MS);
  return ()=>{clearTimeout(timer);hide();source.current=null;engine?.destroy();};
 },[playing]);
 useEffect(()=>{
  source.current?.setAudioVolume('music',audio.music??.65);
  source.current?.setBattleMusicTrack(audio.battleMusic);
 },[audio.music,audio.battleMusic]);
}
