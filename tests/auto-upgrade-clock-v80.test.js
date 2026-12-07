import test from 'node:test';
import assert from 'node:assert/strict';
import {autoUpgradeIntervalMs,startAutoUpgradeClock} from '../src/games/star-breaker/core/autoUpgradeClockV80.js';

test('same 200ms baseline; actual allowed speed scales first delay and subsequent cadence',()=>{
 for(const speed of [.5,1,2,3,4,5]){
  let t=0,id,wait,calls=0;
  const clear=startAutoUpgradeClock({lastAttempt:null},()=>speed,()=>calls++,{
   now:()=>t,schedule:(fn,delay)=>{id=fn;wait=delay;return fn;},cancel:()=>{id=null;}
  });
  assert.equal(wait,Math.ceil(100/speed));t+=wait;id();
  assert.equal(calls,1);assert.equal(wait,Math.ceil(200/speed));
  clear();assert.equal(id,null);
 }
 assert.equal(autoUpgradeIntervalMs(123),200);
});

test('stalled app attempts once, never catches up; speed change retains elapsed-time accounting',()=>{
 let t=0,speed=1,job,delay,calls=0;
 const state={lastAttempt:null};
 const start=()=>startAutoUpgradeClock(state,()=>speed,()=>calls++,{
  now:()=>t,schedule:(fn,ms)=>{job=fn;delay=ms;return fn;},cancel:()=>{job=null;}
 });
 let stop=start();t=100;job();
 assert.equal(calls,1);
 t=120;stop();speed=5;stop=start();
 assert.equal(delay,20);
 t=540;job();
 assert.equal(calls,2);assert.equal(delay,40);
 stop();
});
