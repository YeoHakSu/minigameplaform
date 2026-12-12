import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campaignRegularSpawnInterval as interval,campaignPressure,stageOneRegularEnemyCap,tunedEnemyInterval,campaignBaseRegularSpawnRate as rate,campaignEffectiveRegularDensity,campaignBaseRegularSpawnInterval,campaignDifficultySpawnFactor,campaignStageDifficulty,CAMPAIGN_RATE_STEP,CAMPAIGN_BOSS_WINDOW_RATE_STEP} from '../src/games/star-breaker/core/balance.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
test('Stage 1 keeps the tutorial opening, red and purple endpoints and caps',()=>{
 for(const base of [1,3,8])near(interval(1,base,false),Math.max(base,2.4)/1.5);
 near(rate(1,0),1.5/7);
 near(rate(1,6),1.5/7*tunedEnemyInterval(60,0,.4,true)/tunedEnemyInterval(240,0,.4,true));
 near(campaignEffectiveRegularDensity(100),1.7);
 assert.equal(stageOneRegularEnemyCap(false),12);
 assert.equal(stageOneRegularEnemyCap(true),4);
});

test('all 500 stages and all boss windows follow independent fixed progression multipliers',()=>{
 const last=new Map();
 for(let stage=1;stage<=500;stage++){
  const rank=campaignStageDifficulty(stage);
  const rates=Array.from({length:7},(_,phase)=>{
   const base=rate(stage,phase);
   if(stage>1)near(base/rate(stage-1,phase),stage<=100?CAMPAIGN_RATE_STEP:1);
   if(phase>0)near(base/rate(stage,phase-1),CAMPAIGN_BOSS_WINDOW_RATE_STEP);
   for(const batch of [1,3]){
    near(batch/campaignBaseRegularSpawnInterval(stage,3,true,batch,phase),base);
    const actual=batch/interval(stage,7,true,batch,phase);
    near(actual,base*campaignDifficultySpawnFactor(stage));
   }
   return base*campaignDifficultySpawnFactor(stage);
  });
  if(last.has(rank))rates.forEach((r,i)=>assert.ok(r>=last.get(rank)[i]-1e-10,`${stage}/${i}`));
  last.set(rank,rates);
 }
 near(rate(91)/rate(1),CAMPAIGN_RATE_STEP**90);
});

test('spawn pressure is capped after Stage 100 while HP and damage still grow',()=>{
 assert.ok(interval(98,3)<interval(21,3));
 assert.equal(interval(100,3),interval(500,3));
 assert.equal(interval(101,3),interval(491,3));
 assert.ok(campaignPressure(491).enemyHp>campaignPressure(101).enemyHp);
 assert.ok(campaignPressure(491).enemyDamage>campaignPressure(101).enemyDamage);
});
