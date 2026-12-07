import test from 'node:test';
import assert from 'node:assert/strict';
import {drawParts,normalizeRelicLab,normalizeGrowth,relicLabEffects,GACHA_COST,EQUIPMENT_DRAW_ABSOLUTE_FLOOR_MS} from '../src/games/star-breaker/core/growthV31.js';

const now=1_800_000_000_000;
const buildLab=levels=>({...normalizeRelicLab(),...levels});
test('V77 cooldown tops out at Lv.15 and never runs below 2250ms, including pre-V77 old duration bonuses',()=>{
 const quote=drawCooldown=>relicLabEffects(buildLab({drawCooldown})).duration;
 assert.deepEqual([0,5,10,15,50].map(quote),[3000,2750,2500,2250,2250]);
 assert.equal(EQUIPMENT_DRAW_ABSOLUTE_FLOOR_MS,1500);
 const old=normalizeRelicLab({drawCooldown:20,duration:50});
 assert.equal(old.drawCooldown,15);
 assert.equal(old.earnedV76.drawCooldown,20);
 assert.equal(relicLabEffects(old).duration,2250);
});

test('V77 ten paid draws leave optional bonuses intact and never charge for the bonus draws',()=>{
 const p=normalizeGrowth({relicTickets:25*GACHA_COST,equipmentGachaV65:true,relicLab:buildLab({batch:10,extra:30})},now);
 const next=drawParts(p,20,now,()=>0);
 assert.equal(next.lastPartDraw.count,10);
 assert.equal(next.lastPartDraw.items.length,20);
 assert.equal(next.relicTickets,15*GACHA_COST);
 assert.equal(next.partDrawUntil,now+3000);
 assert.equal(relicLabEffects(buildLab({batch:9})).batch,9);
 assert.equal(relicLabEffects(buildLab({batch:0})).batch,3);
});

test('V77 ordinary gear research follows /35 and retains inherited capacity, quality and sale benefits',()=>{
 const fresh=relicLabEffects(buildLab({quality:30,extra:30,capacity:30,sale:30}));
 assert.deepEqual([fresh.quality,fresh.capacity],[17,27]);
 assert.ok(Math.abs(fresh.sale-(1+.40*30/35))<1e-12);
 assert.ok(Math.abs(fresh.extra-(.10*30/35))<1e-12);
 const saved=normalizeRelicLab({quality:20,capacity:20,extra:20,batch:5,sale:20});
 assert.deepEqual(relicLabEffects(saved),{quality:20,extra:.10,batch:8,duration:3000,capacity:30,sale:1.4});
 const partInventory=[Array.from({length:30},(_,i)=>({id:'owned'+i,key:'guard',quality:i}))];
 assert.equal(normalizeGrowth({relicLab:saved,partsV48:true,partInventory},now).partInventory[0].length,30);
});
