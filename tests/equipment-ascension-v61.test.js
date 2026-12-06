import test from 'node:test';
import assert from 'node:assert/strict';
import {ascendEquipment,drawParts,equipPart,equipmentAscensionPreview,equipmentOptions,lowQualityEquipmentIds,normalizeGrowth,partTotals,relicEffects,sellLowQualityEquipment} from '../src/games/star-breaker/core/growthV31.js';
import {equipmentAscensionText,equipmentAscensionTextRows} from '../src/equipmentAscensionTextV61.js';

const now=Date.UTC(2026,11,6);
const create=({coins=700,stars=0,quality=80,extra=[],relicTickets=0}={})=>normalizeGrowth({
 partsV48:true,coins,relicTickets,partInventory:[[{id:'r48-1',key:'boss',quality,stars},...extra]],partEquipped:['r48-1'],partSerial:100,
},now);
const main=p=>p.partInventory[0].find(x=>x.id==='r48-1');
const advance=(p,stars)=>ascendEquipment(p,0,'r48-1',stars,now);

test('0 → 3 equipment ascension preserves equipped identity and explicitly previews each tier and option',()=>{
 let p=create();
 assert.equal(relicEffects(p).boss,.096);
 assert.deepEqual(equipmentOptions(main(p)).map(x=>x.tier),[1]);
 for(const [stars,tiers,cost,remaining] of [[1,[2],100,600],[2,[2,1],200,400],[3,[2,2],400,0]]){
  const before=p,preview=equipmentAscensionPreview(main(before));
  assert.equal(preview.cost,cost);
  assert.deepEqual(preview.options.map(x=>x.tier),tiers);
  p=advance(before,stars);
  assert.equal(p.coins,remaining);
  assert.equal(main(p).quality,80);
  assert.equal(main(p).stars,stars);
  assert.equal(p.partEquipped[0],'r48-1');
  assert.deepEqual(equipmentOptions(main(p)),preview.options);
  assert.notEqual(p, before);
  assert.equal(main(before).stars,stars-1);
  const saved=normalizeGrowth(JSON.parse(JSON.stringify(p)),now+1);
  assert.deepEqual(main(saved),main(p));
  assert.deepEqual(partTotals(saved),partTotals(p));
  for(const option of preview.options)assert.equal(relicEffects(saved)[option.key],option.value/100);
 }
 assert.notEqual(main(p).key,main(p).secondaryKey);
 assert.equal(equipmentAscensionPreview(main(p)),null);
 assert.deepEqual(advance(p,4),p);
});

test('wrong target, stale next step and insufficient gold never spend or upgrade',()=>{
 const p=create({coins:99.99});
 assert.deepEqual(advance(p,1),p);
 const paid=create();
 for(const [slot,id,stars] of [[0,'missing',1],[1,'r48-1',1],[0,'r48-1',2],[-1,'r48-1',1]]){
  assert.deepEqual(ascendEquipment(paid,slot,id,stars,now),paid);
 }
 const once=advance(paid,1);
 assert.deepEqual(advance(once,1),once);
});

test('ascended gear survives auto-sell and overflow, while original eligible equipment is sold',()=>{
 const high=Array.from({length:8},(_,i)=>({id:'high-'+i,key:'slayer',quality:90}));
 const extra=[{id:'old-unascended',key:'boss',quality:50},...high];
 let p=advance(create({quality:25,extra,relicTickets:3}),1);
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
