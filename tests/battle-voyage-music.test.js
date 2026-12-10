import test from 'node:test';
import assert from 'node:assert/strict';
import BattleVoyageMusic,{voyageCue} from '../src/games/star-breaker/core/BattleVoyageMusic.js';

test('battle arrangement departs, builds, breathes and pushes on a 16-bar loop',()=>{
 const [a,b,c,d]=[0,64,128,192].map(step=>voyageCue(step));
 assert.deepEqual([a.phase,b.phase,c.phase,d.phase],['departure','advance','breather','push']);
 assert.ok(a.drive<b.drive&&c.drive<b.drive&&d.drive>b.drive);
 assert.deepEqual(voyageCue(16*16),a);
 assert.ok(voyageCue(64,true).drive>b.drive);
 assert.ok(voyageCue(128,true).drive<b.drive);
});
test('score is scheduled against the real AudioContext clock, with gradual tempo changes',()=>{
 const cues=[];
 const instance={
  ctx:{state:'running',currentTime:1},status:()=>({boss:false}),running:true,step:63,next:.98,
  playVoyage(step,time,dt,cue){cues.push({step,time,dt,cue});},
 };
 BattleVoyageMusic.prototype.schedule.call(instance);
 assert.deepEqual(cues.map(x=>x.cue.phase),['departure','advance']);
 assert.ok(cues[1].dt<cues[0].dt && cues[1].dt>60/99/4);
 instance.ctx.state='suspended';instance.ctx.currentTime=2;
 BattleVoyageMusic.prototype.schedule.call(instance);
 assert.equal(cues.length,2);
});
