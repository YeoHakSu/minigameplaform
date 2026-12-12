import test from 'node:test';
import assert from 'node:assert/strict';
import {createMenuMusicController,dungeonLaunchPcm,lobbyDeckEffectPcm,menuOrbitalButtonKind} from '../src/useMenuMusicV74.js';

test('only the lobby menu toggle uses the mechanical open and close; launch stays separate',()=>{
 const button=(name,expanded)=>({matches:s=>s.split(',').includes(name),getAttribute:()=>expanded});
 assert.equal(menuOrbitalButtonKind(button('.sr123-rail-switch','false')),'deck-open');
 assert.equal(menuOrbitalButtonKind(button('.sr123-rail-switch','true')),'deck-close');
 assert.equal(menuOrbitalButtonKind(button('.sr61-start')),'launch');
 assert.equal(menuOrbitalButtonKind(button('.sr77-dungeon-start')),'dungeon-launch');
 assert.equal(menuOrbitalButtonKind(button('[aria-pressed]')),'switch');
});

test('mechanical motion has isolated open/close tails with zero endpoints and headroom',()=>{
 for(const rate of [44100,48000]){
  const opening=lobbyDeckEffectPcm(rate),closing=lobbyDeckEffectPcm(rate,true);
  assert.equal(opening.length,Math.ceil(rate*.24));
  assert.ok(Math.abs(opening[0])<1e-6&&Math.abs(opening.at(-1))<1e-6);
  assert.ok(Math.abs(closing[0])<1e-6&&Math.abs(closing.at(-1))<1e-6);
  const peak=Math.max(...opening.map(Math.abs));
  assert.ok(peak>.12&&peak<1);
  assert.notDeepEqual(opening,closing);
 }
});

test('mechanical effect respects the live effect volume, cache, overlap limit and music-off tail',()=>{
 const events=[],buffers=[],timers=new Map();
 let nextId=0,suspends=0;
 const prefs={enabled:true,volume:0,effects:.5,pause:true};
 const ctx={state:'running',currentTime:1,sampleRate:44100,destination:{},
  createBuffer(_channels,length,rate){
   const pcm=new Float32Array(length),buffer={duration:length/rate,getChannelData:()=>pcm};
   buffers.push(buffer);return buffer;
  },
  createBufferSource(){return {connect(gain){this.volume=gain.gain.value;return gain},start(at){events.push({at,volume:this.volume})},disconnect(){}};},
  createGain(){return {gain:{value:0},connect(){},disconnect(){}};},
  suspend(){suspends++;this.state='suspended';return Promise.resolve()},
 };
 const gain={value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}};
 const score={master:{gain},pause(){}};
 const music=createMenuMusicController({createContext:()=>ctx,createScore:()=>score,readPreferences:()=>prefs,schedule(f,delay){timers.set(++nextId,{f,delay});return nextId},cancel:id=>timers.delete(id)});
 const tick=()=>{const [id,{f,delay}]=timers.entries().next().value;timers.delete(id);ctx.currentTime+=delay/1000;f();};
 music.effect('deck-open');music.effect('deck-close');
 assert.equal(events.length,1);assert.equal(events[0].volume,.17);
 tick();assert.equal(suspends,0);
 ctx.currentTime+=.11;
 prefs.effects=.25;music.effect('deck-open');
 assert.equal(events[1].volume,.085);assert.equal(buffers.length,1);
 prefs.effects=0;music.effect('deck-close');assert.equal(events.length,2);
 tick();assert.equal(suspends,0);
 tick();assert.equal(suspends,1);
});

test('launch cue finishes after the menu is hidden before its audio context suspends',()=>{
 const prefs={enabled:true,volume:.65,effects:.5,pause:true};
 const timers=new Map(), stops=[];
 let nextId=0, suspendedAt=null;
 const param=()=>({value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const ctx={state:'running',currentTime:1,destination:{},
  createOscillator(){return {frequency:param(),connect(){return {connect(){}}},start(){},stop(at){stops.push(at)}};},
  createGain(){return {gain:param(),connect(){},disconnect(){}};},
  suspend(){suspendedAt=this.currentTime;this.state='suspended';return Promise.resolve();},
 };
 const score={master:{gain:param()},pause(){},start(){},setVolume(){}};
 const music=createMenuMusicController({createContext:()=>ctx,createScore:()=>score,readPreferences:()=>prefs,
  schedule(f,delay){timers.set(++nextId,{f,delay});return nextId},cancel:id=>timers.delete(id)});
 const tick=()=>{const [id,{f,delay}]=timers.entries().next().value;timers.delete(id);ctx.currentTime+=delay/1000;f();};
 music.effect('launch');
 assert.equal(stops.length,3);
 prefs.enabled=false;music.sync();
 tick();assert.equal(suspendedAt,null);
 tick();assert.ok(suspendedAt>=Math.max(...stops));
});

test('dungeon launch is a single band-limited tail with silent edges and ample headroom',()=>{
 for(const rate of [44100,48000]){
  const pcm=dungeonLaunchPcm(rate);
  assert.equal(pcm.length,Math.ceil(rate*.23));
  assert.ok(Math.abs(pcm[0])<1e-6&&Math.abs(pcm.at(-1))<1e-6);
  const peak=Math.max(...pcm.map(Math.abs));
  const maxStep=Math.max(...pcm.slice(1).map((x,i)=>Math.abs(x-pcm[i])));
  assert.ok(peak>.25&&peak<.5);
  assert.ok(maxStep<.02);
 }
});

test('dungeon start ramps out its cue before menu suspension even with output latency',()=>{
 const prefs={enabled:true,volume:.65,effects:.7,pause:true};
 const timers=new Map(),starts=[];
 let nextId=0,suspendedAt=null;
 const param=()=>({value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}});
 const ctx={state:'running',currentTime:1,sampleRate:48000,baseLatency:.06,outputLatency:.024,destination:{},
  createBuffer(_channels,length,rate){const pcm=new Float32Array(length);return {duration:length/rate,getChannelData:()=>pcm};},
  createBufferSource(){return {connect(gain){return gain},start(at){starts.push(at)},disconnect(){}};},
  createGain(){return {gain:param(),connect(){},disconnect(){}};},
  suspend(){suspendedAt=this.currentTime;this.state='suspended';return Promise.resolve();},
 };
 const score={master:{gain:param()},pause(){},start(){},setVolume(){}};
 const music=createMenuMusicController({createContext:()=>ctx,createScore:()=>score,readPreferences:()=>prefs,
  schedule(f,delay){timers.set(++nextId,{f,delay});return nextId},cancel:id=>timers.delete(id)});
 const tick=()=>{const [id,{f,delay}]=timers.entries().next().value;timers.delete(id);ctx.currentTime+=delay/1000;f();};
 music.effect('dungeon-launch');music.effect('dungeon-launch');
 assert.deepEqual(starts,[1]);
 prefs.enabled=false;music.sync();
 tick();assert.equal(suspendedAt,null);
 tick();assert.ok(suspendedAt>=1+.23+.06+.024+.032);
});
