import test from 'node:test';
import assert from 'node:assert/strict';
import Enemy,{fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';
const ang=(b,o)=>Math.atan2(b.y-o.y,b.x-o.x);
const rad=(b,o)=>Math.hypot(b.x-o.x,b.y-o.y);
const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
test('V60 continuous inward spiral allows actual clipping and has no heading kinks',()=>{
 let recropped=false;
 for(const [w,h] of [[244,620],[360,780],[780,360],[960,1200]])for(const d of [-1,1])for(let k=0;k<16;k++){
  const o={x:w/2,y:h/2,radius:17},a=k*Math.PI/8,r=Math.min((w/2+60)/Math.max(.00001,Math.abs(Math.cos(a))),(h/2+60)/Math.max(.00001,Math.abs(Math.sin(a))));
  const b=Object.assign(new Enemy(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r,'boss'),{isBoss:true,radius:52,speed:70,spiralDirection:d});fitBossOrbit(b,o,w,h);
  let total=0,visible=false,lastHeading=null;
  for(let i=0;i<10000&&b.orbitPhase!=='done';i++){
   const [x,y]=[b.x,b.y],r0=rad(b,o),a0=ang(b,o);b.update(1/60,o);
   const r=rad(b,o),a=ang(b,o),step=d*diff(a,a0);assert.ok(r<r0&&step>0);total+=step;
   const heading=Math.atan2(b.y-y,b.x-x);
   if(lastHeading!=null&&b.orbitPhase!=='done')assert.ok(Math.abs(diff(heading,lastHeading))<.075,'unexpected heading kink');
   lastHeading=heading;
   const inside=Math.abs(b.x-o.x)+b.radius<=w/2&&Math.abs(b.y-o.y)+b.radius<=h/2;
   if(visible&&!inside)recropped=true;visible||=inside;
  }
  assert.ok(visible);assert.equal(b.orbitPhase,'done');assert.ok(Math.abs(total-(16/3)*Math.PI)<1e-7);assert.ok(rad(b,o)<=b.radius+o.radius);
 }
 assert.ok(recropped,'arena geometry must not artificially bend the path');
});
