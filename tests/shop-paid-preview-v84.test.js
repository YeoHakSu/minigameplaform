import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CRYSTAL_PREVIEW_PACKS,DUNGEON_PASS_PREVIEW,DRAW_PREVIEW_PACKS} from '../src/ShopPaidPreviewV84.js';

test('active Korean preview holds the largest crystal pack from the launch list',()=>{
 assert.deepEqual(CRYSTAL_PREVIEW_PACKS.map(({krw,crystals})=>[krw,crystals]),[
  [1500,100],[4900,350],[9900,750],[19900,1600],
 ]);
});
test('dungeon and draw previews display exact proposals and 50 material draw equivalents',()=>{
 assert.deepEqual(DUNGEON_PASS_PREVIEW,{krw:2400,quantity:3,dailyUsesPerDungeon:1});
 assert.deepEqual(DRAW_PREVIEW_PACKS.map(({id,krw,chips,draws,weeklyPurchases})=>[id,krw,chips,draws,weeklyPurchases]),[
  ['equipment',4900,500,10,1],['follower',4900,500,10,1],['ring1',4900,500,10,1],['ring2',4900,250,5,1],
 ]);
});
