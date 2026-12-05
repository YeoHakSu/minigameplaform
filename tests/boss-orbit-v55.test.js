import test from 'node:test';
import assert from 'node:assert/strict';
import Enemy,{fitBossOrbit,predictBossIntercept} from '../src/games/star-breaker/entities/Enemy.js';
import {SLOW_ZONE_RADIUS} from '../src/games/star-breaker/core/recruitQueue.js';
const angle=(b,o)=>Math.atan2(b.y-o.y,b.x-o.x),radius=(b,o)=>Math.hypot(b.x-o.x,b.y-o.y);
const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function encounter(width,height,direction=1,theta=.46){
 const o={x:width/2,y:height/2,radius:17},spawn=Math.min((o.x+60)/Math.abs(Math.cos(theta)),(o.y+60)/Math.abs(Math.sin(theta)));
 const b=Object.assign(new Enemy(o.x+Math.cos(theta)*spawn,o.y+Math.sin(theta)*spawn,'boss'),{isBoss:true,radius:52,speed:70,spiralDirection:direction});
 fitBossOrbit(b,o,width,height);return {b,o};
}
test('V55 outer and slow tracks are true circles, two turns each before contact',()=>{
 for(const [w,h] of [[360,780],[780,360],[960,1200],[244,620]])for(const dir of [-1,1]){
  const {b,o}=encounter(w,h,dir),runs={outer:{sum:0,n:0},slow:{sum:0,n:0}};let entered=false;
  for(let i=0;i<20000&&b.orbitPhase!=='done';i++){
   const before=b.orbitPhase,r0=radius(b,o),a0=angle(b,o);b.update(1/120,o);
   const r=radius(b,o),inside=Math.abs(b.x-o.x)+b.radius<=w/2+1e-7&&Math.abs(b.y-o.y)+b.radius<=h/2+1e-7;
   if(entered)assert.ok(inside,'returned outside after full entry');entered||=inside;
   if(b.orbitPhase!=='done')assert.ok(r>=b.radius+o.radius);
   if(b.orbitPhase===before&&runs[before]){const run=runs[before];assert.ok(Math.abs(r-r0)<1e-8);run.r=r;run.sum+=dir*diff(angle(b,o),a0);run.n++;}
  }
  assert.ok(entered);assert.equal(b.orbitPhase,'done');assert.ok(radius(b,o)<b.radius+o.radius);
  for(const run of Object.values(runs))assert.ok(Math.abs(run.sum-4*Math.PI)<.045);
  assert.ok(runs.outer.r>runs.slow.r&&runs.slow.r<SLOW_ZONE_RADIUS);
  assert.ok(Math.abs((runs.outer.sum/runs.outer.n)/(runs.slow.sum/runs.slow.n)-2)<1e-7);
  if(Math.min(w,h)>600)assert.ok(runs.outer.r>SLOW_ZONE_RADIUS);
 }
});
test('V55 resize preserves orbit progress and angle; rooted boss remains still',()=>{
 const {b,o}=encounter(960,1200);
 while(b.orbitPhase!=='outer'||b.orbitTurn<1)b.update(1/120,o);
 const a=angle(b,o),t=b.orbitTurn;
 b.x+=160-o.x;o.x=160;b.y+=360-o.y;o.y=360;fitBossOrbit(b,o,320,720);
 assert.equal(b.orbitPhase,'outer');assert.equal(b.orbitTurn,t);assert.ok(Math.abs(diff(angle(b,o),a))<1e-9);
 assert.ok(radius(b,o)+b.radius<=o.x);
 const p=[b.x,b.y];b.addStatusEffect({id:'root',duration:1});b.update(.5,o);assert.deepEqual([b.x,b.y],p);assert.equal(b.orbitTurn,t);
});
test('V55 boss aim predicts the slow circle without mutating target',()=>{
 const {b,o}=encounter(960,1200,-1);
 while(b.orbitPhase!=='slow')b.update(1/120,o);
 const t=b.orbitTurn,aim=predictBossIntercept(b,o,520),arrival=Math.hypot(aim.x-o.x,aim.y-o.y)/520;
 assert.equal(b.orbitTurn,t);b.update(arrival,o);assert.ok(Math.hypot(b.x-aim.x,b.y-aim.y)<.1);
});
