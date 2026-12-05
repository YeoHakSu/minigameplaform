import test from 'node:test';
import assert from 'node:assert/strict';
import Enemy,{fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';

const TAU=2*Math.PI;
const shortest=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

test('V57 boss spirals from its first update, stays in frame after entering, and keeps both two-lap stages',()=>{
 for(const [width,height] of [[244,620],[360,780],[780,360],[960,1200]])for(const direction of [-1,1])for(let k=0;k<16;k++){
  const target={x:width/2,y:height/2,radius:17};
  const angle=k*TAU/16;
  const spawn=Math.min((width/2+60)/Math.max(.00001,Math.abs(Math.cos(angle))),(height/2+60)/Math.max(.00001,Math.abs(Math.sin(angle))));
  const boss=new Enemy(target.x+Math.cos(angle)*spawn,target.y+Math.sin(angle)*spawn,'boss');
  Object.assign(boss,{isBoss:true,radius:52,speed:70,spiralDirection:direction});
  fitBossOrbit(boss,target,width,height);
  const radius=()=>Math.hypot(boss.x-target.x,boss.y-target.y);
  const heading=()=>Math.atan2(boss.y-target.y,boss.x-target.x);
  let prevA=heading(),prevR=radius(),visible=false;
  const turns={outer:0,slow:0};
  for(let i=0;i<30000&&boss.orbitPhase!=='done';i++){
   const was=boss.orbitPhase??'entry';boss.update(1/60,target);
   const a=heading(),r=radius(),da=direction*shortest(a,prevA);
   assert.ok(r<=prevR+1e-9);
   assert.ok(da>0,`no angular motion in ${was} at step ${i}`);
   if(i===0){assert.equal(was,'entry');assert.ok(r<prevR);}
   if(was===boss.orbitPhase&&Object.hasOwn(turns,was))turns[was]+=da;
   const fullyInside=boss.x-boss.radius>=-1e-7&&boss.y-boss.radius>=-1e-7&&boss.x+boss.radius<=width+1e-7&&boss.y+boss.radius<=height+1e-7;
   if(visible)assert.ok(fullyInside,[width,height,direction,k,i,was,boss.orbitPhase,boss.x,boss.y,r,boss.orbitFit,boss.orbitHull].join(","));
   visible ||= fullyInside;
   prevA=a;prevR=r;
  }
  assert.ok(visible);assert.equal(boss.orbitPhase,'done');
  assert.ok(radius()<boss.radius+target.radius);
  for(const v of Object.values(turns))assert.ok(Math.abs(v-2*TAU)<.075);
 }
});
