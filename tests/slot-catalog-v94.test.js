import assert from 'node:assert/strict';
import test from 'node:test';
import {SLOT_LAYOUTS,slotCoverage,slotCopyLocked,rollSlotLayout,getSlotLayout,ringSlotLevel} from '../src/games/star-breaker/core/slotLayouts.js';
import {dismantleRingLayout,equipSlotLayout,setRingLayoutLock,normalizeGrowth,drawRingLayout} from '../src/games/star-breaker/core/growthV31.js';

const catalog=SLOT_LAYOUTS.filter(i=>i.weight>0);
const now=Date.UTC(2026,11,8,11);
const normalise=p=>normalizeGrowth(p,now);

test('V99 has 20 distinct obtainable layouts, four per grade and at least two cells per sector',()=>{
 assert.equal(catalog.length,20);
 assert.equal(new Set(catalog.map(i=>i.id)).size,20);
 assert.equal(new Set(catalog.map(i=>JSON.stringify(i.cells))).size,20);
 const counts=new Map(),weights=new Map();
 for(const layout of catalog){
  const covered=new Set();
  assert.ok(layout.cells.length>=1&&layout.cells.length<=3);
  for(const [start,length] of layout.cells){
   assert.ok(Number.isInteger(start)&&start>=0&&start<12);
   assert.ok(Number.isInteger(length)&&length>=2&&length<=6);
   for(let i=0;i<length;i++){const cell=(start+i)%12; assert.ok(!covered.has(cell));covered.add(cell);}
  }
  const n=slotCoverage(layout);
  assert.equal(covered.size,n);
  counts.set(n,(counts.get(n)??0)+1);weights.set(n,(weights.get(n)??0)+layout.weight);
 }
 assert.deepEqual([...counts],[[4,4],[6,4],[8,4],[10,4],[12,4]]);
 assert.deepEqual([...weights].map(([n,w])=>[n,Math.round(w*1e6)/1e6]),[[4,54],[6,27],[8,11],[10,5],[12,2.5]]);
 assert.deepEqual(catalog.filter(i=>slotCoverage(i)===4&&i.cells.length===1).map(i=>(i.cells[0][0]+2)%12),[0,6]);
 assert.deepEqual(catalog.filter(i=>slotCoverage(i)===4&&i.cells.length===2).map(i=>i.cells.map(([start])=>(start+1)%12)),[[3,9],[0,6]]);
 const fresh=normalise({});
 assert.deepEqual(fresh.ringLayouts,['starter',null]);
 assert.equal(fresh.slotInventory.starter,1);
 assert.deepEqual(catalog.filter(i=>slotCoverage(i)===12).map(i=>i.cells.map(([,n])=>n)),[[4,4,4],[6,6],[6,4,2],[5,5,2]]);
});

test('each layout can roll and deployment preserves old inventory geometry and upgrades',()=>{
 const rolled=new Set(Array.from({length:400},(_,i)=>rollSlotLayout(()=>(i+.5)/400)));
 assert.deepEqual(rolled,new Set(catalog.map(i=>i.id)));
 const old=normalise({slotGachaV65:true,ringLayouts:['wide','full'],ringCopies:[1,0],slotInventory:{wide:2},outerSlotInventory:{full:1},slotLevels:{'wide:1':8},outerSlotLevels:{'full:0':6},slot1Shards:50});
 assert.deepEqual(old.ringLayouts,['wide','full']);
 assert.deepEqual(getSlotLayout('wide').cells,[[8,8]]);
 assert.equal(ringSlotLevel(old,0),8);
 assert.equal(ringSlotLevel(old,1),6);
 const draw=drawRingLayout({...old,slotDrawV96:{tier:3}},()=>.999,now,0);
 assert.equal(draw.id,'mythic-cross-exalted');
 assert.equal(draw.growth.slotInventory.wide,2);
 assert.equal(draw.growth.slotInventory.full,1);
});

test('locks are specific to a globally shared copy, survive serialization, and do not block equip or swap',()=>{
 let p=normalise({slotGachaV65:true,ringLayouts:['starter','starter'],ringCopies:[0,0],slotInventory:{starter:3},outerSlotInventory:{starter:2},
  slotLocks:{'starter:99':true,'starter:0':false, '':true}});
 assert.deepEqual(p.slotLocks,{});
 p=setRingLayoutLock(p,0,'starter',1,true,now);
 p=setRingLayoutLock(p,1,'starter',3,true,now);
 p=normalise(JSON.parse(JSON.stringify(p)));
 assert.equal(slotCopyLocked(p,0,'starter',1),true);
 assert.equal(slotCopyLocked(p,1,'starter',1),true);
 assert.equal(slotCopyLocked(p,1,'starter',3),true);
 p=equipSlotLayout(p,0,'starter',now,1);
 assert.equal(p.ringCopies[0],1);
 p=equipSlotLayout(p,0,'starter',now,2);
 assert.equal(p.ringCopies[0],2);
 assert.equal(slotCopyLocked(p,0,'starter',1),true);
 assert.deepEqual(dismantleRingLayout(p,'starter',0,now,1),p);
 assert.deepEqual(dismantleRingLayout(p,'starter',0,now,0),p);
 p=setRingLayoutLock(p,0,'starter',1,false,now);
 assert.equal(slotCopyLocked(p,0,'starter',1),false);
 assert.equal(slotCopyLocked(p,1,'starter',3),true);
});
