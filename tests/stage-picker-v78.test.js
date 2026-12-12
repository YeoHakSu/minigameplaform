import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign,stageLimit,STAGE_COUNT} from '../src/games/star-breaker/core/campaignV30.js';
import {stagePickerPage,chapterPageForStage,chapterStageLabel,stageJumpId,stageChapter,chapterJumpPage} from '../src/games/star-breaker/core/stagePickerV78.js';

test('a picker page shows one chapter of ten without changing saved stage IDs',()=>{
 const p=normalizeCampaign({cleared:[1,10,11,494,500],selectedStage:494});
 const first=stagePickerPage(0,STAGE_COUNT,stageLimit(p),p.clear,p.selectedStage);
 const last=stagePickerPage(chapterPageForStage(p.selectedStage),STAGE_COUNT,stageLimit(p),p.clear,p.selectedStage);
 assert.deepEqual(first.tiles.filter(t=>t.cleared).map(t=>t.id),[1,10]);
 assert.deepEqual([last.start,last.end,last.page,last.tiles.length],[491,500,49,10]);
 assert.deepEqual(last.tiles[3],{id:494,cleared:true,locked:false,selected:true});
 assert.equal(last.tiles.at(-1).cleared,true);
});

test('lock state remains separate from clear state on chapter pages',()=>{
 const p=stagePickerPage(0,500,2,[1],2);
 assert.deepEqual(p.tiles.slice(0,3),[
  {id:1,cleared:true,locked:false,selected:false},
  {id:2,cleared:false,locked:false,selected:true},
  {id:3,cleared:false,locked:true,selected:false}
 ]);
 assert.equal(stagePickerPage(100,500,2,[1],2).end,500);
 assert.equal(new Set(Array.from({length:50},(_,i)=>stageChapter(i*10+1).ko)).size,50);
});

test('chapter names roundtrip all campaign stage IDs and direct entry keeps legacy numeric jumps',()=>{
 for(let id=1;id<=500;id++)assert.equal(stageJumpId(chapterStageLabel(id),500),id);
 assert.deepEqual([1,10,11,494,500].map(chapterStageLabel),['1-1','1-10','2-1','50-4','50-10']);
 for(const input of ['','0','501','1-0','0-1','1-11','51-1','3.7','6e1','anything'])assert.equal(stageJumpId(input,500),null);
 assert.equal(stageJumpId(' 50–4 ',500),494);
 assert.equal(stageJumpId('494',500),494);
});

test('the 50 chapter route climbs from Earth through lunar and quantum regions',()=>{
 const titles=[1,11,21,131,181,291,391,401,491].map(s=>stageChapter(s).ko);
 assert.deepEqual(titles,['지구 전초기지','붉은 사막','푸른 빙하','우주의 문턱','달의 고요 바다','별 사이의 공허','우주적 황혼','양자 관측소','우주 너머의 여명']);
 assert.equal(stageChapter(500).id,50);
});

test('the Earth ascent chapters use familiar names but keep their stage bounds and route sequence',()=>{
 const names=['폭풍 구름','구름 위','별똥별','우주의 문턱','오로라','지구 궤도'];
 for(const [i,name] of names.entries()){
  const id=11+i, first=(id-1)*10+1, last=id*10;
  assert.deepEqual([stageChapter(first).id,stageChapter(first).ko,stageChapter(last).id,stageChapter(last).ko],[id,name,id,name]);
 }
 assert.equal(stageChapter(100).ko,'지평선의 황혼');
 assert.equal(stageChapter(161).ko,'궤도 잔해');
});

test('chapter-only jump accepts pages 1–50 and rejects stage codes',()=>{
 assert.equal(chapterJumpPage('1',49),0);assert.equal(chapterJumpPage('50',49),49);
 for(const invalid of ['0','51','9-1','1.5','',999])assert.equal(chapterJumpPage(invalid,49),null);
});
