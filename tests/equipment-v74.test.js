import test from 'node:test';
import assert from 'node:assert/strict';
import {GACHA_COST,drawParts,equipmentDrawProgress,equipmentOptions,lowQualityEquipmentIds,normalizeGrowth,relicLabEffects,promoteEquipmentDraw} from '../src/games/star-breaker/core/growthV31.js';
import {createEquipmentDrawLoop} from '../src/equipmentDrawV50.js';

const now=100000;
const profile=(overrides={})=>normalizeGrowth({equipmentGachaV65:true,partsV48:true,relicTickets:GACHA_COST*20,...overrides},now);

test('new draw quality is 0% at Lv.0, rises one point per level and caps at 30%',()=>{
 for(const level of [0,1,20,30,40]){
  const p=profile({relicLab:{quality:level}});
  const floor=Math.min(level,30),draw=drawParts(p,1,now,()=>0);
  const restored=normalizeGrowth(JSON.parse(JSON.stringify(draw)),now+1);
  assert.equal(relicLabEffects(p.relicLab).quality,floor);
  assert.equal(restored.partInventory[0][0].quality,floor);
  assert.ok(Math.abs(equipmentOptions(restored.partInventory[0][0])[0].value-floor*.12)<1e-9);
 }
});

test('all draw results count toward unlocking promotion; the current tier changes only through explicit promotion',()=>{
 for(const [threshold,rank,level] of [[100,1,20],[300,2,40],[700,3,60]]){
  const source=profile({partDrawPromotion:rank-1,partSerial:5,partDraws:threshold-2,partExtra:1,relicLab:{extra:100},partAutoSale:true,partSaleQuality:100,
    partInventory:[[{id:'old',key:'boss',quality:51,stars:0}]],partEquipped:['old']});
  assert.equal(equipmentDrawProgress(source).canPromote,false);
  assert.equal(promoteEquipmentDraw(source,rank,now).partDrawPromotion,rank-1);
  const after=drawParts(source,1,now,()=>0);
  assert.equal(after.lastPartDraw.received,2);
  assert.deepEqual(after.lastPartDraw.items.map(r=>[r.stars,r.sold]),[[rank-1,true],[rank-1,true]]);
  assert.equal(after.partInventory[0][0].stars,0);
  const unlocked=equipmentDrawProgress(normalizeGrowth(after,now+1));
  assert.equal(unlocked.rank,rank-1);
  assert.equal(unlocked.level,level);
  assert.equal(unlocked.canPromote,true);
  assert.equal(unlocked.total,threshold+1);
  assert.equal(after.relicTickets,source.relicTickets-GACHA_COST);
  assert.equal(promoteEquipmentDraw(after,rank+1,now).partDrawPromotion,rank-1);
  const promoted=promoteEquipmentDraw(after,rank,now);
  assert.equal(promoted.partDrawPromotion,rank);
  assert.ok(promoted.partInventory.every(items=>items.length===0));
  assert.ok(promoted.partEquipped.every(id=>id===null));
  assert.equal(promoted.relicTickets,after.relicTickets);
  assert.equal(promoted.partDraws,after.partDraws);
  const later=drawParts(promoted,1,now+3000,()=>0);
  assert.deepEqual(later.lastPartDraw.items.map(r=>r.stars),[rank,rank]);
 }
});

test('full locker of manually ranked items protects existing gear even if the slot is unequipped',()=>{
 const existing=Array.from({length:10},(_,i)=>({id:'owned'+i,key:'boss',quality:40+i,stars:1}));
 const source=profile({partDraws:700,partInventory:[existing]});
 const p=drawParts(source,1,now,()=>0);
 assert.equal(p.partInventory[0].length,10);
 assert.deepEqual(p.partInventory[0].map(v=>v.id).sort(),existing.map(v=>v.id).sort());
 assert.equal(p.partEquipped[0],null);
 assert.equal(p.lastPartDraw.items[0].sold,true);
 const promoted=drawParts(promoteEquipmentDraw(profile({partDraws:100}),1,now),2,now,()=>.001);
 assert.equal(promoted.partInventory[0].length,2);
 assert.deepEqual(lowQualityEquipmentIds({...promoted,partAutoSale:true,partSaleQuality:10},now),['r48-2']);
});

test('border timer gets the authoritative researched duration once per batch, never for final result hold',()=>{
 const events=[];let clock=1000,armed;
 const loop=createEquipmentDrawLoop({
  now:()=>clock,batchDelay:()=>relicLabEffects({drawCooldown:20}).duration,
  schedule:(fn,ms)=>{armed=fn;return ms;},cancel:()=>{},finishDelay:3000,
  onDue:(at,cycle)=>events.push([at,cycle]),onBatch:()=>false
 });
 loop.start();assert.deepEqual(events,[[3250,{delay:2250,phase:'drawing'}]]);
 clock=3250;armed();assert.deepEqual(events[1],[6250,{delay:3000,phase:'result'}]);
 clock=6250;armed();assert.deepEqual(events[2],[null,undefined]);
});
