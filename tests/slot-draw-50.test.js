import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,drawRingLayouts} from '../src/games/star-breaker/core/growthV31.js';
import {GACHA_COST,SLOT_DRAW_LEVEL_COSTS,slotDrawLevelThreshold,slotDrawStatus} from '../src/games/star-breaker/core/slotLayouts.js';
const at=draws=>normalizeGrowth({slotPoolV96:true,slotShards:1000*GACHA_COST,slotDrawV96:{schema:101,tier:0,draws,totalDraws:draws}});
test('slot levels use an initial 10,15,20 ramp and a 50-draw ceiling without losing lifetime counts',()=>{
 assert.deepEqual(SLOT_DRAW_LEVEL_COSTS.slice(0,10),[10,15,20,25,30,35,40,45,50,50]);
 assert.deepEqual([0,1,2,3,10,18,30].map(lv=>slotDrawLevelThreshold(lv)),[0,10,25,45,320,720,1320]);
 for(let l=0;l<30;l++){
  const next=slotDrawLevelThreshold(l+1),p=at(next-1),d=slotDrawStatus(p);
  assert.equal(d.drawLevel,l);assert.equal(d.drawXpTarget,SLOT_DRAW_LEVEL_COSTS[l]);assert.equal(d.drawXp,d.drawXpTarget-1);
  const after=slotDrawStatus(drawRingLayouts(p,1,()=>0,Date.UTC(2026,11,13),0,{clamped:true}).growth);
  assert.equal(after.drawLevel,l+1);assert.equal(after.drawXp,0);
 }
 const legacy=slotDrawStatus(at(2499));
 assert.equal(legacy.drawLevel,30);assert.equal(legacy.tierDraws,1320);assert.equal(legacy.totalDraws,2499);assert(legacy.canPromote);
});

test('a single 500-pull batch upgrades odds at the same boundaries as individual pulls',async()=>{
 const {getSlotLayout,slotCoverage}=await import('../src/games/star-breaker/core/slotLayouts.js');
 const grades=draws=>draws.ids.map(id=>slotCoverage(getSlotLayout(id)));
 const bulk=drawRingLayouts(at(0),500,()=>.999999);
 assert.equal(bulk.ids.length,500);
 const sampled=grades(bulk);
 for(const [index,expected] of [[0,4],[44,4],[45,6],[99,6],[100,8],[319,8],[320,10],[499,10]])assert.equal(sampled[index],expected);
 assert.deepEqual(grades(drawRingLayouts(at(719),10,()=>.999999)),[10,...Array(9).fill(12)]);
 const extra=drawRingLayouts(at(44),10,()=>0,Date.UTC(2026,11,13),0,{extraLevel:50});
 assert.equal(extra.ids.length,20);
 assert.equal(slotDrawStatus(extra.growth).totalDraws,54);
});

test('promotions one and two keep 50 draws for every level and 1,500 to max',()=>{
 for(const tier of [1,2])for(let lv=0;lv<=30;lv++){
  const draws=50*lv,d=slotDrawStatus({slotDrawV96:{schema:101,tier,draws,totalDraws:draws+1320}});
  assert.equal(slotDrawLevelThreshold(lv,tier),draws);
  assert.equal(d.drawLevel,lv);assert.equal(d.drawXpTarget,lv===30?0:50);
  assert.equal(d.levelDrawTarget,1500);assert.equal(d.tierDraws,draws);
 }
});
