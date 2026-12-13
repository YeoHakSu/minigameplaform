import {loadBattleMusic} from './battleMusicTracksV175.js';
import {loadProjectileSfx} from './projectileSfxV149.js';

const createBrowserContext=()=>{
 const AudioContext=globalThis.window?.AudioContext??globalThis.window?.webkitAudioContext;
 return AudioContext?new AudioContext():null;
};

// Called inside the trusted Start tap. The shutter can run while Android
// resumes the context and decodes both assets; no audio sources start here.
export function warmDungeonBattleAudio(prefs,{
 createContext=createBrowserContext,loadMusic=loadBattleMusic,loadEffect=loadProjectileSfx,
 schedule=setTimeout,cancel=clearTimeout
}={}){
 if(!(prefs?.music>0)&&!(prefs?.effects>0))return null;
 let context;
 try{context=createContext();}catch{return null;}
 if(!context)return null;
 const discard=()=>{
  cancel(timer);
  const unused=context;context=null;
  if(unused?.state!=='closed'&&unused){try{void Promise.resolve(unused.close()).catch(()=>{});}catch{}}
 };
 const timer=schedule(discard,8000);
 try{if(context.state!=='running')void Promise.resolve(context.resume()).catch(()=>{});}catch{}
 if(prefs.music>0)void loadMusic(context,prefs.battleMusic);
 if(prefs.effects>0)void loadEffect(context,prefs.projectileSfx);
 return {
  take(){cancel(timer);const ready=context;context=null;return ready?.state==='closed'?null:ready;},
  discard,
 };
}
