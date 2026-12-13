import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
import {
  labTechLevel,labDuration,labPreview,labQuote,readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch
} from '../src/games/star-breaker/core/labV50.js';

const now=1_800_000_000_000, id='stat:damage';
const pending=(start=now,earned=0)=>scheduleLabResearch(scheduleLabResearch(normalizeCampaign({growth:{coins:500},permanent:{maxHp:1,damage:earned},labV50:{startGold:1}}),id,start),id,start);

test('stop starts a same-track reservation at the first unearned level without carrying elapsed time',()=>{
 const p=pending(now,1), approval=readLabSchedule(p).active;
 assert.equal(labQuote(p,'stat:attackSpeed'),null);
 assert.equal(labPreview(p,'stat:attackSpeed').durationMs,60_000);
 assert.equal(labPreview(p,id).durationMs,labDuration(id,3));
 const stopped=stopLabResearch(p,approval,now+9000);
 assert.deepEqual(readLabSchedule(stopped).active,{id,level:2,paid:0,durationMs:labDuration(id,2),endsAt:now+9000+labDuration(id,2)});
 assert.equal(readLabSchedule(stopped).queued,null);
 assert.equal(stopped.permanent.damage,1);
 assert.equal(stopped.growth.coins,p.growth.coins);
 const resumed=scheduleLabResearch(stopped,id,now+9000);
 assert.equal(readLabSchedule(resumed).active.endsAt,now+9000+labDuration(id,2));
 assert.equal(stopLabResearch(resumed,approval,now+9100),resumed);
});

test('replaying a stop approval cannot cancel a same-tick restart',()=>{
 const p=pending(now,1), approval=readLabSchedule(p).active;
 const stopped=stopLabResearch(p,approval,now);
 assert.notEqual(readLabSchedule(stopped).active.endsAt,approval.endsAt);
 assert.equal(stopLabResearch(stopped,approval,now+1),stopped);
});

test('stop approval after the deadline never cancels the new queued job or refunds completed payment',()=>{
 const p=pending(), approval=readLabSchedule(p).active;
 const settled=stopLabResearch(p,approval,approval.endsAt);
 assert.equal(settled.permanent.damage,1);
 assert.equal(readLabSchedule(settled).active.level,2);
 assert.equal(settled.growth.coins,p.growth.coins);
});

test('cancelling valid old paid jobs refunds unresolved active and queued payments once',()=>{
 const p=pending(), paid=normalizeCampaign({...p,labV50:{...p.labV50,active:{...p.labV50.active,paid:35},queued:{...p.labV50.queued,paid:60}}});
 const approval=readLabSchedule(paid).active;
 const stopped=stopLabResearch(paid,approval,now+1);
 assert.equal(stopped.growth.coins,paid.growth.coins+95);
 assert.equal(stopLabResearch(stopped,approval,now+2),stopped);
});

test('equipment draw research progresses 50ms per new level, preserves legacy speed and caps at level 15 and 2.25s',()=>{
 const draw='relic:drawCooldown';
 const fresh=normalizeCampaign({growth:{relicLab:{batch:1}}});
 const legacy=normalizeCampaign({growth:{relicLab:{duration:20}}});
 assert.equal(relicLabEffects(fresh.growth.relicLab).duration,3000);
 assert.equal(relicLabEffects(legacy.growth.relicLab).duration,2400);
 assert.equal(labTechLevel(legacy,draw),0);
 const p=scheduleLabResearch(fresh,draw,now);
 const first=settleLabResearch(p,readLabSchedule(p).active.endsAt);
 assert.equal(labTechLevel(first,draw),1);
 assert.equal(relicLabEffects(first.growth.relicLab).duration,2950);
 const nearCap=normalizeCampaign({growth:{relicLab:{batch:1,drawCooldown:14,duration:20}}});
 const task=scheduleLabResearch(nearCap,draw,now);
 const capped=settleLabResearch(task,readLabSchedule(task).active.endsAt);
 const restored=normalizeCampaign(JSON.parse(JSON.stringify(capped)));
 assert.equal(relicLabEffects(restored.growth.relicLab).duration,2250);
 assert.equal(restored.growth.relicLab.duration,20);
 assert.equal(labTechLevel(restored,draw),15);
 assert.equal(labQuote(restored,draw),null);
});
