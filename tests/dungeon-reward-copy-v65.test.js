import test from 'node:test';
import assert from 'node:assert/strict';
import {dungeonRewardParts} from '../src/dungeonRewardV65.js';
import {dungeonInfo,rewardDungeon} from '../src/games/star-breaker/core/growthV31.js';
import {translate} from '../src/localeTextV49.js';

const contents=(info,focus,receipt)=>dungeonRewardParts(info,focus,2,receipt).map(({label,amount})=>[label,amount]);
test('five reward previews match their dungeon purpose',()=>{
 const labels=id=>dungeonRewardParts(dungeonInfo(id)).map(x=>x.label);
 assert.deepEqual(labels(1),['장비 열쇠 조각','골드']);
 assert.deepEqual(labels(2),['연구 시간 단축']);
 assert.deepEqual(labels(3),['1번 슬롯 조각','골드']);
 assert.deepEqual(labels(4),['부하 알 조각','골드']);
 assert.deepEqual(labels(5),['다음 전투 시작 골드']);
});
test('focused and ordinary reward previews show the two independent currencies accurately',()=>{
 assert.deepEqual(contents(dungeonInfo(3),'outer'),[['1번 슬롯 조각',20],['골드',10]]);
 const info=dungeonInfo(18);
 assert.deepEqual(contents(info,'both'),[['1번 슬롯 조각',26],['2번 슬롯 조각',26],['골드',16]]);
 assert.deepEqual(contents(info,'outer'),[['2번 슬롯 조각',34],['골드',16]]);
});
test('receipt quantities replace predictions, including carry from focused exchange',()=>{
 const now=Date.UTC(2026,11,6,9);
 const raw={slotRewardFocus:'outer',slotOuterUnlocked:true,slotFocusRemainder:2,clears:[0,0,4,0,0]};
 const result=rewardDungeon(raw,18,'test-focused',now,true);
 assert.ok(result.awarded);
 assert.equal(result.reward.slot1Amount,0);
 assert.equal(result.reward.slot2Amount,18);
 assert.deepEqual(contents(dungeonInfo(18),'outer',result.reward),[['2번 슬롯 조각',18],['골드',8]]);
});
test('multiple starting gold sweeps show individual non-stacking boosts',()=>{
 assert.deepEqual(dungeonRewardParts(dungeonInfo(5),'both',2,{amount:60,bonusCoins:0}),[
  {label:'다음 전투 시작 골드',amount:30,repeat:2},
 ]);
});
test('new dungeon reward labels and focus options are localized',()=>{
 for(const locale of ['en','ja','zh-CN','es','fr','de','pt']){
  for(const key of ['부하 보급 기지','장비 열쇠 조각','부하 알 조각','1번 슬롯 조각','2번 슬롯 조각','2번 조각에 집중','4단계 첫 클리어: 2번 영역과 기본 슬롯 해금']){
   assert.notEqual(translate(key,locale),key,locale+' '+key);
  }
 }
});
