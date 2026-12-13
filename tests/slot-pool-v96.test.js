import assert from 'node:assert/strict';
import test from 'node:test';
import {
 normalizeGrowth, drawRingLayouts, equipSlotLayout, setRingLayoutLock, reinforceSlot, upgradeFollowerSlot, isSlotMaterial, slotUpgradeQuote, promoteSlotDraw, exchangeSlotShards, dungeonInfo, rewardDungeon
} from '../src/games/star-breaker/core/growthV31.js';
import {
 SHARED_SLOT_MAX_STOCK, GACHA_COST, getSlotLayout, slotCoverage, ringSlotLevel, slotCopyLocked, slotDrawStatus, slotDrawLevelThreshold, SLOT_DRAW_STAGE_TARGET, SLOT_DRAW_MAX_LEVEL, slotDrawOdds, slotItemTier, rollSlotLayout, slotMaterialXp, slotEnhanceCost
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
 p=equipSlotLayout(p,1,'twin',now,0);
 assert.deepEqual(p.ringLayouts,['starter','twin']);
 assert.deepEqual(p.ringCopies,[0,0]);
 assert.equal(slotCopyLocked(p,0,'starter',1),true);
 assert.deepEqual(equipSlotLayout(p,0,'twin',now,0),p);
 p=equipSlotLayout(p,0,'starter',now,2);
 assert.deepEqual(p.ringCopies,[0,0]);
 assert.equal(slotCopyLocked(save(p),1,'starter',1),true);
 const bad=save({...save(),ringLayouts:['starter','starter'],ringCopies:[0,0]});
 assert.equal(bad.ringLayouts[1],null);
});

test('V107 builds three Lv0–45 draw tiers with 2,070 draws at tier zero and 2,250 thereafter',()=>{
 let p=save({...save(),slotShards:9200*GACHA_COST});
 for(const [tier,gate] of [[0,SLOT_DRAW_STAGE_TARGET],[1,2250],[2,2250]]){
  assert.equal(slotDrawStatus(p).drawLevel,0);
  assert.equal(slotDrawStatus(p).drawXpTarget,tier===0?10:50);
  assert.equal(slotDrawStatus(p).maxCoverage,4);
  assert.equal(slotDrawStatus(p).levelDrawTarget,gate);
  assert.deepEqual(promoteSlotDraw(p,now),p);
  for(let lv=0;lv<SLOT_DRAW_MAX_LEVEL;lv++){
   const status=slotDrawStatus(p);
   for(let left=status.drawXpTarget;left>0;){
    const count=left>=10?10:1,draw=drawRingLayouts(p,count,()=>.999999,now);
    assert.equal(draw.ids.length,count);
    for(const id of draw.ids){
     assert.equal(slotCoverage(getSlotLayout(id)),status.maxCoverage);
     assert.equal(slotItemTier(getSlotLayout(id)),tier);
    }
    p=draw.growth;left-=count;
   }
   assert.equal(slotDrawStatus(p).drawLevel,lv+1);
   assert.equal(slotDrawStatus(p).drawXp,0);
  }
  const mythic=drawRingLayouts(p,1,()=>.999999,now);
  assert.equal(slotCoverage(getSlotLayout(mythic.ids[0])),12);
  assert.equal(slotItemTier(getSlotLayout(mythic.ids[0])),tier);
  p=mythic.growth;
  assert.equal(slotDrawStatus(p).drawLevel,45);
  assert.equal(slotDrawStatus(p).canPromote,tier<2);
  const previous=p;p=promoteSlotDraw(p,now);
  assert.equal(p.slotShards,previous.slotShards);
  assert.deepEqual(p.slotInventory,previous.slotInventory);
  assert.equal(slotDrawStatus(p).drawTier,Math.min(2,tier+1));
 }
 assert.equal(slotDrawStatus(p).totalDraws,6573);
 assert.equal(slotDrawStatus(p).finalTier,true);
 assert.deepEqual(promoteSlotDraw(p,now),p);
});

test('V101 advertised odds match rolls and all five grades unlock within each of three tiers',()=>{
 const state=(tier,draws)=>save({...save(),slotDrawV96:{schema:101,tier,draws,totalDraws:draws}});
 for(const [tier,gate] of [[0,SLOT_DRAW_STAGE_TARGET],[1,2250],[2,2250]]){
  for(const [grade,level] of [[4,0],[6,3],[8,5],[10,10],[12,18]]){
   const draws=slotDrawLevelThreshold(level,tier),p=state(tier,draws),rows=slotDrawOdds(p);
   assert.equal(slotDrawStatus(p).maxCoverage,grade);
   if(draws>0)assert.equal(slotDrawStatus(state(tier,draws-1)).maxCoverage,grade-2);
   assert.deepEqual(rows.map(({grade,unlockTier,unlockLevel})=>[grade,unlockTier,unlockLevel]),[[4,tier,0],[6,tier,3],[8,tier,5],[10,tier,10],[12,tier,18]]);
   assert.equal(new Set(rows.flatMap(({outcomes})=>outcomes.map(x=>x.id))).size,20);
   let offset=0;
   for(const row of rows){
    assert.equal(row.unlocked,row.grade<=grade);
    assert.ok(Math.abs(row.outcomes.reduce((sum,item)=>sum+item.probability,0)-row.probability)<1e-12);
    for(const {id,probability,conditionalProbability} of row.outcomes){
     assert.equal(slotItemTier(getSlotLayout(id)),tier);
     if(row.unlocked){
      assert.equal(rollSlotLayout(()=>offset+probability/2,p),id);
      assert.ok(Math.abs(probability/row.probability-conditionalProbability)<1e-12);
     }else assert.deepEqual([probability,conditionalProbability],[0,0]);
     offset+=probability;
    }
   }
   assert.ok(Math.abs(offset-1)<1e-12);
  }
  assert.deepEqual(slotDrawOdds(state(tier,gate)).map(x=>x.probability),(tier?[.02,.15,.19,.23,.41]:[.08,.14,.16,.21,.41]));
 }
});

test('V96 progression migration retains legacy non-Mythic gates, draws, stock and levels',()=>{
 for(const [tier,coverage] of [[0,6],[1,8],[2,10],[3,10]]){
  const p=save({...save(),slotInventory:{starter:2},slotLevels:{'starter:0':4},slotDrawV96:{tier,draws:2,totalDraws:900}});
  const status=slotDrawStatus(p);
  assert.equal(status.maxCoverage,coverage);
  assert.equal(status.totalDraws,900);
  assert.equal(status.tierDraws,tier===3?500:2);
  assert.equal(p.slotInventory.starter,2);assert.equal(p.slotLevels['starter:0'],4);
  assert.deepEqual(save(JSON.parse(JSON.stringify(p))),p);
 }
 const ready=save({...save(),slotDrawV96:{tier:2,draws:500,totalDraws:850}});
 assert.equal(slotDrawStatus(ready).canPromote,false);
 assert.equal(slotDrawStatus(promoteSlotDraw(ready,now)).maxCoverage,10);
});

test('reinforcement consumes only selected spare slots across grades and retains fractional progress',()=>{
 const base=save({...save(),ringLayouts:['starter','twin'],ringCopies:[0,0],
  slotInventory:{starter:5,twin:1,'rare-three':2,'epic-pair':2,'legend-pair':2,'full-pair':1},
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
 const mixed=reinforceSlot(partial.growth,'starter',4,[{id:'starter',copy:1},{id:'epic-pair',copy:1},{id:'legend-pair',copy:1}],now);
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

test('slot odds stay normalized and swap the common share for Mythic smoothly after unlock',()=>{
 const eps=1e-12;
 for(let tier=0;tier<=2;tier++){
  let previous=null,spotted=0;
  for(let level=0;level<=SLOT_DRAW_MAX_LEVEL;level++){
   const p=save({slotPoolV96:true,slotDrawV96:{schema:101,tier,draws:slotDrawLevelThreshold(level,tier),totalDraws:SLOT_DRAW_STAGE_TARGET*tier+slotDrawLevelThreshold(level,tier)}}),rows=slotDrawOdds(p);
   assert.ok(rows.every(r=>r.probability>=0&&r.probability<=1));
   assert.ok(Math.abs(rows.reduce((a,r)=>a+r.probability,0)-1)<eps);
   let edge=0;
   for(const r of rows)for(const pick of r.outcomes){
    if(pick.probability>0)assert.equal(rollSlotLayout(()=>edge+pick.probability/2,p),pick.id);
    edge+=pick.probability;
   }
   const rates=rows.map(x=>x.probability);
   if(level<18)assert.equal(rates[4],0);
   if(level===18)assert.equal(rates[4],.20);
   if(level>18){
    assert.ok(rates[0]<previous[0]);
    assert.ok(rates[4]>previous[4]&&rates[4]-previous[4]<=.025);
   }
   if(level===45){
    assert.deepEqual(rates,(tier?[.02,.15,.19,.23,.41]:[.08,.14,.16,.21,.41]));
    assert.ok(rows[4].outcomes.every(outcome=>Math.abs(outcome.probability-.1025)<eps));
    for(let i=0;i<1000;i++){
     if(slotCoverage(getSlotLayout(rollSlotLayout(()=>(i+.5)/1000,p)))===12)spotted++;
    }
    assert.equal(spotted,410);
   }
   previous=rates;
  }
 }
});

test('real paid 500-slot-draw entry uses the same 41 percent at Lv.45',()=>{
 const p=save({slotPoolV96:true,slotShards:500*GACHA_COST,slotDrawV96:{schema:101,tier:2,draws:2250,totalDraws:6570}});
 let i=0;
 const result=drawRingLayouts(p,500,()=>(i+++.5)/500,now);
 assert.equal(result.ids.length,500);
 assert.equal(result.ids.filter(id=>slotCoverage(getSlotLayout(id))===12).length,205);
 assert.ok(result.ids.every(id=>slotItemTier(getSlotLayout(id))===2));
 assert.equal(result.growth.slotDrawV96.totalDraws,7070);
});
