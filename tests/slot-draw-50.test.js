import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,drawRingLayouts} from '../src/games/star-breaker/core/growthV31.js';
import {GACHA_COST,SLOT_DRAW_MAX_LEVEL,SLOT_DRAW_LEVEL_COSTS,slotDrawLevelThreshold,slotDrawStatus} from '../src/games/star-breaker/core/slotLayouts.js';
const at=draws=>normalizeGrowth({slotPoolV96:true,slotShards:1000*GACHA_COST,slotDrawV96:{schema:101,tier:0,draws,totalDraws:draws}});
test('slot levels use an initial 7,8,9 ramp and a 50-draw ceiling without losing lifetime counts',()=>{
 assert.deepEqual(SLOT_DRAW_LEVEL_COSTS.slice(0,10),[7,8,9,10,11,12,13,14,15,16]);
 assert.deepEqual([0,1,2,3,10,18,30,45].map(lv=>slotDrawLevelThreshold(lv)),[0,7,15,24,115,282,827,1577]);
 for(let l=0;l<SLOT_DRAW_MAX_LEVEL;l++){
  const next=slotDrawLevelThreshold(l+1),p=at(next-1),d=slotDrawStatus(p);
  assert.equal(d.drawLevel,l);assert.equal(d.drawXpTarget,SLOT_DRAW_LEVEL_COSTS[l]);assert.equal(d.drawXp,d.drawXpTarget-1);
  const after=slotDrawStatus(drawRingLayouts(p,1,()=>0,Date.UTC(2026,11,13),0,{clamped:true}).growth);
  assert.equal(after.drawLevel,l+1);assert.equal(after.drawXp,0);
 }
 const legacy=slotDrawStatus(at(2499));
 assert.equal(legacy.drawLevel,50);assert.equal(legacy.tierDraws,1827);assert.equal(legacy.totalDraws,2499);assert(legacy.canPromote);
});

test('a single 500-pull batch upgrades odds at the same boundaries as individual pulls',async()=>{
 const {getSlotLayout,slotCoverage}=await import('../src/games/star-breaker/core/slotLayouts.js');
 const grades=draws=>draws.ids.map(id=>slotCoverage(getSlotLayout(id)));
 const bulk=drawRingLayouts(at(0),500,()=>.999999);
 assert.equal(bulk.ids.length,500);
 const sampled=grades(bulk);
 for(const [index,expected] of [[0,4],[23,4],[24,6],[44,6],[45,8],[114,8],[115,10],[281,10],[282,12],[499,12]])assert.equal(sampled[index],expected);
 assert.deepEqual(grades(drawRingLayouts(at(281),10,()=>.999999)),[10,...Array(9).fill(12)]);
 const extra=drawRingLayouts(at(44),10,()=>0,Date.UTC(2026,11,13),0,{extraLevel:50});
 assert.equal(extra.ids.length,20);
 assert.equal(slotDrawStatus(extra.growth).totalDraws,54);
});

test('promotions one and two start at nine and reach 1,873 draws at max',()=>{
 for(const tier of [1,2])for(let lv=0;lv<=SLOT_DRAW_MAX_LEVEL;lv++){
  const draws=slotDrawLevelThreshold(lv,tier),d=slotDrawStatus({slotDrawV96:{schema:101,tier,draws,totalDraws:draws+1320}});
  assert.equal(slotDrawLevelThreshold(lv,tier),draws);
  assert.equal(d.drawLevel,lv);assert.equal(d.drawXpTarget,lv===SLOT_DRAW_MAX_LEVEL?0:Math.min(50,9+lv+3*Math.max(0,lv-16)));
  assert.equal(d.levelDrawTarget,1873);assert.equal(d.tierDraws,draws);
 }
});

test('V202 gives each grade approximately a fifth of expected pre-promotion paid draws',async()=>{
 const {slotDrawOdds,SLOT_DRAW_GATES}=await import('../src/games/star-breaker/core/slotLayouts.js');
 for(let tier=0;tier<=2;tier++){
  const expected=Array(5).fill(0);
  for(let lvl=0;lvl<SLOT_DRAW_MAX_LEVEL;lvl++){
   const draws=slotDrawLevelThreshold(lvl,tier), next=slotDrawLevelThreshold(lvl+1,tier);
   const odds=slotDrawOdds({slotDrawV96:{schema:101,tier,draws,totalDraws:draws}});
   odds.forEach(({probability},i)=>expected[i]+=probability*(next-draws));
  }
  for(const count of expected)assert.ok(Math.abs(count-SLOT_DRAW_GATES[tier]/5)<.03);
 }
});

test('older saves retain wallet, lifetime draws, items and earned progress',()=>{
 for(const tier of [0,1,2]){
  const draws=tier?1500:1320;
  const raw={slotPoolV96:true,slotShards:700,slotInventory:{'mythic-cross':2},slotDrawV96:{schema:101,tier,draws,totalDraws:5000}};
  const p=normalizeGrowth(raw);
  assert.equal(p.slotShards,700);
  assert.equal(p.slotInventory['mythic-cross'],2);
  assert.equal(slotDrawStatus(p).drawLevel,tier?42:39);
  assert.equal(slotDrawStatus(p).drawTier,tier);
  assert.equal(slotDrawStatus(p).totalDraws,5000);
  assert.equal(slotDrawStatus(p).tierDraws,draws);
 }
});
