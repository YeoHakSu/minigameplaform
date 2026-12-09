import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
 ACHIEVEMENTS,achievementRows,achievementReward,claimAchievementRewards,achievementBonuses,pendingAchievementIds,
 earnedAchievements,syncAccountAchievements,withStartingShards
} from '../src/games/star-breaker/core/achievements.js';

const row=id=>ACHIEVEMENTS.find(a=>a.id===id);

test('the five-minute survival achievement is hidden and no longer unlocks, with earned rewards preserved',()=>{
 const id='first:survive';
 assert.ok(!row(id));
 assert.ok(!achievementRows([id]).some(a=>a.id===id));
 assert.ok(!earnedAchievements({state:{elapsedTime:600}}).some(a=>a.id===id));
 const profile={...withStartingShards({}),achievements:[id],campaign:{growth:{coins:3}}};
 assert.deepEqual(pendingAchievementIds(profile.achievements,profile.achievementClaimed),[id]);
 assert.equal(achievementBonuses(profile.achievements).hp,.05);
 const claimed=claimAchievementRewards(profile,'all');
 assert.equal(claimed.campaign.growth.coins,3);
 assert.equal(claimed.campaign.starCrystals,10);
 assert.deepEqual(pendingAchievementIds(claimed.achievements,claimed.achievementClaimed),[]);
 assert.equal(claimAchievementRewards(claimed,'all'),claimed);
});

test('Removed achievements never appear as new goals; earned history remains claimable exactly once',()=>{
 const legacy='fleet:elite';
 const p={...withStartingShards({}),achievements:[legacy,'relic:passive:1','unrelated'],campaign:{growth:{coins:3}}};
 assert.ok(!achievementRows().some(a=>a.id===legacy));
 assert.equal(achievementRows(p.achievements).find(a=>a.id===legacy)?.retired,true);
 assert.ok(!earnedAchievements({state:{elapsedTime:0},lifeClaims:new Set(['passive:1']),fleet:{units:[]}}).some(a=>a.id==='relic:passive:1'));
 const next=claimAchievementRewards(p,'all');
 assert.equal(next.campaign.growth.coins,3);
 assert.equal(next.campaign.starCrystals,achievementReward(legacy)+achievementReward('relic:passive:1'));
 assert.deepEqual(next.achievementClaimed,[legacy,'relic:passive:1']);
 assert.equal(claimAchievementRewards(next,'all'),next);
});

test('Recruitment, discovery, draw totals and dungeon checks use live persistent counters',()=>{
 const profile={campaign:{growth:{followerRecruited:1,partDraws:9999,partExtra:1,partDiscoveries:['boss'],clears:[0,0,10,0,0],areaSlots:Array(6).fill('double')}}};
 const ids=syncAccountAchievements(profile).achievements;
 for(const id of ['first:recruit','account:draw','account:gearOption:boss','account:dungeonTraining'])assert.ok(ids.includes(id),id);
 assert.ok(!ids.includes('account:chips'));
 assert.equal(row('account:draw').goal,10000);
});

test('Research milestones use attainable caps and the current draw cooldown research',()=>{
 assert.equal(row('account:research').goal,380);
 assert.equal(row('account:lab').goal,145);
 for(const id of ['researchDamage','researchSpeed','researchCrit','researchHp','labQuality','labExtra','labBatch','labDuration','labCapacity','labSale']){
  assert.equal(row('account:'+id).goal,({labBatch:10,labDuration:15,labCapacity:10,labQuality:30,labExtra:30,labSale:50})[id]??50,id);
 }
 assert.ok(!syncAccountAchievements({campaign:{growth:{relicLab:{duration:50,drawCooldown:14}}}}).achievements.includes('account:labDuration'));
 assert.ok(syncAccountAchievements({campaign:{growth:{relicLab:{drawCooldown:15}}}}).achievements.includes('account:labDuration'));
});
