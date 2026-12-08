import assert from 'node:assert/strict';
import test from 'node:test';
import {afterAudioFade} from '../src/games/star-breaker/core/audioFadeV99.js';

test('audio output holds its running gain and reaches zero before cleanup',()=>{
 const events=[];
 const ctx={state:'running',currentTime:5,baseLatency:.008,outputLatency:.012};
 const gain={
  cancelAndHoldAtTime(t){events.push(['hold',t]);},
  linearRampToValueAtTime(v,t){events.push(['ramp',v,t]);},
 };
 let pending;
 const timer=afterAudioFade(ctx,gain,()=>events.push(['dispose']),(fn,ms)=>{pending=fn;events.push(['wait',ms]);return 3;});
 assert.equal(timer,3);
 assert.deepEqual(events,[['hold',5],['ramp',0,5.045],['wait',81]]);
 pending();
 assert.deepEqual(events.at(-1),['dispose']);
});

test('suspended audio cleans up without waiting on its frozen clock',()=>{
 let closed=false;
 afterAudioFade({state:'suspended'},null,()=>{closed=true;},()=>{assert.fail('should not schedule');});
 assert.equal(closed,true);
});
