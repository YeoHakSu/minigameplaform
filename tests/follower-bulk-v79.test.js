import assert from 'node:assert/strict';
import test from 'node:test';
import {drawFollowerEggs,drawRingLayouts,normalizeGrowth,GACHA_COST,FOLLOWER_DRAW_COUNTS} from '../src/games/star-breaker/core/growthV31.js';
const t=Date.UTC(2026,11,7);
const make=overrides=>normalizeGrowth({...normalizeGrowth({},t),followerEggShards:5000,slot1Shards:5000,slot2Shards:5000,...overrides},t);
test('player can select exactly 1, 10 and 50 draws',()=>{
 assert.deepEqual(FOLLOWER_DRAW_COUNTS,[1,10,50]);
 for(const ring of [0,1])for(const retired of [5,100])assert.deepEqual(drawRingLayouts(make(),retired,()=>assert.fail('retired preset must not roll'),t,ring).ids,[]);
});
test('follower batch only accepts configured counts, charges exact chips, and adds every outcome',()=>{
 for(const n of FOLLOWER_DRAW_COUNTS){
  let i=0;const orig=make(),{growth,items}=drawFollowerEggs(orig,n,()=>((i++%5)+.5)/5,t);
  assert.equal(items.length,n);assert.equal(new Set(items.map(v=>v.id)).size,n);
  assert.equal(i,n);assert.equal(growth.followerEggShards,5000-n*GACHA_COST);
  assert.equal(growth.followers.length,orig.followers.length+n);
  assert.equal(growth.followerRecruited,orig.followerRecruited+n);
  assert.equal(orig.followerEggShards,5000);
 }
 const almost=make({followerEggShards:2499}),failed=drawFollowerEggs(almost,50,()=>assert.fail('must not roll'),t);
 assert.deepEqual(failed.items,[]);assert.deepEqual(failed.growth,almost);
 for(const retired of [5,100])assert.deepEqual(drawFollowerEggs(make(),retired,()=>assert.fail('must not roll'),t).items,[]);
});
test('both slot rings charge only their own fragments and award all drawn items',()=>{
 for(const ring of [0,1])for(const n of FOLLOWER_DRAW_COUNTS){
  const original=make(),{growth,ids}=drawRingLayouts(original,n,()=>0,t,ring);
  const inventory=ring?'outerSlotInventory':'slotInventory';
  assert.equal(ids.length,n);assert.equal(growth[inventory][ids[0]],original[inventory][ids[0]]+n);
  assert.equal(growth.slot1Shards,5000-(ring===0?n*GACHA_COST:0));
  assert.equal(growth.slot2Shards,5000-(ring===1?n*GACHA_COST:0));
 }
 const orig=make({slot2Shards:499}),fail=drawRingLayouts(orig,10,()=>assert.fail('must not roll'),t,1);
 assert.deepEqual(fail.ids,[]);assert.deepEqual(fail.growth,orig);
});
test('slot batch preflights inventory quota without charging or awarding a partial batch',()=>{
 const base=make({outerSlotInventory:{starter:999997}});
 const {growth,ids}=drawRingLayouts(base,10,()=>0,t,1);
 assert.deepEqual(ids,[]);assert.deepEqual(growth,base);
});
