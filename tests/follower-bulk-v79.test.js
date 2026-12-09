import assert from 'node:assert/strict';
import test from 'node:test';
import {drawFollowerEggs,drawRingLayouts,normalizeGrowth,GACHA_COST,FOLLOWER_DRAW_COUNTS} from '../src/games/star-breaker/core/growthV31.js';
import {SHARED_SLOT_MAX_STOCK} from '../src/games/star-breaker/core/slotLayouts.js';
const t=Date.UTC(2026,11,7);
const make=overrides=>normalizeGrowth({...normalizeGrowth({},t),followerEggShards:50000,slotShards:50000,...overrides},t);
test('player can select exactly 1, 10, 50 and 500 draws',()=>{
 assert.deepEqual(FOLLOWER_DRAW_COUNTS,[1,10,50,500]);
 for(const ring of [0,1])for(const retired of [5,100])assert.deepEqual(drawRingLayouts(make(),retired,()=>assert.fail('retired preset must not roll'),t,ring).ids,[]);
});
test('follower batch only accepts configured counts, charges exact chips, and adds every outcome',()=>{
 for(const n of FOLLOWER_DRAW_COUNTS){
  let i=0;const orig=make(),{growth,items}=drawFollowerEggs(orig,n,()=>((i++%5)+.5)/5,t);
  assert.equal(items.length,n);assert.equal(new Set(items.map(v=>v.id)).size,n);
  assert.equal(i,n);assert.equal(growth.followerEggShards,50000-n*GACHA_COST);
  assert.equal(growth.followers.length,orig.followers.length+n);
  assert.equal(growth.followerRecruited,orig.followerRecruited+n);
  assert.equal(orig.followerEggShards,50000);
 }
 const almost=make({followerEggShards:2499}),failed=drawFollowerEggs(almost,50,()=>assert.fail('must not roll'),t);
 assert.deepEqual(failed.items,[]);assert.deepEqual(failed.growth,almost);
 for(const retired of [5,100])assert.deepEqual(drawFollowerEggs(make(),retired,()=>assert.fail('must not roll'),t).items,[]);
});
test('both legacy area callers charge the same pooled fragments and award all drawn items',()=>{
 for(const ring of [0,1])for(const n of FOLLOWER_DRAW_COUNTS){
  const original=make(),{growth,ids}=drawRingLayouts(original,n,()=>0,t,ring);
  assert.equal(ids.length,n);assert.equal(growth.slotInventory[ids[0]],original.slotInventory[ids[0]]+n);
  assert.equal(growth.slotShards,50000-n*GACHA_COST);
 }
 const orig=make({slotShards:499}),fail=drawRingLayouts(orig,10,()=>assert.fail('must not roll'),t,1);
 assert.deepEqual(fail.ids,[]);assert.deepEqual(fail.growth,orig);
});
test('slot batch preflights inventory quota without charging or awarding a partial batch',()=>{
 const base=make({slotInventory:{starter:SHARED_SLOT_MAX_STOCK-2}});
 const {growth,ids}=drawRingLayouts(base,10,()=>0,t,1);
 assert.deepEqual(ids,[]);assert.deepEqual(growth,base);
});

test('500 draws cannot cross a pending promotion, and the clamped draw uses only the remaining shards',()=>{
 const initial=make({slotDrawV96:{schema:101,tier:0,draws:2700,totalDraws:2700}});
 const blocked=drawRingLayouts(initial,500,()=>assert.fail('must not roll across promotion'),t);
 assert.deepEqual(blocked.ids,[]);
 assert.equal(blocked.growth.slotShards,initial.slotShards);
 const quote=drawRingLayouts(initial,300,()=>0,t,0,{clamped:true});
 assert.equal(quote.ids.length,300);
 assert.equal(quote.growth.slotShards,initial.slotShards-300*GACHA_COST);
 assert.equal(quote.growth.slotDrawV96.draws,3000);
});
