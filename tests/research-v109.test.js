import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {readLabSchedule,labTechLevel,labQuote,labDuration,settleLabResearch,scheduleLabResearch,finishLabWithStarCrystals} from '../src/games/star-breaker/core/labV50.js';
import {instantResearchCrystalCost,starCrystalBalance} from '../src/games/star-breaker/core/premiumV76.js';
const now=1_000_000;
const id='battleSpeed';

test('V109 preserves both V77 jobs at their paid amounts and times when mapped to the same tier',()=>{
 const active={id,level:8,paid:50,durationMs:30_000,endsAt:now};
 const queued={id,level:9,paid:75,durationMs:60_000};
 const raw={labV50:{speedResearchV77:true,speedResearch:7,battleSpeed:0,active,queued}};
 let profile=normalizeCampaign(raw);
 assert.deepEqual(normalizeCampaign(profile).labV50,profile.labV50);
 const read=readLabSchedule(profile);
 assert.deepEqual(read.active,{...active,level:1,legacySpeedStep:8});
 assert.deepEqual(read.queued,{...queued,level:1,legacySpeedStep:9});
 profile=settleLabResearch(profile,now);
 assert.equal(readLabSchedule(profile).active.endsAt,now+60_000);
 assert.equal(profile.labV50.legacySpeedResearch,8);
 profile=settleLabResearch(profile,now+60_000);
 assert.equal(profile.labV50.legacySpeedResearch,9);
 assert.equal(labTechLevel(profile,id),0);
 const eligible=normalizeCampaign({...profile,permanent:{maxHp:1,damage:1,attackSpeed:1,crit:1,critDamage:1,regen:1,goldRate:1,goldGain:1},
   growth:{clears:[1,0,1,0,1]},labV50:{...profile.labV50,'boost:maxHp':1,'boost:damage':1,'boost:attackSpeed':1,'boost:crit':1,'boost:critDamage':1,'boost:regen':1,'boost:goldRate':1,pierceChance:1,outerIntercept:1,startGold:1}});
 assert.equal(labQuote(eligible,id).durationMs,labDuration(id,1)/10);
});

test('ordinary crystals can complete the confirmed job without changing gold; stale approval cannot double debit',()=>{
 const p=scheduleLabResearch(normalizeCampaign({starCrystals:20,growth:{coins:30}}),'stat:maxHp',now);
 const job=readLabSchedule(p).active;
 const quote={...job,cost:instantResearchCrystalCost(job.endsAt-now)};
 const done=finishLabWithStarCrystals(p,quote,now);
 assert.equal(starCrystalBalance(done),20-quote.cost);
 assert.equal(done.growth.coins,30);
 assert.equal(labTechLevel(done,'stat:maxHp'),1);
 assert.equal(finishLabWithStarCrystals(done,quote,now),done);
});
