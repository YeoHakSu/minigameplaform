import assert from 'node:assert/strict';
import * as lab from '../src/games/star-breaker/core/labV50.js';
import test from 'node:test';
import {normalizeCampaign, bonuses, upgradePrice} from '../src/games/star-breaker/core/campaignV30.js';
import {storagePrice, productionInfo} from '../src/games/star-breaker/core/economyV36.js';
import {
  readLabSchedule, labQuote, labTechLevel, scheduleLabResearch,
  settleLabResearch, cancelQueuedLabResearch, getLabTech
} from '../src/games/star-breaker/core/labV50.js';

const time = 24*3600*1000;
const newCampaign = (properties={}) => normalizeCampaign({currency:1000, permanent:{maxHp:1}, labV50:{startGold:1}, ...properties});

test('ordinary upgrade takes time, no currency, and keeps stat scaling', () => {
  const original = newCampaign({permanent:{maxHp:1,damage:4}});
  const running = scheduleLabResearch(original,'stat:damage',time);
  const active = readLabSchedule(running).active;
  assert.equal(active.level,5);
  assert.equal(active.paid,0);
  assert.equal(running.currency,original.currency);
  assert.equal(original.permanent.damage,4);
  assert.equal(running.permanent.damage,4);
  assert.deepEqual(bonuses(running),bonuses(original));
  assert.equal(settleLabResearch(running,active.endsAt-1),running);
  const complete = settleLabResearch(running, active.endsAt);
  assert.equal(complete.permanent.damage,5);
  assert.equal(bonuses(complete).damage,.05); // V101 grants exactly +1% per level, including previously earned levels
  assert.equal(complete.currency,running.currency);
  assert.equal(settleLabResearch(complete,active.endsAt),complete);
});

test('one same-tech next level can still queue; offline start uses first deadline', () => {
  const original = newCampaign();
  const running = scheduleLabResearch(original,'stat:damage',time);
  const active = readLabSchedule(running).active;

  const reserved = scheduleLabResearch(running,'stat:damage',time+1);
  const queued = readLabSchedule(reserved).queued;
  assert.equal(queued.level,2);
  assert.equal(queued.paid,0);
  assert.equal(scheduleLabResearch(reserved,'stat:damage',time+2),reserved);
  assert.equal(scheduleLabResearch(reserved,'stat:crit',time+2),reserved);
  assert.equal(reserved.permanent.damage,0);
  const restored = normalizeCampaign(JSON.parse(JSON.stringify(reserved)));
  const second = settleLabResearch(restored,active.endsAt+queued.durationMs-1);
  assert.equal(second.permanent.damage,1);
  assert.equal(readLabSchedule(second).active.endsAt,active.endsAt+queued.durationMs);
  assert.equal(readLabSchedule(second).queued,null);
  assert.equal(settleLabResearch(restored,active.endsAt+queued.durationMs+10_000).permanent.damage,2);
});

test('free queue cancellation refunds no gold, but legacy paid queue refund is once only', () => {
  const noFunds = newCampaign({currency:0});
  const run = scheduleLabResearch(noFunds,'stat:damage',time);
  const reserved = scheduleLabResearch(run,'stat:damage',time+1);
  assert.equal(readLabSchedule(reserved).queued.level,2);
  const restored = cancelQueuedLabResearch(reserved,time+2);
  assert.equal(restored.currency,0);assert.equal(restored.growth.coins,0);
  assert.equal(readLabSchedule(restored).queued,null);
  const legacyPaid={...reserved,labV50:{...reserved.labV50,queued:{...reserved.labV50.queued,paid:30}}};
  const refunded=cancelQueuedLabResearch(legacyPaid,time+2);
  assert.equal(refunded.growth.coins,30);assert.equal(cancelQueuedLabResearch(refunded,time+3),refunded);
  const late=cancelQueuedLabResearch(legacyPaid,readLabSchedule(legacyPaid).active.endsAt);
  assert.equal(late.growth.coins,0);assert.equal(readLabSchedule(late).active.level,2);
});

test('time discount persists; retired point-saving tech cannot be ordered and affects nothing', () => {
  const base=newCampaign({permanent:{maxHp:1,damage:4},labV50:{cost:5,startGold:1},storageLevel:1});
  const normal=labQuote(base,'stat:damage');
  assert.equal(getLabTech('cost'),null);
  assert.equal(scheduleLabResearch(base,'cost',time),base);
  assert.equal(normal.paid,0);
  const speed=scheduleLabResearch(base,'time',time);
  const speedJob=readLabSchedule(speed).active;
  const earned=settleLabResearch(speed,speedJob.endsAt);
  assert.equal(labTechLevel(earned,'time'),1);
  assert.equal(labQuote(earned,'stat:damage').paid,0);
  assert.equal(labQuote(earned,'stat:damage').durationMs,1000*Math.ceil(normal.durationMs*.99/1000));
});

test('storage accrual is not reset or claimable twice on timed completion', () => {
  const original = newCampaign({storageLevel:1,labV50:{time:1,upgradeCap:1},production:{gold:time-100_000,research:time-100_000,relic:time-100_000}});
  const running = scheduleLabResearch(original,'storage',time);
  const active = readLabSchedule(running).active;
  const complete = settleLabResearch(running, active.endsAt);
  assert.equal(active.paid,0);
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

});

test('there is no gold instant finish path when verified billing is unavailable',()=>{
 assert.equal(lab.labInstantQuote,undefined);
 assert.equal(lab.finishLabResearchNow,undefined);
 let p=scheduleLabResearch(newCampaign({growth:{coins:500}}),'stat:damage',time);
 p=scheduleLabResearch(p,'stat:damage',time+1);
 const {active,queued}=readLabSchedule(p);
 const result=settleLabResearch(p,active.endsAt);
 assert.equal(result.permanent.damage,1);
 assert.equal(result.growth.coins,500);
 assert.equal(readLabSchedule(result).active.endsAt,active.endsAt+queued.durationMs);
});
