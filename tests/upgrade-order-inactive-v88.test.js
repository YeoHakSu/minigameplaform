import test from 'node:test';
import assert from 'node:assert/strict';
import {ALL_UPGRADES,moveUpgradePlanStep,placeUpgradePlanStep,normalizeUpgradePlan,readUpgradePlan,upgradePlanDecision,UPGRADE_PLAN_STORAGE_KEY} from '../src/games/star-breaker/core/upgradeOrderV61.js';

const item=(id,level=0,cost=1)=>({id,level,max:10,cost});
test('a disabled step stays in its original position and retains its upgrade and target through storage',()=>{
 const rows=[{id:'damage',target:1},{id:'attackSpeed',target:1},{id:'crit',target:5,enabled:false},{id:'goldRate',target:7}];
 const stored=normalizeUpgradePlan(rows);
 const hydrated=readUpgradePlan({getItem:key=>key===UPGRADE_PLAN_STORAGE_KEY?JSON.stringify(stored):null});
 assert.deepEqual(hydrated,rows);
 const shop=[item('damage'),item('attackSpeed'),item('crit',0,99),item('goldRate')];
 const order=[];
 while(order.length<4){
  const decision=upgradePlanDecision(hydrated,shop,1);
  if(decision.kind==='done')break;
  assert.equal(decision.kind,'buy');
  order.push(decision.index);
  decision.item.level=decision.step.target;
 }
 assert.deepEqual(order,[0,1,3]);
 assert.deepEqual(hydrated[2],{id:'crit',target:5,enabled:false});
 const restored=normalizeUpgradePlan(hydrated.map((step,index)=>index===2?{...step,enabled:true}:step));
 const decision=upgradePlanDecision(restored,shop,1);
 assert.equal(decision.kind,'wait');
 assert.equal(decision.index,2);
 assert.equal(decision.step.target,5);
 assert.equal(upgradePlanDecision(restored,shop,99).kind,'buy');
});
test('all disabled does not buy, wait, or record rejected steps even for a disabled grouped step',()=>{
 const disabled=normalizeUpgradePlan([{id:'damage',target:4,enabled:false},{id:ALL_UPGRADES,target:10,enabled:false}]);
 assert.deepEqual(upgradePlanDecision(disabled,[item('damage'),item('crit')],1000),{kind:'done',skipped:[]});
});
test('moving a step one row preserves all of its properties and makes the new execution order effective',()=>{
 const rows=[{id:'damage',target:3},{id:'crit',target:8,enabled:false},{id:'goldRate',target:1}];
 assert.equal(moveUpgradePlanStep(rows,0,-1),rows);
 assert.equal(moveUpgradePlanStep(rows,2,1),rows);
 assert.equal(moveUpgradePlanStep(rows,-1,1),rows);
 assert.equal(moveUpgradePlanStep(rows,0,2),rows);
 const after=moveUpgradePlanStep(moveUpgradePlanStep(rows,1,-1),2,-1);
 assert.deepEqual(after,[rows[1],rows[2],rows[0]]);
 assert.deepEqual(rows.map(row=>row.id),['damage','crit','goldRate']);
 assert.equal(upgradePlanDecision(after,[item('damage'),item('goldRate')],1).item.id,'goldRate');
});
test('placing an item during drag preserves row identity and preserves the relative order of other rows',()=>{
 const rows=[{id:'damage',target:3},{id:'crit',target:8,enabled:false},{id:'goldRate',target:1},{id:'regen',target:5}];
 assert.deepEqual(placeUpgradePlanStep(rows,1,3),[rows[0],rows[2],rows[3],rows[1]]);
 assert.deepEqual(placeUpgradePlanStep(rows,3,0),[rows[3],rows[0],rows[1],rows[2]]);
 assert.equal(placeUpgradePlanStep(rows,2,2),rows);
});
