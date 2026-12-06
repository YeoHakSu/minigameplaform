import test from 'node:test';
import assert from 'node:assert/strict';
import {dungeonRewardParts} from '../src/dungeonRewardV65.js';
import {dungeonInfo,rewardDungeon} from '../src/games/star-breaker/core/growthV31.js';
import {translate} from '../src/localeTextV49.js';

const contents=(info,count,receipt)=>dungeonRewardParts(info,count,receipt).map(({label,amount})=>[label,amount]);
test('five reward previews match their dungeon purpose',()=>{
 const labels=id=>dungeonRewardParts(dungeonInfo(id)).map(x=>x.label);
 assert.deepEqual(labels(1),['장비 열쇠 조각','골드']);
 assert.deepEqual(labels(2),['연구 시간 단축']);
 assert.deepEqual(labels(3),['1번 슬롯 조각','골드']);
 assert.deepEqual(labels(4),['부하 알 조각','골드']);
 assert.deepEqual(labels(5),['다음 전투 시작 골드']);
});
test('fixed slot split preserves totals and increases zone 2 share strictly across tiers 4–10',()=>{
 const pairs=[[10,0],[11,0],[12,0],[16,10],[15,13],[15,15],[14,18],[14,20],[13,23],[11,27]];
 let last=0;
 for(const [i,pair] of pairs.entries()){
  const info=dungeonInfo(i*5+3);
  assert.deepEqual([info.slot1Amount,info.slot2Amount],pair);
  const total=pair[0]+pair[1];
  assert.equal(total,(i+10)*(i>=3?2:1));
  if(i>=3){assert.ok(pair[1]/total>last);last=pair[1]/total;}
 }
 assert.deepEqual(contents(dungeonInfo(3),2),[['1번 슬롯 조각',20],['골드',10]]);
 assert.deepEqual(contents(dungeonInfo(18),2),[['1번 슬롯 조각',32],['2번 슬롯 조각',20],['골드',16]]);
});
test('first-clear and sweep receipts match preview regardless of prior focus preference',()=>{
 const now=Date.UTC(2026,11,6,9),info=dungeonInfo(18),raw={slotRewardFocus:'outer',slotFocusRemainder:2,clears:[0,0,3,0,0]};
 const clear=rewardDungeon(raw,18,'test-first-clear',now);
 assert.ok(clear.awarded);assert.equal(clear.reward.outerUnlocked,true);
 assert.deepEqual(contents(info,1,clear.reward),contents(info,1));
 const sweep=rewardDungeon(clear.growth,18,'test-sweep',now,true);
 assert.ok(sweep.awarded);assert.equal(sweep.reward.outerUnlocked,false);
 assert.deepEqual(contents(info,1,sweep.reward),contents(info,1));
});
test('multiple starting gold sweeps show individual non-stacking boosts',()=>{
 assert.deepEqual(dungeonRewardParts(dungeonInfo(5),2,{amount:60,bonusCoins:0}),[
  {label:'다음 전투 시작 골드',amount:30,repeat:2},
 ]);
});
test('new dungeon reward labels and unlock notice are localized',()=>{
 for(const locale of ['en','ja','zh-CN','es','fr','de','pt']){
  for(const key of ['부하 보급 기지','장비 열쇠 조각','부하 알 조각','1번 슬롯 조각','2번 슬롯 조각','4단계 첫 클리어: 2번 영역과 기본 슬롯 해금']){
   assert.notEqual(translate(key,locale),key,locale+' '+key);
  }
 }
});
