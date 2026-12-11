import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campaignRegularSpawnInterval as interval,campaignPressure,campaignRegularSpawnMultiplier as rate,stageOneRegularEnemyCap} from '../src/games/star-breaker/core/balance.js';

test('early regular encounters are 1.5x faster without removing stage 1 boss relief',()=>{
 for(const activeBoss of [false,true]){
  for(const base of [1,3,8]){
   const previous=Math.max(base,activeBoss?7:2.4);
   assert.equal(interval(1,base,activeBoss),previous/1.5);
  }
 }
 assert.equal(stageOneRegularEnemyCap(false),12);
 assert.equal(stageOneRegularEnemyCap(true),4);
 assert.deepEqual([1,10,11,15,20,99,100,101,500].map(rate),[1.5,1.5,1.45,1.25,1,1,1,1,1]);
 for(const stage of [2,10,11,15,20,34,100,101,500]){
  for(const batch of [1,3]){
   assert.equal(interval(stage,3,false,batch),batch*3/campaignPressure(stage).density/rate(stage));
  }
 }
});

test('equal-difficulty density remains capped after stage 100; enemy stats keep growing',()=>{
 assert.ok(interval(98,3)<interval(21,3));
 assert.equal(interval(100,3),interval(500,3));
 assert.equal(interval(101,3),interval(491,3));
 assert.ok(campaignPressure(491).enemyHp>campaignPressure(101).enemyHp);
 assert.ok(campaignPressure(491).enemyDamage>campaignPressure(101).enemyDamage);
});
