import test from 'node:test';
import assert from 'node:assert/strict';
import {slotInventoryPage} from '../src/slotInventoryUiV85.js';
import {normalizeGrowth,drawRingLayouts,equipSlotLayout,upgradeFollowerSlot,dismantleRingLayout} from '../src/games/star-breaker/core/growthV31.js';

test('50 identical draws are 50 individual visible keys instead of one grouped tile',()=>{
 const raw=normalizeGrowth({slotGachaV65:true,slot2Shards:2500,coins:1000},0);
 const {growth,ids}=drawRingLayouts(raw,50,()=>0,0,1);
 assert.equal(ids.length,50);
 const page=slotInventoryPage(growth.outerSlotInventory);
 assert.equal(page.pages,1);
 assert.equal(page.total,50);
 assert.deepEqual(page.copies.map(x=>x.key),Array.from({length:50},(_,i)=>`starter:${i}`));
 let next=upgradeFollowerSlot(growth,'starter',25,0,0,1);
 assert.equal(next.outerSlotLevels['starter:25'],1);
 next=equipSlotLayout(next,1,'starter',0,25);
 assert.equal(next.ringCopies[1],25);
 const unchanged=dismantleRingLayout(next,'starter',1,0,25);
 assert.equal(unchanged.outerSlotInventory.starter,50);
 const stillUnchanged=dismantleRingLayout(unchanged,'starter',1,0,20);
 assert.equal(stillUnchanged.outerSlotInventory.starter,50);
 assert.equal(stillUnchanged.ringCopies[1],25);
 assert.equal(stillUnchanged.outerSlotLevels['starter:25'],1);
});
test('large inventory pages enumerate exact copy indexes across layout boundaries and clamp after removal',()=>{
 const stock={full:118,starter:123},first=slotInventoryPage(stock,0),second=slotInventoryPage(stock,1),last=slotInventoryPage(stock,2);
 assert.equal(first.pages,3);
 assert.equal(first.copies.length,120);
 assert.equal(first.copies.at(-1).key,'starter:1');
 assert.equal(second.copies[0].key,'starter:2');
 assert.equal(last.copies[0].key,'starter:122');
 assert.equal(slotInventoryPage({...stock,starter:122},2).index,1);
});
test('pinned copy is omitted before paging without changing any copy keys or grades',()=>{
 const stock={full:121,starter:125};
 const first=slotInventoryPage(stock,0,null,{id:'full',copy:1});
 const second=slotInventoryPage(stock,1,null,{id:'full',copy:1});
 assert.equal(first.total,245);
 assert.equal(first.copies.length,120);
 assert.equal(first.copies[1].key,'full:2');
 assert.equal(first.copies.at(-1).key,'full:120');
 assert.equal(second.copies[0].key,'starter:0');
 const basic=slotInventoryPage(stock,0,4,{id:'starter',copy:25});
 assert.equal(basic.total,124);
 assert.equal(basic.copies[25].key,'starter:26');
 assert.equal(slotInventoryPage(stock,0,4,{id:'full',copy:1}).total,125);
});
