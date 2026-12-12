import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {campaignBossHealth} from '../src/games/star-breaker/core/campaignBossHealth.js';
import {campaignBossContactDamage} from '../src/games/star-breaker/core/stageEconomyV77.js';
import {BOSS_ORDER} from '../src/games/star-breaker/core/balance.js';

test('chapter one keeps first boss and approximately halves every color bonus at all opening phases',()=>{
 for(let stage=1;stage<=10;stage++)for(const [unlockAt,t] of [[null,60],[10,40],[0,90],[80,240]]){
  const red=campaignBossHealth(stage,1,unlockAt,t);
  assert.equal(red,campaignBossHealth(stage,1,unlockAt,t,{tuneEarly:false}));
  for(let color=2;color<=7;color++){
   const initial=campaignBossHealth(stage,color,unlockAt,t,{tuneEarly:false});
   const current=campaignBossHealth(stage,color,unlockAt,t);
   assert.ok(Math.abs(current-(red+(initial-red)/2))<=1);
   assert.ok(current<initial);
  }
 }
});
test('engine spawns the exact table values; damage, later chapters and dungeon paths retain their own rules',()=>{
 for(const stage of [1,2,10,11,500]){
  const e=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:stage,readOnlyPreview:true});
  e.recruitUnlockedAt=0;e.state.elapsedTime=90;
  for(let i=0;i<7;i++){
   e.spawnBoss();const x=e.enemies.at(-1);
   assert.equal(x.maxHp,campaignBossHealth(stage,i+1,0,90));
   assert.equal(x.colorId,BOSS_ORDER[i]);assert.equal(x.damage,campaignBossContactDamage(stage,x.colorId));
   if(stage>10)assert.equal(x.maxHp,campaignBossHealth(stage,i+1,0,90,{tuneEarly:false}));
  }
 }
 const dungeon=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:1,campaignTrial:1,readOnlyPreview:true});
 dungeon.spawnBoss();
 assert.equal(dungeon.enemies.length,0);
});
