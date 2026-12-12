import test from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {campaignBossHealth,CAMPAIGN_BOSS_HP_MULTIPLIERS} from '../src/games/star-breaker/core/campaignBossHealth.js';
import {campaignBossContactDamage} from '../src/games/star-breaker/core/stageEconomyV77.js';
import {BOSS_ORDER,campaignPressure} from '../src/games/star-breaker/core/balance.js';
import {stageScale} from '../src/games/star-breaker/core/campaignV30.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};

test('all 500 stages keep red HP and rise by one uniform ratio with purple exactly fourfold',()=>{
 const grid=[];
 for(let stage=1;stage<=500;stage++){
  const red=campaignBossHealth(stage,1);
  assert.equal(red,Math.round(50*stageScale(stage).hp*campaignPressure(stage).bossHp));
  grid.push(BOSS_ORDER.map((_,i)=>campaignBossHealth(stage,i+1)));
  for(let index=0;index<7;index++)assert.equal(campaignBossHealth(stage,index+1),Math.round(red*CAMPAIGN_BOSS_HP_MULTIPLIERS[index]));
  assert.equal(campaignBossHealth(stage,7),red*4);
 }
 // Source: 1~500 밸런스, stage rows 9–508, all seven 보스 최대 HP columns.
 assert.equal(createHash('sha256').update(JSON.stringify(grid)).digest('hex'),'93f4d4016bd6ba554d5a9c79aad9cba42a28954cf8ff3ffdda6fd2b3b14ba18e');
});
test('real spawns use the first red HP even if bosses appear later; dungeon and contact damage stay unchanged',()=>{
 for(const stage of [1,2,3,10,11,500])for(const firstSpawn of [0,60,260]){
  const e=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:stage});
  e.recruitUnlockedAt=firstSpawn?firstSpawn-10:null;e.state.elapsedTime=firstSpawn;
  for(let i=0;i<7;i++){
   e.spawnBoss();const x=e.enemies.at(-1);
   assert.equal(x.maxHp,campaignBossHealth(stage,i+1));
   assert.equal(x.colorId,BOSS_ORDER[i]);assert.equal(x.damage,campaignBossContactDamage(stage,x.colorId));
   e.state.elapsedTime+=30;
  }
  const next=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:stage});
  next.restore(e.snapshot());assert.deepEqual(next.enemies.map(x=>x.maxHp),e.enemies.map(x=>x.maxHp));
 }
 const dungeon=new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:1,campaignTrial:1,readOnlyPreview:true});
 dungeon.spawnBoss();assert.equal(dungeon.enemies.length,0);
});
