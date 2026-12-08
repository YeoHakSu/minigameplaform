import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=config=>{
 const e=new GameEngine({width:360,height:780,getContext:()=>({})},config);
 e.running=true;e.state.start();e.nextBossTime=Infinity;e.spawnTimer=-500;
 return e;
};
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('1-1 Lv3 keeps producing after surpassing the previous limit, including after resume',()=>{
 const e=make({campaignStage:1});e.shopLevels.goldRate=3;
 for(let i=0;i<1000;i++)e.update(.1);
 approx(e.gold,30);assert.equal(e.getShop().find(v=>v.id==='goldRate').value,'0.3/s');
 const save=JSON.parse(JSON.stringify(e.snapshot()));save.starterPassiveGold=30;
 const resumed=make({campaignStage:1});resumed.restore(save);resumed.nextBossTime=Infinity;
 for(let i=0;i<100;i++)resumed.update(.1);
 approx(resumed.gold,33);approx(resumed.goldRate,.3);
 resumed.pause();resumed.update(10);approx(resumed.gold,33);
});
test('three gold levels keep their rates in regular 1-2 and dungeon modes',()=>{
 for(const config of [{campaignStage:2},{campaignTrial:1}]){
  const e=make(config);
  assert.equal(e.goldRate,0);e.shopLevels.goldRate=3;approx(e.goldRate,.3);
 }
});
