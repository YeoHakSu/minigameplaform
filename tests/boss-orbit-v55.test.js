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
test('V60 a resized saved boss retains path progress and rooting preserves position',()=>{
 const target={x:180,y:390,radius:17},boss=Object.assign(new Enemy(-60,390,'boss'),{isBoss:true,radius:52,speed:70,spiralDirection:-1});
 fitBossOrbit(boss,target,360,780);boss.update(2,target);
 const original=[boss.x-target.x,boss.y-target.y,boss.orbitTurn];
 boss.x+=200;target.x+=200;fitBossOrbit(boss,target,760,780);
 assert.ok(Math.abs(boss.x-target.x-original[0])<1e-9);
 assert.equal(boss.y-target.y,original[1]);assert.equal(boss.orbitTurn,original[2]);
 boss.addStatusEffect({id:'root',duration:1});const pos=[boss.x,boss.y];boss.update(.5,target);
 assert.deepEqual([boss.x,boss.y],pos);
 const legacy=Object.assign(new Enemy(target.x+150,target.y,'boss'),{isBoss:true,radius:52,orbitPhase:'slow',orbitTurn:Math.PI,spiralDirection:-1});
 fitBossOrbit(legacy,target,760,780);assert.deepEqual([legacy.x,legacy.y],[target.x+150,target.y]);
 legacy.update(.05,target);assert.ok(Math.hypot(legacy.x-target.x,legacy.y-target.y)<150&&legacy.y<target.y);
});
