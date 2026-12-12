import assert from 'node:assert/strict';
import test from 'node:test';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {normalizeBattleNumberDisplay,battleNumberDisplayText} from '../src/battleNumberDisplay.js';
const make=opts=>{
 globalThis.window??={addEventListener(){},removeEventListener(){}};
 return new GameEngine({width:960,height:1200,getContext:()=>({})},{campaignStage:3,battleNumberDisplay:opts});
};
function exercise(g){
 g.running=true;g.state.start();g.state.elapsedTime=60;g.spawnBoss();
 const boss=g.enemies.at(-1);
 boss.hp-=3;g.recordDamage(boss,boss.hp+3,0,'core');
 g.defeatEnemy(boss);
 return [g.damageStats.core,g.bestHitDamage,g.gold,g.bossKills];
}
test('display defaults on and supports two independent modes without modifying settlement',()=>{
 assert.deepEqual(normalizeBattleNumberDisplay({}),{gold:true,damage:true});
 const all=make();
 const totals=exercise(all);
 assert.ok(all.goldEffects.length&&all.damageEffects.length);
 for(const [gold,damage] of [[true,false],[false,true],[false,false]]){
  const g=make({gold,damage});
  assert.deepEqual(exercise(g),totals);
  assert.equal(Boolean(g.goldEffects.length),gold);
  assert.equal(Boolean(g.damageEffects.length),damage);
 }
 all.setBattleNumberDisplay({gold:false,damage:true});
 assert.equal(all.goldEffects.length,0);
 assert.ok(all.damageEffects.length);
 all.setBattleNumberDisplay({gold:false,damage:false});
 assert.equal(all.damageEffects.length,0);
});
test('battle display controls have short labels in all eight languages',()=>{
 for(const locale of ['ko','en','ja','zh-CN','es','fr','de','pt']){
  const text=battleNumberDisplayText(locale);
  assert.equal(text.length,3);
  assert.equal(new Set(text).size,3);
  if(locale!=='ko')assert.doesNotMatch(text.join(' '),/[가-힣]/);
 }
});
