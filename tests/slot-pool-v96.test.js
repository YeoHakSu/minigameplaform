import assert from 'node:assert/strict';
import test from 'node:test';
import {
 normalizeGrowth, drawRingLayouts, equipSlotLayout, setRingLayoutLock, reinforceSlot, upgradeFollowerSlot, isSlotMaterial, slotUpgradeQuote, promoteSlotDraw, exchangeSlotShards, dungeonInfo, rewardDungeon
} from '../src/games/star-breaker/core/growthV31.js';
import {
 SHARED_SLOT_MAX_STOCK, GACHA_COST, getSlotLayout, slotCoverage, ringSlotLevel, slotCopyLocked, slotDrawStatus, slotDrawOdds, rollSlotLayout, slotMaterialXp, slotEnhanceCost
} from '../src/games/star-breaker/core/slotLayouts.js';

const now=Date.UTC(2026,11,8,12), save=p=>normalizeGrowth(p,now);

test('V95 split saves merge each physical copy, tier and lock at 1:1 without double credit on reload',()=>{
 const p=save({slotGachaV65:true,slotOuterUnlocked:true,ringLayouts:['starter','starter'],ringCopies:[1,1],
  slot1Shards:425,slot2Shards:711,slotInventory:{starter:3,balanced:2},outerSlotInventory:{starter:4,balanced:1},
  slotLevels:{'starter:1':4,'balanced:1':3},outerSlotLevels:{'starter:1':6,'balanced:0':8},
  slotLocks:{'starter:0':true,'starter:2':true},outerSlotLocks:{'starter:1':true,'balanced:0':true}});
 assert.equal(p.slotShards,1136);
 assert.equal(p.slotInventory.starter,7);assert.equal(p.slotInventory.balanced,3);
 assert.deepEqual(p.ringCopies,[1,0]);
 assert.deepEqual(p.ringLayouts,['starter',null]);
 assert.deepEqual([ringSlotLevel(p,0),p.slotLevels['starter:4']],[4,6]);
 assert.deepEqual(p.slotLocks,{'starter:0':true,'starter:2':true,'starter:4':true,'balanced:2':true});
 assert.equal(p.slotLevels['balanced:2'],8);
 assert.equal(p.outerSlotInventory,undefined);assert.equal(p.outerSlotLevels,undefined);
 assert.equal(p.slot1Shards,undefined);assert.equal(p.slot2Shards,undefined);
 assert.deepEqual(save(JSON.parse(JSON.stringify(p))),p);
 assert.deepEqual(exchangeSlotShards(p,'toInner',2,now),p);
 const limit=save({slotGachaV65:true,slotInventory:{starter:999999},outerSlotInventory:{starter:999999}});
 assert.equal(limit.slotInventory.starter,SHARED_SLOT_MAX_STOCK);
 assert.equal(save(limit).slotInventory.starter,SHARED_SLOT_MAX_STOCK);
});

test('distinct layouts may be equipped together but not separate copies of the same type',()=>{
 let p=save({...save(),slotInventory:{starter:3,twin:2}});
 assert.deepEqual(equipSlotLayout(p,1,'starter',now,0),p);
 p=setRingLayoutLock(p,1,'starter',1,true,now);
 assert.deepEqual(equipSlotLayout(p,1,'starter',now,1),p);
 p=equipSlotLayout(p,1,'twin',now,1);
 assert.deepEqual(p.ringLayouts,['starter','twin']);
 assert.deepEqual(p.ringCopies,[0,1]);
 assert.equal(slotCopyLocked(p,0,'starter',1),true);
 assert.deepEqual(equipSlotLayout(p,0,'twin',now,0),p);
 p=equipSlotLayout(p,0,'starter',now,2);
 assert.deepEqual(p.ringCopies,[2,1]);
 assert.equal(slotCopyLocked(save(p),1,'starter',1),true);
 const bad=save({...save(),ringLayouts:['starter','starter'],ringCopies:[0,0]});
 assert.equal(bad.ringLayouts[1],null);
});

test('V97 draws build Lv1–20 and require manual promotion, preserving unlocked grades',()=>{
 let p=save({...save(),slotShards:1600*GACHA_COST});
 assert.equal(slotDrawStatus(p).drawLevel,1);
 assert.equal(slotDrawStatus(p).drawXpTarget,6);
 assert.equal(slotDrawStatus(p).maxCoverage,4);
 assert.deepEqual(promoteSlotDraw(p,now),p);
 for(const [tier,gate,initial,highest,unlocksAt] of [[0,100,4,8,22],[1,250,8,10,53],[2,500,10,12,106]]){
  assert.equal(slotDrawStatus(p).promotionTarget,gate);
  for(let j=0;j<gate;j+=50){
   const draw=drawRingLayouts(p,50,()=>.999999,now);
   assert.equal(draw.ids.length,50);
   for(const id of draw.ids)assert.equal(slotCoverage(getSlotLayout(id)),j>=unlocksAt?highest:initial);
   p=draw.growth;
   assert.equal(slotDrawStatus(p).drawTier,tier);
   assert.equal(slotDrawStatus(p).canPromote,j+50>=gate);
  }
  assert.equal(slotDrawStatus(p).drawLevel,20);
  const previous=p.slotShards;p=promoteSlotDraw(p,now);
  assert.equal(p.slotShards,previous);assert.equal(slotDrawStatus(p).drawTier,tier+1);
 }
 assert.equal(slotDrawStatus(p).totalDraws,850);assert.equal(slotDrawStatus(p).finalTier,true);
 assert.equal(slotDrawStatus(p).drawLevel,1);
 assert.deepEqual(promoteSlotDraw(p,now),p);
 const high=drawRingLayouts(p,1,()=>.999999,now,1);
 assert.equal(slotCoverage(getSlotLayout(high.ids[0])),12);
 assert.equal(slotDrawStatus(high.growth).totalDraws,851);
 assert.equal(high.growth.slotShards,749*GACHA_COST);
 for(let i=0;i<10;i++)p=drawRingLayouts(p,50,()=>0,now).growth;
 assert.equal(slotDrawStatus(p).drawLevel,20);
 assert.equal(slotDrawStatus(p).totalDraws,1350);
 assert.deepEqual(promoteSlotDraw(p,now),p);
});

test('V97 advertised odds match the rolls and precise level/grade unlock boundaries',()=>{
 const state=(tier,draws)=>save({...save(),slotDrawV96:{schema:97,tier,draws,totalDraws:draws}});
 for(const [tier,draws,expected] of [[0,0,4],[0,10,4],[0,11,6],[0,21,6],[0,22,8],[1,52,8],[1,53,10],[2,105,10],[2,106,12],[3,0,12]]){
  const p=state(tier,draws),rows=slotDrawOdds(p);
  assert.equal(slotDrawStatus(p).maxCoverage,expected);
  assert.deepEqual(rows.map(({grade,unlockTier,unlockLevel})=>[grade,unlockTier,unlockLevel]),[[4,0,1],[6,0,3],[8,0,5],[10,1,5],[12,2,5]]);
  assert.equal(rows.flatMap(({outcomes})=>outcomes).length,20);
  let offset=0;
  for(const row of rows){
   assert.equal(row.unlocked,row.grade<=expected);
   assert.ok(Math.abs(row.outcomes.reduce((sum,item)=>sum+item.probability,0)-row.probability)<1e-12);
   for(const {id,probability,conditionalProbability} of row.outcomes){
    if(row.unlocked){
     assert.equal(rollSlotLayout(()=>offset+probability/2,p),id);
     assert.ok(Math.abs(probability/row.probability-conditionalProbability)<1e-12);
    }else assert.deepEqual([probability,conditionalProbability],[0,0]);
    offset+=probability;
   }
  }
  assert.ok(Math.abs(offset-1)<1e-12);
 }
 const cap=slotDrawOdds(state(3,0));
 assert.ok(Math.abs(cap[4].probability-2.5/99.5)<1e-12);
});

test('V96 progression migration retains previously unlocked grades, draws, stock and levels',()=>{
 for(const [tier,coverage] of [[0,6],[1,8],[2,10],[3,12]]){
  const p=save({...save(),slotInventory:{starter:2},slotLevels:{'starter:0':4},slotDrawV96:{tier,draws:2,totalDraws:900}});
  const status=slotDrawStatus(p);
  assert.equal(status.maxCoverage,coverage);
  assert.equal(status.totalDraws,900);
  assert.equal(status.tierDraws,tier===3?500:2);
  assert.equal(p.slotInventory.starter,2);assert.equal(p.slotLevels['starter:0'],4);
  assert.deepEqual(save(JSON.parse(JSON.stringify(p))),p);
 }
 const ready=save({...save(),slotDrawV96:{tier:2,draws:500,totalDraws:850}});
 assert.equal(slotDrawStatus(ready).canPromote,true);
 assert.equal(slotDrawStatus(promoteSlotDraw(ready,now)).maxCoverage,12);
});

test('reinforcement consumes only selected spare slots across grades and retains fractional progress',()=>{
 const base=save({...save(),ringLayouts:['starter','twin'],ringCopies:[0,0],
  slotInventory:{starter:5,twin:1,'rare-three':2,'epic-pair':1,'legend-pair':1,'full-pair':1},
  slotLevels:{'twin:0':3,'starter:3':3,'starter:4':1},slotLocks:{'rare-three:0':true,'starter:3':true},coins:77});
 for(const type of ['starter','rare-three','epic-pair','legend-pair','full-pair'])
  assert.equal(slotMaterialXp(getSlotLayout(type)),2**['starter','rare-three','epic-pair','legend-pair','full-pair'].indexOf(type));
 assert.deepEqual([0,1,2].map(slotEnhanceCost),[4,8,12]);
 for(const unavailable of [{id:'starter',copy:0},{id:'starter',copy:3},{id:'starter',copy:4},{id:'rare-three',copy:0},{id:'rare-three',copy:2}]){
  assert.equal(isSlotMaterial(base,unavailable.id,unavailable.copy,'starter',4),false);
  assert.deepEqual(reinforceSlot(base,'starter',4,[{id:'starter',copy:1},unavailable],now),{growth:base,result:null});
 }
 assert.deepEqual(reinforceSlot(base,'starter',4,[{id:'starter',copy:1},{id:'starter',copy:1}],now),{growth:base,result:null});
 const partial=reinforceSlot(base,'starter',4,[{id:'rare-three',copy:1}],now);
 assert.deepEqual(partial.result,{id:'starter',copy:4,level:1,xp:2,consumed:1,addedXp:2});
 assert.equal(slotUpgradeQuote(save(partial.growth),'starter',4).remaining,6);
 const mixed=reinforceSlot(partial.growth,'starter',4,[{id:'starter',copy:1},{id:'epic-pair',copy:0},{id:'legend-pair',copy:0}],now);
 assert.deepEqual(mixed.result,{id:'starter',copy:3,level:2,xp:7,consumed:3,addedXp:13});
 assert.equal(mixed.growth.slotInventory.starter,4); assert.equal(mixed.growth.slotInventory['full-pair'],1);
 assert.equal(mixed.growth.coins,77);assert.equal(slotUpgradeQuote(mixed.growth,'starter',3).xp,7);
 assert.deepEqual(mixed.growth.ringCopies,[0,0]);assert.equal(ringSlotLevel(mixed.growth,1),3);
 assert.equal(slotCopyLocked(mixed.growth,0,'starter',2),true);
 assert.equal(slotCopyLocked(mixed.growth,1,'rare-three',0),true);
 assert.deepEqual(upgradeFollowerSlot(mixed.growth,'starter',3,2,now,0),mixed.growth);
 assert.deepEqual(save(JSON.parse(JSON.stringify(mixed.growth))),mixed.growth);
});

test('training rewards earn their full former two-area amount into the unified pool',()=>{
 const d=dungeonInfo(18),start=save({...save(),slotShards:12,clears:[0,0,3,0,0]});
 const r=rewardDungeon(start,d.id,'v96-slot',now);
 assert.equal(r.growth.slotShards,12+d.slot1Amount+d.slot2Amount);
 assert.equal(r.growth.slotOuterUnlocked,true);
 assert.deepEqual(r.growth.ringLayouts,['starter',null]);
 assert.deepEqual(r.growth.ringCopies,[0,0]);
 assert.equal(r.growth.slotInventory.starter,2);
});
