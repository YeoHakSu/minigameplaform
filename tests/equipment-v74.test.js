import test from 'node:test';
import assert from 'node:assert/strict';
import {GACHA_COST,drawParts,equipmentDrawProgress,equipmentOptions,lowQualityEquipmentIds,normalizeGrowth,relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
import {createEquipmentDrawLoop} from '../src/equipmentDrawV50.js';

const now=100000;
const profile=(overrides={})=>normalizeGrowth({equipmentGachaV65:true,partsV48:true,relicTickets:GACHA_COST*20,...overrides},now);

test('new draw quality is 0% at Lv.0, rises one point per level and caps at 20%',()=>{
 for(const level of [0,1,20,30]){
  const p=profile({relicLab:{quality:level}});
  const floor=Math.min(level,20),draw=drawParts(p,1,now,()=>0);
  const restored=normalizeGrowth(JSON.parse(JSON.stringify(draw)),now+1);
  assert.equal(relicLabEffects(p.relicLab).quality,floor);
  assert.equal(restored.partInventory[0][0].quality,floor);
  assert.equal(equipmentOptions(restored.partInventory[0][0])[0].value,floor*.12);
 }
});

test('draw progress includes ordinary, extra and sold gear; thresholds affect subsequent rolls only',()=>{
 for(const [threshold,rank] of [[100,1],[300,2],[700,3]]){
  const source=profile({partSerial:5,partDraws:threshold-2,partExtra:1,relicLab:{extra:100},partAutoSale:true,partSaleQuality:100,
    partInventory:[[{id:'old',key:'boss',quality:51,stars:0}]],partEquipped:['old']});
  assert.deepEqual(equipmentDrawProgress(source),{total:threshold-1,rank:rank-1,next:threshold});
  const after=drawParts(source,1,now,()=>0);
  assert.equal(after.lastPartDraw.received,2);
  assert.deepEqual(after.lastPartDraw.items.map(r=>[r.stars,r.sold]),[[rank-1,true],[rank,true]]);
  assert.equal(after.partInventory[0][0].stars,0);
  assert.equal(equipmentDrawProgress(normalizeGrowth(after,now+1)).rank,rank);
  assert.equal(equipmentDrawProgress(after).total,threshold+1);
  assert.equal(after.relicTickets,source.relicTickets-GACHA_COST);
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
 const promoted=drawParts(profile({partDraws:100}),2,now,()=>.001);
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
 loop.start();assert.deepEqual(events,[[3000,{delay:2000,phase:'drawing'}]]);
 clock=3000;armed();assert.deepEqual(events[1],[6000,{delay:3000,phase:'result'}]);
 clock=6000;armed();assert.deepEqual(events[2],[null,undefined]);
});
