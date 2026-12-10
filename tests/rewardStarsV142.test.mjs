import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeRewardStars,rewardStarCount,rewardFlight,rewardPoint,REWARD_GATHER_MS} from '../src/rewardStarsV142.js';
const stars=makeRewardStars(),hour=3600000;
test('visual density grows with actual banked time and stops at the 24-hour model',()=>{
 assert.deepEqual([0,1,4,8,15,24,48].map(x=>rewardStarCount(x*hour)),[0,77,185,311,509,765,765]);
 for(let h=1;h<=48;h++)assert.ok(rewardStarCount(h*hour)>=rewardStarCount((h-1)*hour));
 for(const n of [77,185,311,509,765]){
  assert.equal(stars.slice(0,n).filter(s=>s.blue).length,Math.round(n*.3));
  assert.equal(stars.slice(0,n).filter(s=>s.small).length,Math.round(n/3));
 }
 assert.ok(stars.slice(0,77).some(s=>s.y<.16)&&stars.slice(0,77).some(s=>s.y>.9));
});
test('staggered stars take near-straight paths and all finish before receipt',()=>{
 const durations=stars.map(s=>rewardFlight(s,900));
 assert.ok(Math.max(...durations.map(s=>s.delay))>750);
 assert.ok(Math.min(...durations.map(s=>s.duration))<1100&&Math.max(...durations.map(s=>s.duration))>1510);
 assert.ok(durations.every(s=>s.delay+s.duration<REWARD_GATHER_MS));
 let straight=0;
 for(const s of stars){
  const x=300,y=530,tx=25,ty=135;
  assert.deepEqual(rewardPoint(s,x,y,tx,ty,0),[x,y]);
  const end=rewardPoint(s,x,y,tx,ty,1);assert.ok(Math.hypot(end[0]-tx,end[1]-ty)<1e-8);
  const [a,b]=rewardPoint(s,x,y,tx,ty,.5);
  const drift=Math.abs((a-tx)*(y-ty)-(b-ty)*(x-tx))/Math.hypot(x-tx,y-ty);
  assert.ok(drift<=4.0001);if(drift<1e-8)straight++;
 }
 assert.ok(straight>525);
});
