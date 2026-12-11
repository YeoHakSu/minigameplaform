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

test('boss defeats and elapsed battle time count daily and weekly once, and claim once per period',async()=>{
 const {finishCampaign,MISSION_GOALS}=await import('../src/games/star-breaker/core/campaignV30.js');
 const now=Date.parse('2026-12-12T01:00:00Z');
 assert.deepEqual(Object.values(MISSION_GOALS).map(list=>list.length),[5,5]);
 const run={id:'normal-test-bosses',stage:1,won:true,bosses:3,seconds:300};
 const p=finishCampaign({},run,now);
 assert.equal(p.daily.bosses,3);assert.equal(p.daily.seconds,300);
 assert.equal(p.weekly.bosses,3);assert.equal(p.weekly.seconds,300);
 assert.equal(finishCampaign(p,run,now).daily.bosses,3);
 const q=claimMission(p,'daily','bosses',now);
 assert.equal(q.growth.coins-p.growth.coins,18);
 assert.equal(claimMission(q,'daily','bosses',now).growth.coins,q.growth.coins);
 assert.equal(missionNames(q,now+86400000).includes('seconds'),false);
 function missionNames(c,t){return availableMissionRewards(c,t).map(([key])=>key)}
});
