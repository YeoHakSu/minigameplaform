import test from 'node:test';
import assert from 'node:assert/strict';
import {GACHA_COST,drawParts,equipmentOptions,equipmentAverageQuality,lowQualityEquipmentIds,normalizeGrowth,partTotals,promoteEquipmentDraw,relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
import {sortEquipmentEntries} from '../src/equipmentDrawV50.js';

const now=10_000;
const base={partsV48:true,equipmentGachaV65:true,relicTickets:4*GACHA_COST};
const seq=(...values)=>()=>{assert.ok(values.length,'unexpected RNG call');return values.shift();};

test('manual promotion clears every equipped and owned piece, without changing currencies or cumulative records',()=>{
 const partInventory=Array.from({length:8},(_,i)=>[{id:'equipped'+i,key:'boss',quality:90,stars:0},{id:'owned'+i,key:'guard',quality:80,stars:1}]);
 const p=normalizeGrowth({...base,coins:321,partDraws:100,partExtra:2,partRecycled:19,partSalesGold:12,partSerial:61,partInventory,partEquipped:partInventory.map(x=>x[0].id)},now);
 assert.equal(promoteEquipmentDraw(p,2,now).partInventory.flat().length,16);
 const next=promoteEquipmentDraw(p,1,now);
 assert.equal(next.partDrawPromotion,1);
 assert.equal(next.partInventory.flat().length,0);
 assert.deepEqual(next.partEquipped,Array(8).fill(null));
 assert.equal(p.partInventory.flat().length,16);
 for(const key of ['coins','relicTickets','partDraws','partExtra','partRecycled','partSalesGold','partSerial'])assert.equal(next[key],p[key],key);
 assert.equal(drawParts(next,1,now,seq(0,0,.9)).lastPartDraw.items[0].stars,1);
});
test('each new 2/3-rank option rolls its own quality with the same research floor; save roundtrip preserves both actual powers',()=>{
 for(const stars of [2,3]){
  const profile=normalizeGrowth({...base,partDrawPromotion:stars,relicLab:{quality:10}},now);
  const min=relicLabEffects(profile.relicLab).quality;
  const rolled=drawParts(profile,1,now,seq(0,.1,.99,0));
  const [item]=rolled.lastPartDraw.items;
  assert.equal(item.quality,min+Math.floor((101-min)*.99**3));
  assert.equal(item.secondaryQuality,min);
  const [first,second]=equipmentOptions(item);
  assert.equal(first.quality,item.quality);
  assert.equal(second.quality,min);
  assert.equal(second.tier,stars===3?2:1);
  assert.equal(equipmentAverageQuality(item),(first.quality+second.quality)/2);
  assert.notEqual(first.key,second.key);
  const reload=normalizeGrowth(JSON.parse(JSON.stringify(rolled)),now);
  assert.deepEqual(equipmentOptions(reload.partInventory[0][0]),[first,second]);
  assert.equal(partTotals(reload)[second.key],second.value/100);
 }
});
test('legacy items share their original quality and mean only breaks ties inside inventory quality sorting',()=>{
 const legacy={id:'old',key:'first',quality:70,stars:3,secondaryKey:'boss'};
 const split={...legacy,id:'split',quality:98,secondaryQuality:2};
 assert.deepEqual(equipmentOptions(legacy).map(x=>x.quality),[70,70]);
 assert.equal(equipmentAverageQuality(legacy),70);
 assert.deepEqual(sortEquipmentEntries([split,legacy],null).map(it=>it.id),['old','split']);
 const profile=normalizeGrowth({...base,partAutoSale:true,partSaleQuality:60,partInventory:[[split,legacy]]},now);
 assert.deepEqual(lowQualityEquipmentIds(profile,now),[],'auto-sale still uses the original per-item primary-quality threshold');
 const secondStrong=drawParts({...profile,partDrawPromotion:3},1,now,seq(0,0,.2,.99));
 assert.equal(secondStrong.lastPartDraw.items[0].sold,true);
});
test('a reduced locker cap preserves existing equipment before and during future rolls',()=>{
 const previous=Array.from({length:15},(_,i)=>({id:'older'+i,key:'first',quality:90,stars:0}));
 const p=normalizeGrowth({...base,partInventory:[previous],partEquipped:['older0'],relicLab:{capacity:0}},now);
 assert.equal(p.partInventory[0].length,15);
 const drawn=drawParts(p,1,now,seq(0,0,0));
 assert.equal(drawn.partInventory[0].length,15);
 assert.equal(drawn.lastPartDraw.items[0].sold,true);
 assert.equal(drawn.partEquipped[0],'older0');
});
