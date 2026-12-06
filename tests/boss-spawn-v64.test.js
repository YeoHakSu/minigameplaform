import test from 'node:test';
import assert from 'node:assert/strict';
import Enemy,{fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';
import {bossSideSpawn} from '../src/games/star-breaker/core/bossSpawnV64.js';
import {bossEdgePosition} from '../src/games/star-breaker/core/bossEdgeV61.js';
test('boss begins fully offscreen, at exactly three or nine o’clock, and immediately curves in one of four directions',()=>{
 for(const [width,height] of [[320,480],[390,580],[844,320]]){
  const origin={x:width/2,y:height/2,radius:18};
  const combos=[];
  for(const side of [.1,.9])for(const turn of [.1,.9]){
   const p=bossSideSpawn(origin,width,52,side,turn);
   const enemy=Object.assign(new Enemy(p.x,p.y,'boss'),{radius:52,isBoss:true,spiralDirection:p.spiralDirection,speed:38});
   assert.ok(bossEdgePosition(enemy,width,height));
   assert.ok(Math.abs(origin.x-enemy.x)>width/2+52);
   assert.equal(origin.y,enemy.y);
   fitBossOrbit(enemy,origin);enemy.update(.1,origin);
   const dy=Math.sign(enemy.y-origin.y);
   assert.equal(dy,Math.sign(p.x-origin.x)*p.spiralDirection);
   combos.push(Math.sign(p.x-origin.x)+':'+dy);
  }
  assert.equal(new Set(combos).size,4);
 }
});
