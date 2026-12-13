import test from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_REWARD_GOLD_TECH as gold,DAILY_REWARD_FOLLOWER_TECH as follower,dailyRewardDisplayedRate} from '../src/games/star-breaker/core/dailyRewardResearch.js';
import {labQuote,labPreview,labTechLevel,labDuration,stopLabResearch,settleLabResearch,readLabSchedule,cancelQueuedLabResearch,scheduleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {productionInfo,claimProduction} from '../src/games/star-breaker/core/economyV36.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
const min=60_000;
const t=Date.UTC(2026,11,13);
const seed=(coins=400)=>normalizeCampaign({growth:{coins,relicTickets:57,equipmentGachaV65:true},production:{gold:t,bonusGold:t,relic:t}});
const support=(p,time=1,goldLevel=0)=>({...p,storageLevel:1,labV50:{...p.labV50,time,upgradeCap:1,dailyRewardGold:goldLevel}});
test('Support tracks charge only available permanent gold and refund running or reserved paid orders',()=>{
 const poor=support(seed(99));
 assert.equal(labPreview(poor,gold).paid,100);
 assert.equal(labQuote(poor,gold),null);
 assert.equal(scheduleLabResearch(poor,gold,t),poor);
 const source=support(seed(),1,0),paid=scheduleLabResearch(source,gold,t);
 assert.equal(source.growth.coins,400);
 assert.equal(paid.growth.coins,300);
 assert.deepEqual(readLabSchedule(paid).active,{id:gold,level:1,paid:100,durationMs:10*min*.99,endsAt:t+10*min*.99});
 assert.equal(readLabSchedule(scheduleLabResearch(paid,follower,t)).queued.requiresCompletionOf,gold);
 const after=settleLabResearch(paid,readLabSchedule(paid).active.endsAt);
 const next=scheduleLabResearch(after,gold,t+10*min);
 const queued=scheduleLabResearch(next,follower,t+10*min);
 assert.equal(queued.growth.coins,80);
 assert.equal(cancelQueuedLabResearch(queued,t+10*min).growth.coins,180);
 const stopped=stopLabResearch(queued,readLabSchedule(queued).active,t+10*min);
 assert.equal(stopped.growth.coins,200);
 assert.equal(labTechLevel(stopped,gold),1);
 assert.deepEqual(readLabSchedule(stopped).active,{id:follower,level:1,paid:100,durationMs:6*60*min*.99,endsAt:t+10*min+6*60*min*.99});
 assert.equal(readLabSchedule(stopped).queued,null);
 assert.equal(labDuration(gold,50),500*min);
 assert.equal(labDuration(gold,50,20),400*min);
 for(let lv=1;lv<=20;lv++)assert.equal(labDuration(follower,lv),labDuration('time',lv));
 assert.equal(labDuration(follower,21),0);
 assert.equal(dailyRewardDisplayedRate(gold,0),60);
 assert.equal(dailyRewardDisplayedRate(gold,50),110);
});
test('ticket intervals are exact at every level and retain progress through gold-only claims',()=>{
 for(let lv=0;lv<=20;lv++){
  const d=(1200-30*lv)*1000;
  const p={...seed(),labV50:{dailyRewardFollower:lv}};
  assert.equal(dailyRewardDisplayedRate(follower,lv),d/1000);
  assert.equal(productionInfo(p,t+d-1).amount.follower,0);
  assert.equal(productionInfo(p,t+d).amount.follower,1);
  const mid=claimProduction(p,t+5*min);
  const end=claimProduction(JSON.parse(JSON.stringify(mid)),t+d);
  assert.equal(end.growth.followerEggShards,1);
  assert.equal(end.growth.relicTickets,57);
  assert.equal(productionInfo(end,t+d).amount.follower,0);
 }
 assert.equal(productionInfo(seed(),t+48*60*min).amount.follower,72);
});
test('ticket research keeps work already accrued and changes only future speed',()=>{
 const end=t+6*60*min*.99;
 let p={...support(seed(),1,1),production:{gold:end-600_000,bonusGold:end-600_000,relic:end-600_000}};
 p=settleLabResearch(scheduleLabResearch(p,follower,t),end);
 assert.equal(labTechLevel(p,follower),1);
 assert.equal(productionInfo(p,end+584_999).amount.follower,0);
 assert.equal(productionInfo(p,end+585_000).amount.follower,1);
});
test('percentage research discount is applied before flat dungeon seconds',()=>{
 const p={...support(seed(),20,1),growth:{...seed().growth,dungeonResearchMs:30_000}};
 const job=readLabSchedule(scheduleLabResearch(p,follower,t)).active;
 assert.equal(job.durationMs,6*60*min*.8);
 assert.equal(job.endsAt-t,job.durationMs-30_000);
});

test('daily gold pays every two minutes, retains partial ticks and applies +1 gold per research level',()=>{
 for(const [level,expected] of [[0,60],[1,61],[50,110]]){
  const p={...seed(),labV50:{dailyRewardGold:level}};
  assert.equal(productionInfo(p,t+2*min-1).amount.gold,0);
  assert.equal(productionInfo(p,t+2*min).amount.gold,expected);
  const q=claimProduction(p,t+3*min);
  assert.equal(q.growth.coins,p.growth.coins+expected);
  assert.equal(productionInfo(q,t+4*min-1).amount.gold,0);
  assert.equal(productionInfo(q,t+4*min).amount.gold,expected);
  assert.equal(productionInfo(p,t+20*min).amount.follower,1);
 }
});
