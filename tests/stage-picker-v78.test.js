import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign,stageLimit,STAGE_COUNT} from '../src/games/star-breaker/core/campaignV30.js';
import {stagePickerPage} from '../src/games/star-breaker/core/stagePickerV78.js';

test('sparse real beta save displays 50 stage tiles per page and exact clear records',()=>{
 const p=normalizeCampaign({cleared:[1,51],selectedStage:51});
 const limit=stageLimit(p);
 const a=stagePickerPage(0,STAGE_COUNT,limit,p.clear,p.selectedStage);
 const b=stagePickerPage(1,STAGE_COUNT,limit,p.clear,p.selectedStage);
 assert.equal(a.tiles.length,50);
 assert.equal(b.tiles.length,50);
 assert.deepEqual(a.tiles.filter(t=>t.cleared).map(t=>t.id),[1]);
 assert.equal(a.tiles.at(-1).id,50);
 assert.deepEqual(b.tiles[0],{id:51,cleared:true,locked:false,selected:true});
 assert.equal(b.end,100);
 assert.equal(b.tiles.some(t=>t.locked),false);
});
test('tiles honor the original unlock limit independently of saved clear status',()=>{
 const p=stagePickerPage(0,500,2,[1],2);
 assert.deepEqual(p.tiles.slice(0,3),[
  {id:1,cleared:true,locked:false,selected:false},
  {id:2,cleared:false,locked:false,selected:true},
  {id:3,cleared:false,locked:true,selected:false}
 ]);
 assert.equal(stagePickerPage(100,500,2,[1],2).end,500);
});
