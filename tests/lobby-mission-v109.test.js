import test from 'node:test';
import assert from 'node:assert/strict';
import {availableMissionRewards,claimMission,claimAllMissions,dayKey,weekKey} from '../src/games/star-breaker/core/campaignV30.js';

test('lobby notices show only claimable daily and weekly mission rewards and expire',()=>{
 const now=Date.parse('2026-12-09T03:00:00Z');
 const raw={day:dayKey(now),week:weekKey(now),daily:{runs:3,kills:299},weekly:{runs:12,trials:3,claimed_trials:true}};
 assert.deepEqual(availableMissionRewards(raw,now),[['runs',3,15],['runs',12,60]]);
 const daily=claimMission(raw,'daily','runs',now);
 assert.deepEqual(availableMissionRewards(daily,now),[['runs',12,60]]);
 const all=claimAllMissions(daily,now);
 assert.equal(all.growth.coins-daily.growth.coins,60);
 assert.deepEqual(availableMissionRewards(all,now),[]);
 assert.deepEqual(availableMissionRewards(raw,now+86400000),[['runs',12,60]]);
 assert.deepEqual(availableMissionRewards(raw,now+7*86400000),[]);
});
