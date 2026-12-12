import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {BOSS_INTERVAL} from '../src/games/star-breaker/core/balance.js';
import {finalThreatLevel} from '../src/games/star-breaker/core/finalThreatV90.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=()=>{const g=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:2});g.running=true;g.state.start();return g;};
test('long and short boss fights both reset next gauge, without locking manual summon',()=>{
 for(const duration of [2,95]){
  const g=make();g.state.elapsedTime=60;g.spawnBoss();
  const boss=g.enemies.find(e=>e.isBoss);
  g.state.elapsedTime+=duration;
  g.defeatEnemy(boss);
  assert.equal(g.nextBossTime,g.state.elapsedTime+BOSS_INTERVAL);
  assert.equal(g.canQuickBoss,true);
  assert.equal(g.quickBoss(),true);
  assert.equal(g.bossSpawnCount,2);
 }
});
test('with auto-summon OFF, timed spawning waits after the kill; auto ON still summons immediately',()=>{
 for(const auto of [false,true]){
  const g=make();g.state.elapsedTime=60;g.spawnBoss();
  g.state.elapsedTime=118;
  g.defeatEnemy(g.enemies.find(e=>e.isBoss));
  g.autoBossSummon=auto;
  g.update(.01);
  assert.equal(g.bossSpawnCount,auto?2:1);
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
