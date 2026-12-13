import test from 'node:test';
import assert from 'node:assert/strict';
import {availableMissionRewards,claimMission,claimAllMissions,dayKey,weekKey} from '../src/games/star-breaker/core/campaignV30.js';

test('lobby notices show only claimable daily and weekly mission rewards and expire',()=>{
 const now=Date.parse('2026-12-09T03:00:00Z');
 const raw={day:dayKey(now),week:weekKey(now),daily:{kills:300},weekly:{kills:1500,trials:3,claimed_trials:true}};
 assert.deepEqual(availableMissionRewards(raw,now),[['kills',300,1000],['kills',1500,5000]]);
 const daily=claimMission(raw,'daily','kills',now);
 assert.deepEqual(availableMissionRewards(daily,now),[['kills',1500,5000]]);
 const all=claimAllMissions(daily,now);
 assert.equal(all.growth.coins-daily.growth.coins,5000);
 assert.deepEqual(availableMissionRewards(all,now),[]);
 assert.deepEqual(availableMissionRewards(raw,now+86400000),[['kills',1500,5000]]);
 assert.deepEqual(availableMissionRewards(raw,now+7*86400000),[]);
});

test('boss defeats and elapsed battle time count daily and weekly once, and claim once per period',async()=>{
 const {finishCampaign,MISSION_GOALS}=await import('../src/games/star-breaker/core/campaignV30.js');
 const now=Date.parse('2026-12-12T01:00:00Z');
 assert.deepEqual(Object.values(MISSION_GOALS).map(list=>list.length),[4,4]);
 const run={id:'normal-test-bosses',stage:1,won:true,bosses:3,seconds:300};
 let p=finishCampaign({},run,now);
 assert.equal(p.daily.bosses,3);assert.equal(p.daily.seconds,300);
 assert.equal(p.weekly.bosses,3);assert.equal(p.weekly.seconds,300);
 assert.equal(finishCampaign(p,run,now).daily.bosses,3);
 assert.equal(claimMission(p,'daily','bosses',now).growth.coins,p.growth.coins);
 for(let i=0;i<3;i++)p=finishCampaign(p,{...run,id:'boss-run-'+i,bosses:7,seconds:100},now);
 const q=claimMission(p,'daily','bosses',now);
 assert.equal(q.growth.followerEggShards-p.growth.followerEggShards,5);
 assert.equal(claimMission(q,'daily','bosses',now).growth.followerEggShards,q.growth.followerEggShards);
 assert.equal(missionNames(q,now+86400000).includes('seconds'),false);
 function missionNames(c,t){return availableMissionRewards(c,t).map(([key])=>key)}
});

test('mission goals, scaled battle time, and rewarded dungeon clears or sweeps',async()=>{
 const {finishCampaign,MISSION_GOALS,sweepCampaignDungeon,missionProgressValue}=await import('../src/games/star-breaker/core/campaignV30.js');
 const {advanceFrame}=await import('../src/games/star-breaker/core/runProgress.js');
 // Campaign normalization uses the live KST day; keep this fixture on the same day.
 const now=Date.now();
 assert.deepEqual(MISSION_GOALS.daily.map(([id,n])=>[id,n]),[['kills',300],['bosses',20],['seconds',600],['dungeons',8]]);
 assert.deepEqual(MISSION_GOALS.weekly.map(([id,n])=>[id,n]),[['kills',1500],['bosses',20],['seconds',3600],['dungeons',50]]);
 const engine={availableSpeeds:[1,2],speed:2,running:true,state:{paused:false},time:0,update(dt){this.time+=dt;}};
 advanceFrame(engine,10);engine.state.paused=true;advanceFrame(engine,10);
 assert.equal(engine.time,20);
 const failed={id:'failed-dungeon',stage:5,trialId:1,won:false,seconds:engine.time};
 const start=finishCampaign({},failed,now);
 assert.equal(start.daily.seconds,20);assert.equal(start.weekly.seconds,20);
 assert.equal(start.growth.used[0],0);assert.equal(missionProgressValue(start.daily,'dungeons'),0);
 assert.equal(finishCampaign(start,failed,now).daily.seconds,20);
 const cleared=finishCampaign(start,{...failed,id:'valid-clear',won:true,seconds:10},now);
 assert.equal(cleared.daily.seconds,30);assert.equal(cleared.daily.dungeons,1);
 const swept=sweepCampaignDungeon(cleared,1,'valid-sweep',now);
 assert.ok(swept.awarded);assert.equal(swept.campaign.daily.seconds,30);
 assert.equal(swept.campaign.daily.dungeons,2);assert.equal(swept.campaign.weekly.dungeons,2);
 assert.equal(sweepCampaignDungeon(swept.campaign,1,'no-ticket',now).campaign.daily.dungeons,2);
 const exited=finishCampaign(swept.campaign,{id:'abandoned',missionTimeOnly:true,seconds:12},now);
 assert.equal(exited.daily.seconds,42);assert.equal(exited.daily.dungeons,2);
});

test('daily and weekly reward currencies, completion bonus, and mixed bulk claims',()=>{
 const now=Date.parse('2026-12-13T09:00:00Z'), daily={kills:300,bosses:20,seconds:600,dungeons:8}, weekly={kills:1500,bosses:20,seconds:3600,dungeons:50};
 const raw={day:dayKey(now),week:weekKey(now),daily,weekly,growth:{slotShards:0,slotTickets:0,followerEggShards:0,coins:0}};
 const amounts=p=>[p.growth.coins,p.growth.followerEggShards,p.growth.slotShards];
 const short={...raw,daily:{...daily,dungeons:7}};
 assert.equal(claimMission(short,'daily','allComplete',now).growth.slotShards,0);
 const bonus=claimMission(raw,'daily','allComplete',now);
 assert.deepEqual(amounts(bonus),[0,0,10]);
 const total=claimAllMissions(bonus,now);
 assert.deepEqual(amounts(total),[12000,30,90]);
 assert.deepEqual(amounts(claimAllMissions(total,now)),[12000,30,90]);
 const onlyWeekly=claimAllMissions({...raw,day:'past'},now);
 assert.deepEqual(amounts(onlyWeekly),[10000,25,75]);
 assert.deepEqual(amounts(claimAllMissions({...raw,week:'past'},now)),[2000,5,15]);
});
