import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {
  labAttackResearch, labDuration, labQuote, maxBetaLabResearch, readLabSchedule,
  resetBetaLabResearch, scheduleLabResearch, settleLabResearch
} from '../src/games/star-breaker/core/labV50.js';

const T=1_765_000_000_000;
const json=profile=>JSON.parse(JSON.stringify(profile));
test('both new combat researches begin at zero independently of all legacy piercing records',()=>{
  const legacy=normalizeCampaign({legacyPiercingLevel:30,legacyPiercingGear:[1,2,3],permanent:{piercing:50}});
  assert.deepEqual(labAttackResearch(legacy),{pierceChance:0,outerIntercept:0});
  const p=normalizeCampaign({labV50:{pierceChance:93,outerIntercept:3.7}});
  assert.equal(p.labV50.pierceChance,50);
  assert.equal(p.labV50.outerIntercept,3);
  assert.deepEqual(labAttackResearch(p),{pierceChance:.5,outerIntercept:.03});
  assert.equal(labQuote(p,'pierceChance'),null);
  assert.equal(labQuote(p,'outerIntercept'),null);
});

test('pierce and outer interception can complete across the single research queue and reload',()=>{
  let p=normalizeCampaign({permanent:{maxHp:1,damage:1,attackSpeed:1},growth:{coins:500},labV50:{startGold:1,'boost:maxHp':1,'boost:damage':1,'boost:attackSpeed':1,'boost:crit':1,pierceChance:12,outerIntercept:22,time:20}});
  p=scheduleLabResearch(p,'pierceChance',T);
  p=scheduleLabResearch(p,'outerIntercept',T+1000);
  const {active,queued}=readLabSchedule(json(p));
  assert.equal(active.level,13);
  assert.equal(queued.level,23);
  assert.equal(active.durationMs,labDuration('pierceChance',13,20));
  assert.equal(queued.paid,0);
  p=settleLabResearch(json(p),active.endsAt);
  assert.deepEqual(labAttackResearch(p),{pierceChance:.13,outerIntercept:.22});
  assert.equal(readLabSchedule(p).active.endsAt,active.endsAt+queued.durationMs);
  p=settleLabResearch(json(p),active.endsAt+queued.durationMs);
  assert.deepEqual(labAttackResearch(p),{pierceChance:.13,outerIntercept:.23});
  assert.equal(p.growth.coins,500);
});

test('beta max and reset include both new research levels and clear their jobs',()=>{
  let p=normalizeCampaign({betaV76:{crystals:100},permanent:{maxHp:1,damage:1,attackSpeed:1},labV50:{startGold:1,'boost:maxHp':1,'boost:damage':1,'boost:attackSpeed':1,'boost:crit':1,pierceChance:1}});
  assert.ok(p.betaV76);
  p=scheduleLabResearch(p,'pierceChance',T);
  p=scheduleLabResearch(p,'outerIntercept',T+1000);
  p=maxBetaLabResearch(p,T+1000);
  assert.deepEqual(labAttackResearch(p),{pierceChance:.50,outerIntercept:.50});
  assert.equal(readLabSchedule(p).active,null);
  assert.equal(readLabSchedule(p).queued,null);
  p=resetBetaLabResearch(p);
  assert.deepEqual(labAttackResearch(p),{pierceChance:0,outerIntercept:0});
  assert.equal(p.betaV76.crystals,100);
});

test('pierce and interception each follow the main level-50 timing curve and earn the usual discount',()=>{
  let ms=0;
  for(const id of ['pierceChance','outerIntercept']){
    const durations=Array.from({length:50},(_,i)=>labDuration(id,i+1,20));
    assert.equal(durations[0],48_000);
    assert.equal(durations.at(-1),276_480_000);
    assert.ok(durations.every((v,i)=>i===0||v>durations[i-1]));
    ms+=durations.reduce((a,b)=>a+b);
  }
  assert.equal(ms,10_304_352_000);
});
