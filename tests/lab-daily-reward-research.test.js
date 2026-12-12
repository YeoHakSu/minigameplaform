import test from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_REWARD_GOLD_TECH as gold,DAILY_REWARD_FOLLOWER_TECH as follower,dailyRewardDisplayedRate} from '../src/games/star-breaker/core/dailyRewardResearch.js';
import {labQuote,labPreview,labTechLevel,labDuration,stopLabResearch,settleLabResearch,readLabSchedule,cancelQueuedLabResearch,scheduleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {productionInfo,claimProduction} from '../src/games/star-breaker/core/economyV36.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
const min=60_000;
const t=Date.UTC(2026,11,13);
const seed=(coins=400)=>normalizeCampaign({growth:{coins,relicTickets:57,equipmentGachaV65:true},production:{gold:t,bonusGold:t,relic:t}});
test('two independent Support tracks charge only available permanent gold and refund pending canceled orders',()=>{
 const poor=seed(99);
 assert.equal(labPreview(poor,gold).paid,100);
 assert.equal(labQuote(poor,gold),null);
 assert.equal(scheduleLabResearch(poor,gold,t),poor);
 const source=seed(),paid=scheduleLabResearch(source,gold,t);
 assert.equal(source.growth.coins,400);
 assert.equal(paid.growth.coins,300);
 assert.deepEqual(readLabSchedule(paid).active,{id:gold,level:1,paid:100,durationMs:10*min,endsAt:t+10*min});
 const queued=scheduleLabResearch(paid,follower,t);
 assert.equal(queued.growth.coins,200);
 assert.equal(cancelQueuedLabResearch(queued,t).growth.coins,300);
 assert.equal(stopLabResearch(queued,readLabSchedule(queued).active,t).growth.coins,400);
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
 const end=t+6*60*min;
 let p={...seed(),production:{gold:end-600_000,bonusGold:end-600_000,relic:end-600_000}};
 p=settleLabResearch(scheduleLabResearch(p,follower,t),end);
 assert.equal(labTechLevel(p,follower),1);
 assert.equal(productionInfo(p,end+584_999).amount.follower,0);
 assert.equal(productionInfo(p,end+585_000).amount.follower,1);
});
test('percentage research discount is applied before flat dungeon seconds',()=>{
 const p={...seed(),labV50:{time:20},growth:{...seed().growth,dungeonResearchMs:30_000}};
 const job=readLabSchedule(scheduleLabResearch(p,follower,t)).active;
 assert.equal(job.durationMs,6*60*min*.8);
 assert.equal(job.endsAt-t,job.durationMs-30_000);
});
