import assert from 'node:assert/strict';
import test from 'node:test';
import {createMenuMusicController,watchMenuAudioActivation} from '../src/useMenuMusicV74.js';

const next=async()=>{await Promise.resolve();await Promise.resolve();};
function fixture(initial={}){
 const prefs={enabled:true,volume:.65,pause:true,...initial};
 let n=0, unlock=false, context;
 const createContext=()=>{
  n++;
  return context={
   state:'suspended',currentTime:5,resume(){if(unlock)this.state='running';return Promise.resolve();},
   suspend(){this.state='suspended';return Promise.resolve();},close(){this.state='closed';return Promise.resolve();},
  };
 };
 const score={master:{gain:{cancelScheduledValues(){},setValueAtTime(v){score.gain=v}}},
  setVolume(v){this.gain=v;},start(){this.running=true;},pause(){this.running=false;},stop(){this.stopped=true;this.pause();},};
 const music=createMenuMusicController({createContext,createScore:()=>score,readPreferences:()=>prefs});
 return {prefs,score,music,tap(){unlock=true;music.unlock();},get context(){return context;},get count(){return n;}};
}

test('touch pointerup, mouse pointerdown and keyboard qualify; untrusted events do not; all listeners removed',()=>{
 const watched=new Map(), win={
  addEventListener(name,cb,capture){assert.equal(capture,true);watched.set(name,cb);},
  removeEventListener(name,cb,capture){assert.equal(watched.get(name),cb);assert.equal(capture,true);watched.delete(name);},
 };
 let count=0;
 const dispose=watchMenuAudioActivation(win,()=>count++);
 const fire=(type,pointerType,isTrusted=true)=>watched.get(type)({type,pointerType,isTrusted});
 fire('pointerdown','touch');fire('pointerup','mouse');fire('pointerup','touch',false);assert.equal(count,0);
 fire('pointerup','touch');fire('pointerdown','mouse');fire('keydown');fire('click');assert.equal(count,4);
 dispose();assert.equal(watched.size,0);
});
test('a gesture before menu readiness/battle return unlocks later playback without leaking outside menu',async()=>{
 const f=fixture({enabled:false});
 f.music.sync();assert.equal(f.count,0);
 f.tap();await next();assert.equal(f.score.running,false);assert.equal(f.context.state,'suspended');
 f.prefs.enabled=true;f.music.sync();await next();
 assert.equal(f.score.running,true);assert.equal(f.score.gain,.65);
 f.prefs.enabled=false;f.music.sync();assert.equal(f.score.running,false);assert.equal(f.score.gain,0);
 f.prefs.enabled=true;f.music.sync();await next();assert.equal(f.score.running,true);assert.equal(f.count,1);
});
test('foreground restores score, mute never starts it, and dispose closes context',async()=>{
 const f=fixture();
 f.tap();await next();
 f.music.setBackground(true);assert.equal(f.score.running,false);
 f.music.setBackground(false);await next();assert.equal(f.score.running,true);
 f.prefs.pause=false;f.music.setBackground(true);assert.equal(f.score.running,true);
 f.prefs.volume=0;f.music.sync();assert.equal(f.score.gain,0);
 f.tap();await next();assert.equal(f.score.running,false);
 f.prefs.volume=.3;f.music.sync();await next();assert.equal(f.score.gain,.3);
 f.music.dispose();assert.equal(f.score.stopped,true);assert.equal(f.context.state,'closed');
});
