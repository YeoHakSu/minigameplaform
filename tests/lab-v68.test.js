import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {
 applyDungeonResearchCredit,cancelQueuedLabResearch,finishLabResearchNow,labInstantQuote,labPreview,
 labQuote,readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch,
} from '../src/games/star-breaker/core/labV50.js';

const now=1_820_000_000_000, a='stat:damage', b='stat:maxHp';
const campaign=(props={})=>normalizeCampaign({growth:{coins:10_000},...props});

test('one cross-tech reservation uses its own level and persists through reload and offline completion',()=>{
 const first=scheduleLabResearch(campaign({permanent:{maxHp:5}}),a,now);
 const {active}=readLabSchedule(first);
 const q=scheduleLabResearch(first,b,now+1000);
 const {queued}=readLabSchedule(q);
 assert.deepEqual(queued,{id:b,level:6,paid:0,durationMs:105_000});
 assert.strictEqual(labQuote(q,'stat:crit'),null);
 assert.strictEqual(scheduleLabResearch(q,a,now+2000),q);
 const reload=normalizeCampaign(JSON.parse(JSON.stringify(q)));
 const next=settleLabResearch(reload,active.endsAt);
 assert.deepEqual(readLabSchedule(next).active,{...queued,endsAt:active.endsAt+105_000});
 assert.equal(next.permanent.damage,1);
 assert.equal(next.permanent.maxHp,5);
 const complete=settleLabResearch(reload,active.endsAt+200_000);
 assert.equal(complete.permanent.maxHp,6);
 assert.equal(readLabSchedule(complete).active,null);
});

test('time research discounts unrelated queued tech and instant finish starts it from the real confirmation time',()=>{
 const running=scheduleLabResearch(campaign({labV50:{time:9}}),'time',now);
 const normal=labQuote(campaign({labV50:{time:9}}),'storage');
 assert.equal(normal.durationMs,44_000);
 assert.equal(labPreview(running,'storage').durationMs,42_000);
 const q=scheduleLabResearch(running,'storage',now+1000);
 const quote=labInstantQuote(q,now+1500);
 const result=finishLabResearchNow(q,quote,now+2000);
 assert.equal(result.labV50.time,10);
 assert.equal(result.growth.coins,q.growth.coins-labInstantQuote(q,now+2000).maxGold);
 assert.deepEqual(readLabSchedule(result).active,{id:'storage',level:1,paid:0,durationMs:42_000,endsAt:now+44_000});
});

test('stopping A cancels B without applying it; cancelling B alone keeps A',()=>{
 const first=scheduleLabResearch(campaign(),a,now);
 const q=scheduleLabResearch(first,b,now+1000);
 const before=readLabSchedule(q);
 const onlyQueue=cancelQueuedLabResearch(q,now+2000);
 assert.equal(readLabSchedule(onlyQueue).queued,null);
 assert.deepEqual(readLabSchedule(onlyQueue).active,before.active);
 const stopped=stopLabResearch(q,before.active,now+2000);
 assert.equal(readLabSchedule(stopped).queued,null);
 assert.equal(readLabSchedule(stopped).active,null);
 assert.equal(stopped.growth.coins,q.growth.coins);
 assert.equal(stopped.permanent.maxHp,0);
});

test('saved research time credit rolls over into an independently queued track',()=>{
 const p=scheduleLabResearch(scheduleLabResearch(campaign(),a,now),b,now);
 const credited=applyDungeonResearchCredit({...p,growth:{...p.growth,dungeonResearchMs:40_000}},now);
 assert.equal(credited.permanent.damage,1);
 assert.equal(credited.permanent.maxHp,0);
 assert.equal(readLabSchedule(credited).active.id,b);
 assert.equal(readLabSchedule(credited).active.endsAt,now+20_000);
 assert.equal(credited.growth.dungeonResearchMs,0);
});

test('unrelated stale queue level is not loaded or allowed to skip a level',()=>{
 const first=scheduleLabResearch(campaign(),a,now);
 const p={...first,labV50:{...first.labV50,queued:{id:b,level:2,paid:0,durationMs:45_000}}};
 assert.equal(readLabSchedule(p).queued,null);
 assert.equal(readLabSchedule(settleLabResearch(p,now+30_000)).active,null);
});
