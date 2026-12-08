import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {
  labBattleUpgradeCap,labDuration,labQuote,labTechLevel,
  readLabSchedule,scheduleLabResearch,settleLabResearch
} from '../src/games/star-breaker/core/labV50.js';
import {BATTLE_UPGRADE_BASE_CAP,LAB_UPGRADE_CAP_MAX_LEVEL} from '../src/games/star-breaker/core/upgradeCapV61.js';

const persistence = profile => normalizeCampaign(JSON.parse(JSON.stringify(profile)));

test('battle upgrade cap research migrates old saves safely and adds one level per completed research',()=>{
 assert.equal(BATTLE_UPGRADE_BASE_CAP,10);
 for(const invalid of [undefined,NaN,-5,'10',null]){
  const old=normalizeCampaign({labV50:{upgradeCap:invalid,battleSpeed:2}});
  assert.equal(labBattleUpgradeCap(old),10);
  assert.equal(labTechLevel(old,'battleSpeed'),15);
 }
 assert.equal(labBattleUpgradeCap(normalizeCampaign({labV50:{upgradeCap:3.9}})),13);
 const max=normalizeCampaign({labV50:{upgradeCap:1000}});
 assert.equal(labTechLevel(max,'upgradeCap'),LAB_UPGRADE_CAP_MAX_LEVEL);
 assert.equal(labQuote(max,'upgradeCap'),null);
});

test('battle upgrade cap research spends time only; queued cap research survives saving and settles offline',()=>{
 const initial=normalizeCampaign({growth:{coins:3000},storageLevel:1,labV50:{time:1}});
 const scheduled=scheduleLabResearch(initial,'upgradeCap',10_000);
 const firstDuration=labDuration('upgradeCap',1,1), firstEnd=10_000+firstDuration, secondDuration=labDuration('upgradeCap',2,1);
 assert.deepEqual(readLabSchedule(scheduled).active,{id:'upgradeCap',level:1,paid:0,durationMs:firstDuration,endsAt:firstEnd});
 assert.equal(labBattleUpgradeCap(scheduled),10);
 const queued=persistence(scheduleLabResearch(scheduled,'upgradeCap',20_000));
 assert.deepEqual(readLabSchedule(queued).queued,{id:'upgradeCap',level:2,paid:0,durationMs:secondDuration});
 const first=settleLabResearch(queued,firstEnd);
 assert.equal(labBattleUpgradeCap(first),11);
 assert.equal(readLabSchedule(first).active.endsAt,firstEnd+secondDuration);
 const both=settleLabResearch(queued,firstEnd+secondDuration);
 assert.equal(labBattleUpgradeCap(both),12);
 assert.equal(both.growth.coins,3000);
 assert.equal(readLabSchedule(both).active,null);
 assert.equal(settleLabResearch(both,700_000),both);
});
