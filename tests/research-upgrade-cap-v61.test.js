import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {
  finishLabResearchNow,labBattleUpgradeCap,labInstantQuote,labQuote,labTechLevel,
  readLabSchedule,scheduleLabResearch,settleLabResearch
} from '../src/games/star-breaker/core/labV50.js';
import {BATTLE_UPGRADE_BASE_CAP,LAB_UPGRADE_CAP_MAX_LEVEL} from '../src/games/star-breaker/core/upgradeCapV61.js';

const persistence = profile => normalizeCampaign(JSON.parse(JSON.stringify(profile)));

test('battle upgrade cap research migrates old saves safely and adds one level per completed research',()=>{
 assert.equal(BATTLE_UPGRADE_BASE_CAP,10);
 for(const invalid of [undefined,NaN,-5,'10',null]){
  const old=normalizeCampaign({labV50:{upgradeCap:invalid,battleSpeed:2}});
  assert.equal(labBattleUpgradeCap(old),10);
  assert.equal(labTechLevel(old,'battleSpeed'),2);
 }
 assert.equal(labBattleUpgradeCap(normalizeCampaign({labV50:{upgradeCap:3.9}})),13);
 const max=normalizeCampaign({labV50:{upgradeCap:1000}});
 assert.equal(labTechLevel(max,'upgradeCap'),LAB_UPGRADE_CAP_MAX_LEVEL);
 assert.equal(labQuote(max,'upgradeCap'),null);
});

test('battle upgrade cap research spends time only; queued cap research survives saving and settles offline',()=>{
 const initial=normalizeCampaign({growth:{coins:3000}});
 const scheduled=scheduleLabResearch(initial,'upgradeCap',10_000);
 assert.deepEqual(readLabSchedule(scheduled).active,{id:'upgradeCap',level:1,paid:0,durationMs:30_000,endsAt:40_000});
 assert.equal(labBattleUpgradeCap(scheduled),10);
 const queued=persistence(scheduleLabResearch(scheduled,'upgradeCap',20_000));
 assert.deepEqual(readLabSchedule(queued).queued,{id:'upgradeCap',level:2,paid:0,durationMs:45_000});
 const first=settleLabResearch(queued,40_000);
 assert.equal(labBattleUpgradeCap(first),11);
 assert.equal(readLabSchedule(first).active.endsAt,85_000);
 const both=settleLabResearch(queued,85_000);
 assert.equal(labBattleUpgradeCap(both),12);
 assert.equal(both.growth.coins,3000);
 assert.equal(readLabSchedule(both).active,null);
 assert.equal(settleLabResearch(both,100_000),both);
});

test('gold instant completion increases the battle cap immediately and starts a queued level once',()=>{
 const scheduled=scheduleLabResearch(normalizeCampaign({growth:{coins:1000}}),'upgradeCap',20_000);
 const queued=scheduleLabResearch(scheduled,'upgradeCap',21_000);
 const quote=labInstantQuote(queued,40_000);
 assert.equal(quote.maxGold,50);
 const complete=finishLabResearchNow(queued,quote,40_000);
 assert.equal(labBattleUpgradeCap(complete),11);
 assert.equal(complete.growth.coins,950);
 assert.equal(readLabSchedule(complete).active.endsAt,85_000);
 assert.equal(finishLabResearchNow(complete,quote,40_000),complete);
});
