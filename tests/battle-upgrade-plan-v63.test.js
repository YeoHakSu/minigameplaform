import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeUpgradePlan,upgradePlanDecision,readUpgradePlan,UPGRADE_PLAN_STORAGE_KEY,UPGRADE_ORDER_STORAGE_KEY} from '../src/games/star-breaker/core/upgradeOrderV61.js';

const plan=[{id:'damage',target:7},{id:'attackSpeed',target:3},{id:'goldRate',target:2}];
const item=(id,level=0,max=10,cost=4)=>({id,level,max,cost,capped:level>=max});
test('plan strictly waits for a higher priority goal even when the next goal is affordable',()=>{
  const shop=[item('damage',6,10,12),item('attackSpeed',0,10,2),item('goldRate')];
  assert.equal(upgradePlanDecision(plan,shop,11).kind,'wait');
  assert.equal(upgradePlanDecision(plan,shop,11).item.id,'damage');
  assert.equal(upgradePlanDecision(plan,shop,12).kind,'buy');
  shop[0].level=7;
  assert.equal(upgradePlanDecision(plan,shop,12).item.id,'attackSpeed');
});
test('plan skips reached and impossible stages, preserves repeated items and stops after completion',()=>{
  const mixed=[{id:'damage',target:12},...plan,{id:'damage',target:8}];
  const shop=[item('damage',7),item('attackSpeed',3),item('goldRate',2)];
  const next=upgradePlanDecision(normalizeUpgradePlan(mixed),shop,1000);
  assert.equal(next.index,4);
  assert.equal(next.skipped[0].target,12);
  shop[0].level=8;
  assert.equal(upgradePlanDecision(mixed,shop,1000).kind,'done');
});
test('legacy order migrates without arming automatic purchases and explicitly empty saved plans stay empty',()=>{
  const data=new Map([[UPGRADE_ORDER_STORAGE_KEY,JSON.stringify(['goldRate','damage'])]]);
  const storage={getItem:key=>data.get(key)??null};
  assert.deepEqual(readUpgradePlan(storage).slice(0,2),[{id:'goldRate',target:1},{id:'damage',target:1}]);
  data.set(UPGRADE_PLAN_STORAGE_KEY,'[]');
  assert.deepEqual(readUpgradePlan(storage),[]);
  assert.deepEqual(normalizeUpgradePlan([{id:'bad',target:1},{id:'damage',target:41},{id:'damage',target:0}]),[]);
  assert.deepEqual(normalizeUpgradePlan([{id:'damage',target:40}]),[{id:'damage',target:40}]);
});
