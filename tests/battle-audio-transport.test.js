import test from 'node:test';
import assert from 'node:assert/strict';
import {createBattleAudioTransport} from '../src/games/star-breaker/core/battleAudioTransport.js';
import {LoopedBattleTrack} from '../src/battleMusicTracksV175.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
const next=()=>new Promise(resolve=>setImmediate(resolve));

function setup(){
 const timers=new Map(),ops=[],calls=[];
 let id=0;
 const gain={
  cancelAndHoldAtTime:now=>ops.push(['hold',now]),
  linearRampToValueAtTime:(value,time)=>ops.push(['ramp',value,time]),
  setValueAtTime:(value,time)=>ops.push(['set',value,time]),
 };
 const ctx=Object.assign(new EventTarget(),{state:'running',currentTime:4,baseLatency:.01,outputLatency:.02,
  suspend(){calls.push('suspend');return new Promise(resolve=>{this.suspended=()=>{this.state='suspended';resolve();};});},
  resume(){calls.push('resume');return new Promise(resolve=>{this.resumed=()=>{this.state='running';resolve();};});},
 });
 const transport=createBattleAudioTransport(ctx,gain,{
  schedule(fn,delay){timers.set(++id,{fn,delay});return id;},
  cancel(key){timers.delete(key);},
 });
 const run=()=>{const [key,t]=timers.entries().next().value;timers.delete(key);t.fn();return t.delay;};
 return {transport,ctx,gain,timers,ops,calls,run};
}
test('background fades the mix and drains latency; a short switch reverses the fade without touching the context',()=>{
 const a=setup();
 a.transport.setPaused(true);a.transport.setPaused(true);
 assert.deepEqual(a.ops,[['hold',4],['ramp',0,4.045]]);
 assert.deepEqual(a.calls,[]);assert.equal(a.timers.size,1);
 assert.ok([...a.timers.values()][0].delay>=91);
 a.ctx.currentTime=4.024;
 a.transport.setPaused(false);a.transport.setPaused(false);
 assert.deepEqual(a.ops.slice(2),[['hold',4.024],['ramp',1,4.024+.045]]);
 assert.equal(a.timers.size,0);assert.deepEqual(a.calls,[]);
});
test('foreground waits for pending suspend and performs one resume before the fade-in',async()=>{
 const a=setup();
 a.transport.setPaused(true);a.run();
 a.transport.setPaused(false);a.transport.setPaused(false);
 assert.deepEqual(a.calls,['suspend']);assert.equal(a.ops.length,2);
 a.ctx.suspended();await next();
 assert.deepEqual(a.calls,['suspend','resume']);assert.equal(a.ops.length,2);
 a.ctx.resumed();await next();
 assert.deepEqual(a.ops.slice(2),[['hold',4],['ramp',1,4.045]]);
 a.transport.setPaused(true);assert.equal(a.timers.size,1);a.transport.dispose();assert.equal(a.timers.size,0);
});
test('battle background leaves the prerecorded loop connected and resumes no duplicate sources',()=>{
 const player=new LoopedBattleTrack({},1,.8,{});
 const source={stop(){assert.fail('active loop stopped during a background transition');}};
 player.source=source;player.running=true;player.offset=19;
 const calls=[];
 const engine=Object.assign(Object.create(GameEngine.prototype),{
  spaceMusic:player, audioContext:{state:'running'},battleAudioTransport:{setPaused:v=>calls.push(v)},
  running:true, musicMuted:false, musicInBackground:false, state:{gameOver:false},
 });
 engine.setMusicInBackground(true);engine.setMusicInBackground(false);engine.setMusicInBackground(false);
 assert.deepEqual(calls,[true,false]);assert.equal(engine.spaceMusic,player);
 assert.equal(player.source,source);assert.equal(player.offset,19);assert.equal(player.running,true);
});
