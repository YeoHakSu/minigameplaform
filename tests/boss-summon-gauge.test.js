import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {BOSS_INTERVAL} from '../src/games/star-breaker/core/balance.js';
import {finalThreatLevel} from '../src/games/star-breaker/core/finalThreatV90.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=()=>{const g=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:2});g.running=true;g.state.start();return g;};
test('an orange boss starts the yellow gauge on appearance, and a quick kill preserves partial progress',()=>{
 const g=make();g.bossSpawnCount=1;g.state.elapsedTime=60;g.spawnBoss();
 const boss=g.enemies.find(e=>e.isBoss);
 assert.equal(boss.colorId,'orange');
 const deadline=g.nextBossTime;assert.equal(deadline,60+BOSS_INTERVAL);
 g.state.elapsedTime=72;assert.equal(g.canQuickBoss,false);
 g.defeatEnemy(boss);
 assert.equal(g.nextBossTime,deadline);assert.equal(deadline-g.state.elapsedTime,18);
 assert.equal(g.canQuickBoss,false);assert.equal(g.quickBoss(),false);
 g.state.elapsedTime=deadline;assert.equal(g.quickBoss(),true);
 assert.equal(g.enemies.filter(e=>e.alive&&e.isBoss).at(-1).colorId,'yellow');
});
test('the gauge may fill during a long fight, but neither automatic nor timed spawning overlaps live bosses',()=>{
 for(const auto of [false,true]){
  const g=make();g.state.elapsedTime=60;g.spawnBoss();
  const boss=g.enemies.find(e=>e.isBoss),deadline=g.nextBossTime;
  g.state.elapsedTime=118;g.autoBossSummon=auto;g.update(.01);
  assert.equal(g.bossSpawnCount,1);assert.equal(g.quickBoss(),false);
  g.defeatEnemy(boss);
  assert.equal(g.nextBossTime,deadline);assert.equal(g.canQuickBoss,true);
  g.update(.01);assert.equal(g.bossSpawnCount,2);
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
