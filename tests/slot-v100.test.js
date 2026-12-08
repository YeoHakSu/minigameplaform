import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeGrowth,duplicateSlotQuote,duplicateSlotBatchQuote,reinforceSlotDuplicates,batchReinforceSlotDuplicates,canEquipSlotLayout} from '../src/games/star-breaker/core/growthV31.js';
import {slotDrawStatus} from '../src/games/star-breaker/core/slotLayouts.js';

const now=Date.UTC(2026,11,8),save=raw=>normalizeGrowth(raw,now);
const fixture=()=>save({slotPoolV96:true,ringLayouts:['starter','twin-ascended'],ringCopies:[8,0],
 slotInventory:{starter:65,'starter-ascended':20,'twin-ascended':3,balanced:1},
 slotLocks:{'starter:2':true,'starter-ascended:0':true},
 slotLevels:{'starter:3':2,'starter-ascended:1':1},
 slotReinforcementXp:{'starter:4':1,'starter:8':2}});

test('single duplicate reinforcement retains protected copies, legacy XP, and the new equipped index',()=>{
 const p=fixture(),quote=duplicateSlotQuote(p,'starter');
 assert.equal(quote.copy,8);
 assert.equal(quote.available,61);assert.equal(quote.needed,10);
 assert.deepEqual(quote.indices,[0,1,5,6,7,9,10,11,12,13]);
 const {growth,result}=reinforceSlotDuplicates(p,'starter',8,quote,now);
 assert.equal(result.nextLevel,1);assert.equal(growth.slotInventory.starter,55);
 assert.equal(result.copy,3);assert.deepEqual(growth.ringCopies,[3,0]);
 assert.deepEqual(growth.slotReinforcementXp,{'starter:2':1,'starter:3':2});
 assert.equal(growth.slotLevels['starter:1'],2);assert.equal(growth.slotLocks['starter:0'],true);
 assert.equal(growth.slotInventory['starter-ascended'],20);
 assert.equal(canEquipSlotLayout(p,1,'starter-ascended',2),false);
 assert.deepEqual(save(growth),growth);
});

test('batch reviews and then consumes exact eligible same-tier materials without last-copy, rank, XP or lock loss',()=>{
 const p=fixture(),preview=duplicateSlotBatchQuote(p);
 assert.equal(preview.total,60);assert.equal(preview.rows.length,1);
 const {growth,result}=batchReinforceSlotDuplicates(p,preview,now);
 assert.equal(result.total,60);
 assert.equal(growth.slotInventory.starter,5);assert.equal(growth.slotInventory.balanced,1);
 assert.equal(growth.slotInventory['starter-ascended'],20);
 assert.equal(growth.slotLevels['starter:1'],2);assert.equal(growth.slotLevels['starter:3'],3);
 assert.equal(growth.slotLocks['starter:0'],true);
 assert.deepEqual(growth.slotReinforcementXp,{'starter:2':1,'starter:3':2});
 const stale=save({...p,slotLocks:{...p.slotLocks,'starter:0':true}});
 assert.equal(batchReinforceSlotDuplicates(stale,preview,now).result,null);
});

test('V99 paid or upgraded stock, old tier unlock and counters remain intact',()=>{
 let p=fixture();
 p=save({...p,slotDrawV96:{schema:97,tier:3,draws:9,totalDraws:894}});
 assert.deepEqual(p.slotInventory,fixture().slotInventory);
 assert.deepEqual(p.slotLevels,fixture().slotLevels);
 assert.deepEqual(p.slotReinforcementXp,fixture().slotReinforcementXp);
 assert.equal(slotDrawStatus(p).drawTier,2);assert.equal(slotDrawStatus(p).tierDraws,9);
 assert.equal(slotDrawStatus(p).maxCoverage,12);assert.equal(slotDrawStatus(p).totalDraws,894);
 assert.deepEqual(p,save(p));
});

test('V101 migration preserves actual past draws, tiers, equipment and rarity without inflating progress',()=>{
 const old=save({...fixture(),slotDrawV96:{schema:100,tier:1,draws:185,totalDraws:450,legacyCoverage:0}});
 assert.equal(slotDrawStatus(old).drawTier,1);
 assert.equal(slotDrawStatus(old).tierDraws,185);
 assert.equal(slotDrawStatus(old).totalDraws,450);
 assert.equal(slotDrawStatus(old).drawLevel,1);
 assert.equal(slotDrawStatus(old).drawXp,85);
 assert.equal(slotDrawStatus(old).maxCoverage,12);
 assert.deepEqual(old.ringLayouts,fixture().ringLayouts);
 assert.deepEqual(old.slotInventory,fixture().slotInventory);
 assert.deepEqual(old,save(old));
});
