import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {
 applyDungeonResearchCredit,cancelQueuedLabResearch,labPreview,
 labDuration,labQuote,readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch,
} from '../src/games/star-breaker/core/labV50.js';

const now=1_820_000_000_000, a='stat:damage', b='stat:maxHp';
const campaign=(props={})=>normalizeCampaign({growth:{coins:10_000},...props});

test('one cross-tech reservation uses its own level and persists through reload and offline completion',()=>{
 const first=scheduleLabResearch(campaign({permanent:{maxHp:5},labV50:{startGold:1}}),a,now);
 const {active}=readLabSchedule(first);
 const q=scheduleLabResearch(first,b,now+1000);
 const {queued}=readLabSchedule(q);
 assert.deepEqual(queued,{id:b,level:6,paid:0,durationMs:labDuration('stat:maxHp',6)});
 assert.strictEqual(labQuote(q,'stat:crit'),null);
 assert.strictEqual(scheduleLabResearch(q,a,now+2000),q);
 const reload=normalizeCampaign(JSON.parse(JSON.stringify(q)));
 const next=settleLabResearch(reload,active.endsAt);
 assert.deepEqual(readLabSchedule(next).active,{...queued,endsAt:active.endsAt+queued.durationMs});
 assert.equal(next.permanent.damage,1);
 assert.equal(next.permanent.maxHp,5);
 const complete=settleLabResearch(reload,active.endsAt+queued.durationMs);
 assert.equal(complete.permanent.maxHp,6);
 assert.equal(readLabSchedule(complete).active,null);
});

test('time research discounts unrelated queued tech when it starts at natural completion',()=>{
 const running=scheduleLabResearch(campaign({storageLevel:1,labV50:{time:9}}),'time',now);
 const normal=labQuote(campaign({labV50:{time:9}}),'stat:maxHp');
 assert.equal(normal.durationMs,54_600);
 assert.equal(labPreview(running,'stat:maxHp').durationMs,54_000);
 const q=scheduleLabResearch(running,'stat:maxHp',now+1000);
 const finishedAt=readLabSchedule(q).active.endsAt;
 const result=settleLabResearch(q,finishedAt);
 assert.equal(result.labV50.time,10);
 assert.equal(result.growth.coins,q.growth.coins);
 assert.deepEqual(readLabSchedule(result).active,{id:'stat:maxHp',level:1,paid:0,durationMs:54_000,endsAt:finishedAt+54_000});
});

test('stopping A starts its reservation without granting a level; cancelling B alone keeps A',()=>{
 const first=scheduleLabResearch(campaign(),b,now);
 const q=scheduleLabResearch(first,b,now+1000);
 const before=readLabSchedule(q);
 const onlyQueue=cancelQueuedLabResearch(q,now+2000);
 assert.equal(readLabSchedule(onlyQueue).queued,null);
 assert.deepEqual(readLabSchedule(onlyQueue).active,before.active);
 const stopped=stopLabResearch(q,before.active,now+2000);
 assert.equal(readLabSchedule(stopped).queued,null);
 assert.deepEqual(readLabSchedule(stopped).active,{id:b,level:1,paid:0,durationMs:labDuration(b,1),endsAt:now+2000+labDuration(b,1)});
 assert.equal(stopped.growth.coins,q.growth.coins);
 assert.equal(stopped.permanent.maxHp,0);
});

test('saved research time credit rolls over into an independently queued track',()=>{
 const different='time';
 const p=scheduleLabResearch(scheduleLabResearch(campaign({permanent:{maxHp:1},labV50:{startGold:1}}),a,now),different,now);
 const credited=applyDungeonResearchCredit({...p,growth:{...p.growth,dungeonResearchMs:labDuration(a,1)+10_000}},now);
 assert.equal(credited.permanent.damage,1);
 assert.equal(credited.storageLevel,0);
 assert.equal(readLabSchedule(credited).active.id,different);
 assert.equal(readLabSchedule(credited).active.endsAt,now+labDuration(different,1)-10_000);
 assert.equal(credited.growth.dungeonResearchMs,0);
});

test('unrelated stale queue level is not loaded or allowed to skip a level',()=>{
 const first=scheduleLabResearch(campaign(),b,now);
 const p={...first,labV50:{...first.labV50,queued:{id:'time',level:2,paid:0,durationMs:45_000}}};
 assert.equal(readLabSchedule(p).queued,null);
 assert.equal(readLabSchedule(settleLabResearch(p,readLabSchedule(first).active.endsAt)).active,null);
});
