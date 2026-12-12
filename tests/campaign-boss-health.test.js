import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {campaignBossHealth,CAMPAIGN_BOSS_HP_MULTIPLIERS} from '../src/games/star-breaker/core/campaignBossHealth.js';
import {campaignBossContactDamage} from '../src/games/star-breaker/core/stageEconomyV77.js';
import {BOSS_ORDER,openingBossHealth,campaignPressure} from '../src/games/star-breaker/core/balance.js';
import {stageScale} from '../src/games/star-breaker/core/campaignV30.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};

test('all 500 stages keep red HP and rise by one uniform ratio with purple exactly fourfold',()=>{
 for(let stage=1;stage<=500;stage++)for(const [unlockAt,t] of [[null,60],[10,40],[0,90],[80,240]]){
  const red=campaignBossHealth(stage,1,unlockAt,t);
  assert.equal(red,Math.round(openingBossHealth(1,unlockAt,t)*stageScale(stage).hp*campaignPressure(stage).bossHp));
  for(let index=0;index<7;index++)assert.equal(campaignBossHealth(stage,index+1,unlockAt,t),Math.round(red*CAMPAIGN_BOSS_HP_MULTIPLIERS[index]));
  assert.equal(campaignBossHealth(stage,7,unlockAt,t),red*4);
 }
});
test('real spawns use the first red HP even if bosses appear later; dungeon and contact damage stay unchanged',()=>{
 for(const stage of [1,2,10,11,500]){
  const e=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:stage});
  e.recruitUnlockedAt=0;e.state.elapsedTime=40;
  for(let i=0;i<7;i++){
   e.spawnBoss();const x=e.enemies.at(-1);
   assert.equal(x.maxHp,campaignBossHealth(stage,i+1,0,40));
   assert.equal(x.colorId,BOSS_ORDER[i]);assert.equal(x.damage,campaignBossContactDamage(stage,x.colorId));
   e.state.elapsedTime+=30;
  }
  const next=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:stage});
  next.restore(e.snapshot());assert.equal(next.campaignRedBossMaxHp,e.enemies[0].maxHp);
 }
 const dungeon=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:1,campaignTrial:1,readOnlyPreview:true});
 dungeon.spawnBoss();assert.equal(dungeon.enemies.length,0);
});
