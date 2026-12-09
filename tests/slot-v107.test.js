import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth} from '../src/games/star-breaker/core/growthV31.js';
import {ringSlotMultiplier,slotDrawStatus,slotDrawOdds,slotMultiplier,SLOT_REINFORCE_MAX} from '../src/games/star-breaker/core/slotLayouts.js';

test('V106 draw progress and equipped items are not reset or advanced by the cap increase',()=>{
 const p=normalizeGrowth({slotPoolV96:true,slotOuterUnlocked:true,slotDrawV96:{schema:101,tier:1,draws:2000,totalDraws:4000},slotInventory:{'starter-ascended':3},ringLayouts:['starter-ascended',null],slotLevels:{'starter-ascended:0':5}});
 assert.equal(slotDrawStatus(p).drawLevel,20);
 assert.equal(slotDrawStatus(p).maxDrawLevel,30);
 assert.equal(slotDrawStatus(p).canPromote,false);
 assert.equal(slotDrawStatus(p).totalDraws,4000);
 assert.equal(p.slotInventory['starter-ascended'],3);
 assert.equal(ringSlotMultiplier(p,0),2.1);
 assert.equal(slotDrawOdds(p)[4].probability,.14);
});

test('all three tiers improve baseline potency without changing the reinforcement cap',()=>{
 assert.equal(SLOT_REINFORCE_MAX,10);
 assert.deepEqual([0,1,2].map(tier=>slotMultiplier(0,tier)),[1,1.6,2.2]);
 assert.equal(slotMultiplier(SLOT_REINFORCE_MAX),2);
 const p={ringLayouts:['starter-exalted',null],ringCopies:[1,0],slotLevels:{'starter-exalted:1':0}};
 assert.equal(ringSlotMultiplier(p,0),2.2);
 assert.equal(ringSlotMultiplier(p,1),1);
});
