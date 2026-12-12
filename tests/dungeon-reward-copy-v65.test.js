import test from 'node:test';
import assert from 'node:assert/strict';
import {dungeonRewardParts} from '../src/dungeonRewardV65.js';
import {dungeonInfo,rewardDungeon} from '../src/games/star-breaker/core/growthV31.js';
import {translate} from '../src/localeTextV49.js';

const contents=(info,count,receipt)=>dungeonRewardParts(info,count,receipt).map(({label,amount})=>[label,amount]);
test('four active reward previews have no gold',()=>{
 const labels=id=>dungeonRewardParts(dungeonInfo(id)).map(x=>x.label);
 assert.deepEqual(labels(1),['장비 열쇠 조각']);
 assert.deepEqual(labels(2),['연구 시간 단축']);
 assert.deepEqual(labels(3),['부하 슬롯 조각']);
 assert.deepEqual(labels(4),['부하 호출 칩']);
 assert.deepEqual(labels(5),[]);
});
test('follower tickets grow by two and slot tickets grow by one per tier',()=>{
 for(let tier=1;tier<=100;tier++){
  const info=dungeonInfo((tier-1)*5+3),follower=dungeonInfo((tier-1)*5+4);
  const total=50+(tier-1);
  const outer=tier>=4?Math.round(total*Math.min(95,40+5*(tier-4))/100):0;
  assert.deepEqual([info.slot1Amount,info.slot2Amount],[total-outer,outer]);
  assert.equal(info.amount,total);
  assert.equal(follower.amount,100+(tier-1)*2);
 }
 assert.deepEqual(contents(dungeonInfo(3),2),[['부하 슬롯 조각',100]]);
 assert.deepEqual(contents(dungeonInfo(18),2),[['부하 슬롯 조각',106]]);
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
test('retired starting gold dungeon never shows an active reward preview',()=>{
 assert.deepEqual(dungeonRewardParts(dungeonInfo(5),2,{amount:60,bonusCoins:0}),[]);
});
test('new dungeon reward labels and unlock notice are localized',()=>{
 for(const locale of ['en','ja','zh-CN','es','fr','de','pt']){
  for(const key of ['부하 보급 기지','장비 열쇠 조각','부하 호출 칩','1번 슬롯 조각','2번 슬롯 조각','4단계 첫 클리어: 2번 영역과 기본 슬롯 해금']){
   assert.notEqual(translate(key,locale),key,locale+' '+key);
  }
 }
});
