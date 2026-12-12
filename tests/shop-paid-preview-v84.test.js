import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CRYSTAL_PREVIEW_PACKS,DUNGEON_PASS_BUNDLE} from '../src/ShopPaidPreviewV84.js';

test('Korean preview shows progressively better value through five crystal packs',()=>{
 assert.deepEqual(CRYSTAL_PREVIEW_PACKS.map(({krw,crystals})=>[krw,crystals]),[
  [4900,140],[9900,300],[19900,650],[49900,1800],[99000,3800],
 ]);
 assert.equal(CRYSTAL_PREVIEW_PACKS[0].bonusRate,0);
 for(let i=1;i<CRYSTAL_PREVIEW_PACKS.length;i++){
  assert.ok(CRYSTAL_PREVIEW_PACKS[i].bonusRate>CRYSTAL_PREVIEW_PACKS[i-1].bonusRate);
 }
});
test('one Korean paid dungeon bundle includes two passes for each active dungeon only',()=>{
 assert.equal(DUNGEON_PASS_BUNDLE.krw,9900);
 assert.equal(DUNGEON_PASS_BUNDLE.quantityPerDungeon,2);
 assert.equal(DUNGEON_PASS_BUNDLE.totalQuantity,8);
 assert.deepEqual(DUNGEON_PASS_BUNDLE.entries.map(x=>x.kind),[0,1,3,2]);
 assert.ok(DUNGEON_PASS_BUNDLE.entries.every(x=>x.quantity===2&&!Object.hasOwn(x,'krw')));
});
