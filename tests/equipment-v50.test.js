import assert from 'node:assert/strict';
import {test} from 'node:test';
import {availableEquipmentDraws,createEquipmentDrawLoop,sortEquipmentEntries} from '../src/equipmentDrawV50.js';
import {GACHA_COST,drawParts,normalizeGrowth} from '../src/games/star-breaker/core/growthV31.js';

function fakeTimers(){
 let time=0,next=0;
 const tasks=new Map();
 return {
  now:()=>time,
  schedule(fn,ms){tasks.set(++next,{at:time+ms,fn});return next;},
  cancel(id){tasks.delete(id);},
  advance(ms){const end=time+ms;while(true){const row=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];if(!row||row[1].at>end)break;tasks.delete(row[0]);time=row[1].at;row[1].fn();}time=end;},
  pending:()=>tasks.size,
 };
}
test('auto draw charges at 3000 ms intervals, stops immediately, and never charges on restart before delay',()=>{
 const clock=fakeTimers(),deadlines=[],calls=[];
 const loop=createEquipmentDrawLoop({...clock,onDue:next=>deadlines.push(next),onBatch:at=>{calls.push(at);return true;}});
 assert.equal(loop.start(),true);assert.equal(loop.start(),false);
 clock.advance(2999);assert.deepEqual(calls,[]);
 clock.advance(1);assert.deepEqual(calls,[3000]);
 clock.advance(3000);assert.deepEqual(calls,[3000,6000]);assert.equal(clock.pending(),1);
 loop.stop();assert.equal(clock.pending(),0);assert.equal(loop.isRunning(),false);
 clock.advance(6000);assert.deepEqual(calls,[3000,6000]);
 loop.start();clock.advance(1);loop.stop(false);clock.advance(5999);
 assert.deepEqual(calls,[3000,6000]);assert.deepEqual(deadlines,[3000,6000,9000,null,15000]);
});
test('draw batch respects whole sets of 50 fragments and keeps the remainder',()=>{
 assert.equal(availableEquipmentDraws(49,3),0);
 assert.equal(availableEquipmentDraws(50,3),1);
 assert.equal(availableEquipmentDraws(149,3),2);
 assert.equal(availableEquipmentDraws(599,3),3);
 const clock=fakeTimers();let p=normalizeGrowth({relicTickets:4},0),calls=0;
 assert.equal(p.relicTickets,4*GACHA_COST); // migrate legacy units once
 p.relicTickets+=GACHA_COST-1;
 const loop=createEquipmentDrawLoop({...clock,onBatch:at=>{calls++;p=drawParts(p,3,at,()=>.5);return p.relicTickets>=GACHA_COST;}});
 loop.start();clock.advance(2999);assert.equal(p.relicTickets,5*GACHA_COST-1);
 clock.advance(1);assert.equal(p.relicTickets,2*GACHA_COST-1);assert.equal(p.lastPartDraw.count,3);
 clock.advance(3000);assert.equal(p.relicTickets,GACHA_COST-1);assert.equal(p.lastPartDraw.count,1);assert.equal(loop.isRunning(),false);
 clock.advance(9000);assert.equal(calls,2);assert.equal(p.partDraws,4);assert.ok(p.partInventory.flat().length>0);
});
test('mounted equipment remains first in both sorts; inventory source is not mutated',()=>{
 const parts=[{id:'z',quality:100},{id:'a',quality:2},{id:'m',quality:50}];
 assert.deepEqual(sortEquipmentEntries(parts,'a').map(x=>x.id),['a','z','m']);
 assert.deepEqual(sortEquipmentEntries(parts,'a','name',(a,b)=>a.id.localeCompare(b.id)).map(x=>x.id),['a','m','z']);
 assert.equal(parts[0].id,'z');
});

test('v54 auto-sale preview applies across slots, protects equipped/threshold items, and costs no ticket', async()=>{
 const {lowQualityEquipmentIds,sellLowQualityEquipment}=await import('../src/games/star-breaker/core/growthV31.js');
 const item=(id,quality)=>({id,key:'boss',quality});
 const seed=normalizeGrowth({partsV48:true,relicTickets:7,coins:10,partAutoSale:true,partSaleQuality:80,partInventory:[[item('equipped',21),item('below',53),item('equal',80)],[item('other-slot',1)]],partEquipped:['equipped']});
 const preview=lowQualityEquipmentIds(seed);
 assert.deepEqual(new Set(preview),new Set(['below','other-slot']));
 assert.equal(lowQualityEquipmentIds({...seed,partAutoSale:false}).length,0);
 assert.equal(sellLowQualityEquipment({...seed,partSaleQuality:30},preview).sold,0);
 const {growth,sold}=sellLowQualityEquipment(seed,preview);
 assert.equal(sold,2);assert.equal(growth.relicTickets,seed.relicTickets);assert.equal(growth.coins,12);assert.equal(growth.partRecycled,2);
 assert.deepEqual(new Set(growth.partInventory.flat().map(x=>x.id)),new Set(['equipped','equal']));
 assert.equal(seed.partInventory.flat().length,4);
});

test('equipped gear cannot be removed, and only a replaced below-threshold item is sold in live draw engine mode',async()=>{
 const {equipPart}=await import('../src/games/star-breaker/core/growthV31.js');
 const item=(id,quality)=>({id,key:'boss',quality});
 const seed=normalizeGrowth({partsV48:true,relicTickets:7,partAutoSale:true,partSaleQuality:80,partInventory:[[item('low',20),item('equal',80),item('better',90)],[item('last',25)]],partEquipped:['low','last']});
 const drawing={drawing:true},equip=(p,slot,id,context)=>equipPart(p,slot,id,1,context);
 assert.equal(equip(seed,1,null,drawing).partEquipped[1],'last');
 assert.equal(equip(seed,0,null,drawing).partEquipped[0],'low');
 assert.equal(equip(seed,0,'unavailable',drawing).partEquipped[0],'low');
 assert.equal(equip(seed,0,'equal').partInventory[0].length,3);
 assert.equal(equip({...seed,partAutoSale:false},0,'equal',drawing).partInventory[0].length,3);
 const swapped=equip(seed,0,'equal',drawing);
 assert.equal(swapped.partEquipped[0],'equal');assert.equal(swapped.partInventory[0].length,2);
 assert.equal(swapped.partRecycled,seed.partRecycled+1);assert.equal(swapped.relicTickets,seed.relicTickets);
 const equalKept=equip(swapped,0,'better',drawing);
 assert.ok(equalKept.partInventory[0].some(item=>item.id==='equal'));
 assert.equal(equalKept.partRecycled,swapped.partRecycled);
});

test('researched timing is used between live batches and one last preview does not charge again',async()=>{
 const {relicLabEffects}=await import('../src/games/star-breaker/core/growthV31.js');
 assert.equal(relicLabEffects({drawCooldown:20}).duration,2250);
 assert.equal(relicLabEffects({duration:50,drawCooldown:20}).duration,2250);
 const clock=fakeTimers(),charges=[],visibility=[];
 const loop=createEquipmentDrawLoop({...clock,batchDelay:()=>relicLabEffects({drawCooldown:20}).duration,finishDelay:3000,onDue:n=>visibility.push(n),onBatch:n=>{charges.push(n);return false;}});
 loop.start();clock.advance(2249);assert.deepEqual(charges,[]);
 clock.advance(1);assert.deepEqual(charges,[2250]);assert.equal(loop.isRunning(),true);
 clock.advance(2999);assert.deepEqual(visibility,[2250,5250]);
 clock.advance(1);assert.equal(loop.isRunning(),false);assert.deepEqual(visibility,[2250,5250,null]);assert.deepEqual(charges,[2250]);
 loop.start();clock.advance(2250);loop.stop();clock.advance(4000);assert.deepEqual(charges,[2250,7500]);assert.equal(clock.pending(),0);
});
