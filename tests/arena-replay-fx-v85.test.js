import assert from 'node:assert/strict';
import test from 'node:test';
import {ARENA_ORBIT_TURNS,ARENA_SECONDS,arenaPositions,simulateArena} from '../src/arenaSimulationV72.js';
import {ARENA_REPLAY_IMPACT_TAIL,buildArenaReplayFx,sampleArenaReplayFx} from '../src/arenaReplayFxV85.js';

const orbitPeriod=ARENA_SECONDS/ARENA_ORBIT_TURNS;
const at=(time,hp1=100,hp2=100,shots=[])=>{
 const {first,second}=arenaPositions(time);
 return {time,first:{...first,hp:hp1,maxHp:100},second:{...second,hp:hp2,maxHp:100},shots};
};

test('travel advances along the existing endpoints rather than drawing the whole line',()=>{
 const start=.05, from=arenaPositions(start).first, to=arenaPositions(start+.4).second;
 const frames=[at(0),at(.1,100,100,[{side:'first',from,to,damage:6,modules:[]}]),at(.5,100,94)];
 const fx=buildArenaReplayFx(frames,{orbitPeriod});
 assert.ok(Math.abs(fx.shots[0].start-start)<.0001);
 assert.equal(sampleArenaReplayFx(fx,.04).missiles.length,0);
 const early=sampleArenaReplayFx(fx,.09).missiles[0], late=sampleArenaReplayFx(fx,.4).missiles[0];
 assert.ok((late.x-early.x)*(to.x-from.x)+(late.y-early.y)*(to.y-from.y)>0&&early.t<late.t);
 assert.ok(Math.hypot(early.x-late.x,early.y-late.y)>.6);
 assert.equal(sampleArenaReplayFx(fx,.46).missiles.length,0);
});

test('multi-shot trails stay distinct and excessive mounted counts are visually capped',()=>{
 const {first,second}=arenaPositions(0);
 const frames=[at(0),at(.1,100,100,[{side:'first',from:first,to:second,damage:6,modules:['red']},{side:'second',from:second,to:first,damage:6,modules:[]}])];
 const fx=buildArenaReplayFx(frames,{orbitPeriod,resolveLaneCount:shot=>shot.side==='first'?7:1});
 const missiles=sampleArenaReplayFx(fx,.2).missiles;
 const friendly=missiles.filter(m=>m.side==='first');
 assert.equal(friendly.length,3);
 assert.ok(Math.hypot(friendly[0].x-friendly[1].x,friendly[0].y-friendly[1].y)>.06);
 assert.ok(Math.hypot(friendly[1].x-friendly[2].x,friendly[1].y-friendly[2].y)>.06);
 assert.equal(missiles.filter(m=>m.side==='second').length,1);
});

test('impact appears in the first HP-decrease frame and never on a miss or heal',()=>{
 const {first,second}=arenaPositions(0);
 const frames=[at(0),at(.1,100,100,[{side:'first',from:first,to:second,damage:0}]),at(.4),at(.5,100,94),at(.6,100,95)];
 const fx=buildArenaReplayFx(frames,{orbitPeriod});
 assert.equal(sampleArenaReplayFx(fx,.499).flashes.length,0);
 const [flash]=sampleArenaReplayFx(fx,.5).flashes;
 assert.equal(flash.side,'first');
 assert.equal(flash.damage,6);
 assert.equal(flash.t,0);
 assert.equal(sampleArenaReplayFx(fx,.6).flashes.length,1);
 assert.equal(sampleArenaReplayFx(fx,.5+ARENA_REPLAY_IMPACT_TAIL+.01).flashes.length,0);
});

test('FX consume a generated practice result without mutating positions, HP, or outcome',()=>{
 const durable={campaign:{permanent:{maxHp:100}}};
 const result=simulateArena(durable,durable);
 const original=JSON.stringify(result);
 const fx=buildArenaReplayFx(result.frames,{orbitPeriod});
 for(let t=0;t<=result.elapsed;t+=.05) sampleArenaReplayFx(fx,t);
 assert.deepEqual(new Set(fx.shots.map(s=>s.side)),new Set(['first','second']));
 assert.ok(fx.impacts.length>0);
 assert.equal(JSON.stringify(result),original);
 assert.equal(result.elapsed,30);
});
