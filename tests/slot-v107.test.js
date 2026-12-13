import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,duplicateSlotQuote,reinforceSlotDuplicates} from '../src/games/star-breaker/core/growthV31.js';
import {ringSlotMultiplier,slotDrawStatus,slotDrawOdds,slotMultiplier,slotReinforcementLevel,SLOT_REINFORCE_MAX} from '../src/games/star-breaker/core/slotLayouts.js';

test('V106 draw progress and equipped items are retained while the draw-level thresholds change',()=>{
 const p=normalizeGrowth({slotPoolV96:true,slotOuterUnlocked:true,slotDrawV96:{schema:101,tier:1,draws:1000,totalDraws:4000},slotInventory:{'starter-ascended':3},ringLayouts:['starter-ascended',null],slotLevels:{'starter-ascended:0':5}});
 assert.equal(slotDrawStatus(p).drawLevel,32);
 assert.equal(slotDrawStatus(p).maxDrawLevel,50);
 assert.equal(slotDrawStatus(p).canPromote,false);
 assert.equal(slotDrawStatus(p).totalDraws,4000);
 assert.equal(p.slotInventory['starter-ascended'],3);
 assert.equal(ringSlotMultiplier(p,0),1.9);
 assert.equal(slotDrawStatus(p).tierDraws,1000);
 assert.ok(slotDrawOdds(p)[4].probability>0);
});

test('all three tiers share Lv.1–5 and the requested exact attack multipliers',()=>{
 assert.equal(SLOT_REINFORCE_MAX,5);
 const expected=[[1,1.1,1.2,1.3,1.4],[1.5,1.6,1.7,1.8,1.9],[2,2.1,2.2,2.3,2.4]];
 for(const [tier,values] of expected.entries())assert.deepEqual([1,2,3,4,5].map(level=>slotMultiplier(level,tier)),values);
 assert.equal(slotReinforcementLevel(undefined),1);
 assert.equal(slotReinforcementLevel(10),5);
 const p={ringLayouts:['starter-exalted',null],ringCopies:[1,0],slotLevels:{'starter-exalted:1':0}};
 assert.equal(ringSlotMultiplier(p,0),2);
 assert.equal(ringSlotMultiplier(p,1),1);
});
test('unreinforced slots start at Lv.1; 100 spare copies reach Lv.5 with no overcharge',()=>{
 const p=normalizeGrowth({slotPoolV96:true,ringLayouts:['starter',null],slotInventory:{starter:102},slotLevels:{}});
 assert.equal(ringSlotMultiplier(p,0),1);
 assert.equal(duplicateSlotQuote(p,'starter').needed,10);
 let current=p,spent=0;
 for(const [i,cost] of [10,20,30,40].entries()){
  const quote=duplicateSlotQuote(current,'starter');
  assert.equal(slotReinforcementLevel(quote.level),i+1);
  assert.equal(quote.needed,cost);
  const next=reinforceSlotDuplicates(current,'starter',0,quote);
  assert.equal(next.result.used,cost);
  spent+=next.result.used;
  current=next.growth;
 }
 assert.equal(spent,100);
 assert.equal(current.slotInventory.starter,2);
 assert.equal(ringSlotMultiplier(current,0),1.4);
 assert.equal(duplicateSlotQuote(current,'starter').needed,0);
 const old=normalizeGrowth({...p,slotLevels:{'starter:0':8}});
 assert.equal(old.slotLevels['starter:0'],8);
 assert.equal(ringSlotMultiplier(old,0),1.4);
 assert.equal(duplicateSlotQuote(old,'starter').needed,0);
});
