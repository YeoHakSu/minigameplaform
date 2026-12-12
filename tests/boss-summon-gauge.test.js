import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {BOSS_INTERVAL} from '../src/games/star-breaker/core/balance.js';
import {finalThreatLevel} from '../src/games/star-breaker/core/finalThreatV90.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=()=>{const g=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:2});g.running=true;g.state.start();return g;};
test('the yellow button is locked at zero during an orange fight and becomes immediately usable on defeat',()=>{
 for(const duration of [12,78]){
  const g=make();g.bossSpawnCount=1;g.state.elapsedTime=60;g.spawnBoss();
  const boss=g.enemies.find(e=>e.isBoss);assert.equal(boss.colorId,'orange');
  g.state.elapsedTime=60+duration;
  assert.equal(g.bossSummonGaugeSeconds,BOSS_INTERVAL);assert.equal(g.canQuickBoss,false);assert.equal(g.quickBoss(),false);
  g.defeatEnemy(boss);
  assert.equal(g.nextBossTime,60+duration+BOSS_INTERVAL);assert.equal(g.bossSummonGaugeSeconds,BOSS_INTERVAL);
  assert.equal(g.canQuickBoss,true);g.state.elapsedTime+=4;assert.equal(g.bossSummonGaugeSeconds,26);
  assert.equal(g.quickBoss(),true);assert.equal(g.enemies.find(e=>e.alive&&e.isBoss).colorId,'yellow');
 }
});
test('auto ON summons after a kill; OFF waits for the gauge; neither overlaps a live boss',()=>{
 for(const auto of [false,true]){
  const g=make();g.state.elapsedTime=60;g.spawnBoss();g.autoBossSummon=auto;
  const boss=g.enemies.find(e=>e.isBoss);g.state.elapsedTime=119;g.update(.01);assert.equal(g.bossSpawnCount,1);
  g.defeatEnemy(boss);g.update(.01);assert.equal(g.bossSpawnCount,auto?2:1);
  if(!auto){g.state.elapsedTime=g.nextBossTime;g.update(.01);assert.equal(g.bossSpawnCount,2);}
 }
});
test('defeating the last boss does not reset the final-threat clock',()=>{
 const g=make();g.state.elapsedTime=240;g.bossSpawnCount=6;g.bossKills=6;g.spawnBoss();
 const scheduled=g.nextBossTime;
 g.state.elapsedTime=280;
 const level=finalThreatLevel({elapsedTime:g.state.elapsedTime,nextBossTime:g.nextBossTime,bossSpawnCount:g.bossSpawnCount});
 g.defeatEnemy(g.enemies.find(e=>e.isBoss));
 assert.ok(g.campaignWon);
 assert.equal(g.nextBossTime,scheduled);assert.equal(finalThreatLevel({elapsedTime:g.state.elapsedTime,nextBossTime:g.nextBossTime,bossSpawnCount:g.bossSpawnCount}),level);
});
test('first red boss waits for a full gauge only while auto summon is OFF',()=>{
 for(const stage of [1,2,100]){
  const g=make();g.campaignStage=stage;
  const readyAt=g.nextBossTime;
  for(const time of [0,readyAt/2,readyAt-.05]){
   g.state.elapsedTime=time;g.update(.01);
   assert.ok(g.bossSummonGaugeSeconds>0);assert.equal(g.canQuickBoss,true);
   assert.equal(g.bossSpawnCount,0);
  }
  g.state.elapsedTime=readyAt;g.update(.01);
  assert.equal(g.bossSpawnCount,1);assert.equal(g.enemies.find(e=>e.alive&&e.isBoss).colorId,'red');
 }
});
test('auto summon calls red immediately at start or when enabled halfway through the gauge',()=>{
 for(const time of [0,14]){
  const g=make();g.state.elapsedTime=time;
  g.autoBossSummon=true;
  g.update(.01);
  const living=()=>g.enemies.filter(e=>e.alive&&e.isBoss);
  assert.equal(g.bossSpawnCount,1);
  assert.deepEqual(living().map(b=>b.colorId),['red']);
  g.update(.01);
  assert.equal(g.bossSpawnCount,1);
 }
});

test('an explicit instant summon may call the first red boss before the gauge fills',()=>{
 for(const auto of [false,true]){
  const g=make();g.autoBossSummon=auto;
  g.state.elapsedTime=40;assert.ok(g.bossSummonGaugeSeconds>0);
  assert.equal(g.quickBoss(),true);
  assert.equal(g.enemies.find(e=>e.alive&&e.isBoss).colorId,'red');
  assert.equal(g.quickBoss(),false);
 }
});
