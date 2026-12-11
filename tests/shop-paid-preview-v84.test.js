import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CRYSTAL_PREVIEW_PACKS,DUNGEON_PASS_PREVIEW,DRAW_PREVIEW_PACKS} from '../src/ShopPaidPreviewV84.js';

test('Korean preview shows progressively better value through seven crystal packs',()=>{
 assert.deepEqual(CRYSTAL_PREVIEW_PACKS.map(({krw,crystals})=>[krw,crystals]),[
  [1500,54],[4900,189],[9900,405],[19900,864],[49900,2268],[69900,3348],[99900,4968],
 ]);
 assert.equal(CRYSTAL_PREVIEW_PACKS[0].bonusRate,0);
 for(let i=1;i<CRYSTAL_PREVIEW_PACKS.length;i++){
  assert.ok(CRYSTAL_PREVIEW_PACKS[i].bonusRate>CRYSTAL_PREVIEW_PACKS[i-1].bonusRate);
 }
});
test('dungeon and draw previews display exact proposals and 50 material draw equivalents',()=>{
 assert.deepEqual(DUNGEON_PASS_PREVIEW,{krw:2400,quantity:3,dailyUsesPerDungeon:1});
 assert.deepEqual(DRAW_PREVIEW_PACKS.map(({id,krw,chips,draws,weeklyPurchases})=>[id,krw,chips,draws,weeklyPurchases]),[
  ['equipment',4900,500,10,1],['follower',4900,500,10,1],['ring1',4900,500,10,1],['ring2',4900,250,5,1],
 ]);
});

test('each active dungeon has its own one-ticket price preview, separate from the shared pack',async()=>{
 const {DUNGEON_SPECIFIC_PASS_PREVIEWS}=await import('../src/ShopPaidPreviewV84.js');
 assert.deepEqual(DUNGEON_SPECIFIC_PASS_PREVIEWS.map(pack=>pack.kind),[0,1,3,2]);
 assert.equal(new Set(DUNGEON_SPECIFIC_PASS_PREVIEWS.map(pack=>pack.name)).size,4);
 assert.ok(DUNGEON_SPECIFIC_PASS_PREVIEWS.every(pack=>pack.quantity===1&&pack.krw===800));
});
