import assert from 'node:assert/strict';
import {labInstantQuote,finishLabResearchNow} from '../src/games/star-breaker/core/labV50.js';
import test from 'node:test';
import {normalizeCampaign, bonuses, upgradePrice} from '../src/games/star-breaker/core/campaignV30.js';
import {storagePrice, productionInfo} from '../src/games/star-breaker/core/economyV36.js';
import {
  readLabSchedule, labQuote, labTechLevel, scheduleLabResearch,
  settleLabResearch, cancelQueuedLabResearch, getLabTech
} from '../src/games/star-breaker/core/labV50.js';

const time = 24*3600*1000;
const newCampaign = (properties={}) => normalizeCampaign({currency:1000, ...properties});

test('ordinary upgrade takes time and uses V49 cost/bonus scaling', () => {
  const original = newCampaign({permanent:{damage:4}});
  const running = scheduleLabResearch(original,'stat:damage',time);
  const active = readLabSchedule(running).active;
  assert.equal(active.level,5);
  assert.equal(active.paid,upgradePrice(4));
  assert.equal(running.currency,original.currency-upgradePrice(4));
  assert.equal(original.permanent.damage,4);
  assert.equal(running.permanent.damage,4);
  assert.deepEqual(bonuses(running),bonuses(original));
  assert.equal(settleLabResearch(running,active.endsAt-1),running);
  const complete = settleLabResearch(running, active.endsAt);
  assert.equal(complete.permanent.damage,5);
  assert.equal(bonuses(complete).damage,.10);
  assert.equal(complete.currency,running.currency);
  assert.equal(settleLabResearch(complete,active.endsAt),complete);
});

test('only one next level of same type may queue; offline start uses first deadline', () => {
  const original = newCampaign();
  const running = scheduleLabResearch(original,'stat:damage',time);
  const active = readLabSchedule(running).active;
  assert.equal(scheduleLabResearch(running,'stat:crit',time+1),running);
  const reserved = scheduleLabResearch(running,'stat:damage',time+1);
  const queued = readLabSchedule(reserved).queued;
  assert.equal(queued.level,2);
  assert.equal(queued.paid,upgradePrice(1));
  assert.equal(scheduleLabResearch(reserved,'stat:damage',time+2),reserved);
  assert.equal(reserved.permanent.damage,0);
  const restored = normalizeCampaign(JSON.parse(JSON.stringify(reserved)));
  const second = settleLabResearch(restored,active.endsAt+queued.durationMs-1);
  assert.equal(second.permanent.damage,1);
  assert.equal(readLabSchedule(second).active.endsAt,active.endsAt+queued.durationMs);
  assert.equal(readLabSchedule(second).queued,null);
  assert.equal(settleLabResearch(restored,active.endsAt+queued.durationMs+10_000).permanent.damage,2);
});

test('reservation requires points and refunds the exact prepaid cost before auto-start', () => {
  const poor = newCampaign({currency:upgradePrice(0)+upgradePrice(1)-1});
  const one = scheduleLabResearch(poor,'stat:damage',time);
  assert.equal(scheduleLabResearch(one,'stat:damage',time+1),one);
  const running = scheduleLabResearch(newCampaign(),'stat:damage',time);
  const reserved = scheduleLabResearch(running,'stat:damage',time+1);
  const restored = cancelQueuedLabResearch(reserved,time+2);
  assert.equal(restored.currency,running.currency);
  assert.equal(readLabSchedule(restored).queued,null);
  assert.equal(cancelQueuedLabResearch(restored,time+3),restored);
  const notRefunded = cancelQueuedLabResearch(reserved,readLabSchedule(reserved).active.endsAt);
  assert.equal(notRefunded.currency,reserved.currency);
  assert.equal(readLabSchedule(notRefunded).active.level,2);
});

test('time and point savings are independent and only apply to later orders', () => {
  const base = newCampaign({permanent:{damage:4}});
  const normal = labQuote(base,'stat:damage');
  const priced = scheduleLabResearch(base,'cost',time);
  const started = readLabSchedule(priced).active;
  assert.equal(started.durationMs,180_000);
  assert.equal(started.paid,75);
  const reserved = scheduleLabResearch(priced,'cost',time+1);
  assert.equal(readLabSchedule(reserved).queued.paid,97);
  const earnedCost = settleLabResearch(priced,started.endsAt);
  assert.equal(labTechLevel(earnedCost,'cost'),1);
  assert.equal(labQuote(earnedCost,'stat:damage').paid,Math.ceil(normal.paid*.97));
  assert.equal(labQuote(earnedCost,'stat:damage').durationMs,normal.durationMs);
  const speed = scheduleLabResearch(earnedCost,'time',started.endsAt);
  const speedJob = readLabSchedule(speed).active;
  const earnedBoth = settleLabResearch(speed,speedJob.endsAt);
  assert.equal(labTechLevel(earnedBoth,'time'),1);
  assert.equal(labQuote(earnedBoth,'stat:damage').paid,Math.ceil(normal.paid*.97));
  assert.equal(labQuote(earnedBoth,'stat:damage').durationMs,1000*Math.ceil(normal.durationMs*.97/1000));
});

test('storage accrual is not reset or claimable twice on timed completion', () => {
  const original = newCampaign({storageLevel:1,production:{gold:time-100_000,research:time-100_000,relic:time-100_000}});
  const running = scheduleLabResearch(original,'storage',time);
  const active = readLabSchedule(running).active;
  const complete = settleLabResearch(running, active.endsAt);
  assert.equal(active.paid,storagePrice(1));
  assert.equal(running.storageLevel,1);
  assert.equal(complete.storageLevel,2);
  assert.equal(complete.production.gold,original.production.gold);
  assert.equal(productionInfo(complete,active.endsAt).amount.gold,productionInfo(running,active.endsAt).amount.gold);
  running.production.gold=active.endsAt+1000;
  assert.equal(settleLabResearch(running,active.endsAt+1000).production.gold,active.endsAt+1000);
});

test('at-cap tracks and obsolete equipment draw time are not orderable', () => {
  const old = newCampaign({permanent:{crit:49},growth:{relicLab:{duration:2}}});
  assert.equal(getLabTech('relic:duration'),null);
  assert.equal(scheduleLabResearch(old,'relic:duration',time),old);
  assert.equal(old.growth.relicLab.duration,2);
  const running = scheduleLabResearch(old,'stat:crit',time);
  assert.equal(labQuote(running,'stat:crit'),null);
  assert.equal(scheduleLabResearch(running,'stat:crit',time+1),running);
});

test('instant research charges the live quote and starts only the queued job at confirmation',()=>{
 let p=scheduleLabResearch(newCampaign({growth:{coins:500}}),'stat:damage',time);
 p=scheduleLabResearch(p,'stat:damage',time+1);
 const original=readLabSchedule(p).active,queued=readLabSchedule(p).queued;
 const approved=labInstantQuote(p,time+1000);
 assert.equal(approved.maxGold,145);
 assert.equal(finishLabResearchNow(p,approved,time),p);
 const t=time+1951,result=finishLabResearchNow(p,approved,t);
 assert.equal(result.permanent.damage,1);assert.equal(result.growth.coins,359);
 assert.equal(readLabSchedule(result).active.endsAt,t+queued.durationMs);
 assert.equal(readLabSchedule(result).queued,null);
 assert.equal(finishLabResearchNow(result,approved,t+1),result);
 const natural=finishLabResearchNow(p,approved,original.endsAt);
 assert.equal(natural.growth.coins,500);assert.equal(natural.permanent.damage,1);
 assert.equal(readLabSchedule(natural).active.endsAt,original.endsAt+queued.durationMs);
 assert.equal(finishLabResearchNow(natural,approved,original.endsAt+1),natural);
});
