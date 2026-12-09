import test from 'node:test';
import assert from 'node:assert/strict';
import {GACHA_COST,drawParts,equipmentEquippedSummary,equipmentDrawProgress,normalizeGrowth,promoteEquipmentDraw,partTotals} from '../src/games/star-breaker/core/growthV31.js';
import {createEquipmentDrawLoop} from '../src/equipmentDrawV50.js';
import {equipmentEffectColor} from '../src/equipmentPaletteV78.js';

const now=10000, old={id:'old',key:'slow',quality:1,stars:0};
const source=(p={})=>({partsV48:true,equipmentGachaV65:true,relicTickets:3*GACHA_COST,partInventory:[[old]],partEquipped:['old'],...p});
test('beta can select all four draw tiers below normal thresholds, preserving old equipment',()=>{
 for(let stars=0;stars<=3;stars++){
  const p=normalizeGrowth(source({partDrawPromotion:stars}),now);
  const live=drawParts(p,3,now,()=>.65);
  assert.deepEqual(live.lastPartDraw.items.map(r=>r.stars),[stars,stars,stars]);
  assert.deepEqual(live.partInventory[0][0],old);
  assert.equal(equipmentDrawProgress(live).rank,stars);
  assert.equal(promoteEquipmentDraw(live,stars+1,now).partDrawPromotion,stars);
 }
});

test('legacy save migration retains a tier that was already used and does not change existing gear',()=>{
 const prior={...old,stars:2,drawRank:true,secondaryKey:'revive'};
 const p=normalizeGrowth(source({partInventory:[[prior]],partDraws:300}),now);
 assert.equal(p.partDrawPromotion,2);
 assert.deepEqual(p.partInventory[0][0],prior);
 const overridden=normalizeGrowth({...p,partDrawPromotion:0},now);
 assert.equal(overridden.partDrawPromotion,0);
 assert.deepEqual(overridden.partInventory[0][0],prior);
});

test('summary only combines identical equipped options using actual combat totals and caps',()=>{
 const piece=(id,key,stars=0,secondaryKey)=>({id,key,quality:100,stars,secondaryKey});
 const p=normalizeGrowth(source({partInventory:[
  [piece('a','freeze',3,'slow'),piece('ignored','revive')],[piece('b','slow')],[piece('c','revive')],...Array.from({length:5},(_,i)=>[piece('luck'+i,'luck',3)]),
 ],partEquipped:['a','b','c',...Array.from({length:5},(_,i)=>'luck'+i)]}),now);
 const totals=Object.fromEntries(equipmentEquippedSummary(p).map(o=>[o.key,o.value]));
 assert.equal(totals.slow,partTotals(p).slow*100);
 assert.ok(totals.slow>=10);
 assert.equal(totals.freeze,partTotals(p).freeze*100);
 assert.ok(totals.freeze>=4.5);
 assert.equal(totals.revive,partTotals(p).revive*100);
 assert.equal(totals.revive,7.5); // 3% basic + 4.5% ascended secondary
 assert.equal(totals.luck,partTotals(p).luck*100);
 assert.equal(new Set(['freeze','slow','revive'].map(equipmentEffectColor)).size,3);
 const allLucky=normalizeGrowth(source({partInventory:Array.from({length:8},(_,i)=>[piece('l'+i,'luck',3)]),partEquipped:Array.from({length:8},(_,i)=>'l'+i)}),now);
 assert.equal(equipmentEquippedSummary(allLucky).find(o=>o.key==='luck').value,100);
});

test('session draw timer pauses without charge, resumes the exact remainder, and invalidates callbacks on stop',()=>{
 let clock=1000,charges=0,timer;
 const events=[];
 const loop=createEquipmentDrawLoop({now:()=>clock,batchDelay:()=>3000,finishDelay:500,
  schedule:fn=>{timer=fn;return fn;},cancel:()=>{},onBatch:()=>{charges++;return false;},onDue:(due,cycle)=>events.push([due,cycle])});
 assert.equal(loop.start(),true);
 const stale=timer;
 clock=1800;assert.equal(loop.pause(),true);assert.equal(loop.isPaused(),true);
 assert.deepEqual(events.at(-1),[null,{delay:2200,phase:'paused'}]);
 clock=6000;stale();assert.equal(charges,0);
 assert.equal(loop.resume(),true);assert.deepEqual(events.at(-1),[8200,{delay:2200,phase:'drawing'}]);
 clock=8200;timer();assert.equal(charges,1);assert.deepEqual(events.at(-1),[8700,{delay:500,phase:'result'}]);
 const pending=timer;loop.stop();pending();assert.equal(charges,1);
 assert.equal(loop.isRunning(),false);
});
