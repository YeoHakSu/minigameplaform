import test from 'node:test';
import assert from 'node:assert/strict';
import {drawParts,equipPart,equipmentOptions,lowQualityEquipmentIds,normalizeGrowth,partTotals,relicEffects,sellLowQualityEquipment} from '../src/games/star-breaker/core/growthV31.js';
import {equipmentAscensionText,equipmentAscensionTextRows} from '../src/equipmentAscensionTextV61.js';

const now=Date.UTC(2026,11,6);
const create=({coins=700,stars=0,quality=80,extra=[],relicTickets=0}={})=>normalizeGrowth({
 partsV48:true,coins,relicTickets,partInventory:[[{id:'r48-1',key:'boss',quality,stars},...extra]],partEquipped:['r48-1'],partSerial:100,
},now);
const main=p=>p.partInventory[0].find(x=>x.id==='r48-1');
test('pre-V78 individually promoted gear keeps its identity, quality and effects in existing saves',()=>{
 for(const [stars,tiers] of [[0,[1]],[1,[2]],[2,[2,1]],[3,[2,2]]]){
  const p=create({stars}),saved=normalizeGrowth(JSON.parse(JSON.stringify(p)),now+1);
  assert.equal(main(p).quality,80);
  assert.equal(main(p).stars,stars);
  assert.equal(p.partEquipped[0],'r48-1');
  assert.deepEqual(equipmentOptions(main(p)).map(x=>x.tier),tiers);
  assert.deepEqual(main(saved),main(p));
  assert.deepEqual(partTotals(saved),partTotals(p));
  for(const option of equipmentOptions(main(p)))assert.equal(relicEffects(saved)[option.key],option.value/100);
  if(stars>=2)assert.notEqual(main(p).key,main(p).secondaryKey);
 }
});

test('ascended gear survives auto-sell and overflow, while original eligible equipment is sold',()=>{
 const high=Array.from({length:8},(_,i)=>({id:'high-'+i,key:'slayer',quality:90}));
 const extra=[{id:'old-unascended',key:'boss',quality:50},...high];
 let p=create({quality:25,stars:1,extra,relicTickets:3});
 p={...p,partAutoSale:true,partSaleQuality:80};
 assert.deepEqual(lowQualityEquipmentIds(p,now),['old-unascended']);
 const sold=sellLowQualityEquipment(p,['old-unascended'],now);
 assert.equal(sold.sold,1);
 const swapped=equipPart(p,0,'high-0',now,{drawing:true});
 assert.equal(main(swapped).stars,1);
 assert.ok(!lowQualityEquipmentIds(swapped,now).includes('r48-1'));
 p={...swapped,partSaleQuality:0};
 const values=[0,0,.999,0,0,.999,0,0,.999];
 p=drawParts(p,3,now,()=>values.shift());
 assert.equal(main(p).stars,1);
 assert.equal(p.partInventory[0].length,10);
});

test('gear ascension controls and payoff copy are supplied for eight locales',()=>{
 for(const row of Object.values(equipmentAscensionTextRows)){
  assert.equal(row.length,8);
  assert.ok(row.every(v=>typeof v==='string'&&v.trim()));
 }
});

test('equipment uses rank terminology without changing follower ascension nomenclature',()=>{
 assert.equal(equipmentAscensionText('ascension','ko','2'),'승급 2단계');
 assert.equal(equipmentAscensionText('ascend','ko'),'승급');
 assert.equal(equipmentAscensionText('confirmAscend','ko'),'장비 승급');
 assert.equal(equipmentAscensionText('ascension','en','2'),'Rank 2');
 assert.ok(Object.values(equipmentAscensionTextRows).every(([ko])=>!ko.includes('승천')));
});
