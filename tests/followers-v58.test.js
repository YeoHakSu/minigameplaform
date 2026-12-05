import assert from 'node:assert/strict';
import {test} from 'node:test';
import {finishCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {ascendFollower,ascensionProgress,ascensionCost,normalizeGrowth,rewardDungeon} from '../src/games/star-breaker/core/growthV31.js';
const now=Date.UTC(2026,11,5);
test('only first standard stage clears award a random basic follower, idempotently',()=>{
 const run={id:'win',stage:1,won:true},initial={growth:{fusionCores:8}};
 const first=finishCampaign(initial,run,now,()=>.99);
 assert.deepEqual(first.firstClearFollower,{runId:'win',stage:1,type:'homing'});
 assert.deepEqual(first.growth.followers.map(v=>v.type),['homing']);
 assert.equal(first.growth.fusionCores,8);
 assert.equal(finishCampaign(first,run,now,()=>0).growth.followers.length,1);
 assert.equal(finishCampaign(first,{...run,id:'again'},now,()=>0).growth.followers.length,1);
 assert.equal(finishCampaign(first,{...run,id:'trial',trialId:3},now,()=>0).growth.followers.length,1);
 assert.equal(finishCampaign(first,{...run,id:'loss',stage:2,won:false},now,()=>0).growth.followers.length,1);
});
test('100 then 200 same-type material followers, no gold or core, with guarded deterministic trade',()=>{
 const unit=(id,type='red',stars=0,xp=0)=>({id,type,stars,xp});
 let p=normalizeGrowth({slotTickets:7,coins:0,followerDismantleProgress:2,followers:[
  unit('target','red',0,9000),unit('assigned'),unit('ascended','red',1),unit('other','orange'),unit('veteran','red',0,1000),
  ...Array.from({length:299},(_,i)=>unit('copy'+i))
 ],equipped:['assigned']},now);
 assert.equal(ascensionCost(0),100);assert.equal(ascensionCost(1),200);assert.equal(ascensionCost(2),300);
 let plan=ascensionProgress(p,'target');
 assert.equal(plan.available,300);assert.deepEqual(plan.ids.filter(id=>!id.startsWith('copy')),[]);
 assert.equal(ascendFollower({...p,equipped:['assigned',plan.ids[0]]},'target',now,plan.ids).followers[0].stars,0);
 p=ascendFollower(p,'target',now,plan.ids);
 assert.equal(p.followers[0].stars,1);assert.equal(p.followers[0].xp,9000);assert.equal(p.slotTickets,7);
 plan=ascensionProgress(p,'target');assert.equal(plan.need,200);assert.equal(plan.legacy,1);
 p=ascendFollower(p,'target',now,plan.ids);
 assert.equal(p.followers[0].stars,2);assert.equal(p.ascensionMaterialsUsed,300);
 assert.deepEqual(p.followers.map(x=>x.id),['target','assigned','ascended','other']);
});
test('Training clear and sweep each grant one slot ticket; only two per KST day',()=>{
 let p=normalizeGrowth({slotTickets:7,ascensionStones:8,followerDismantleProgress:2},now);
 let result=rewardDungeon(p,3,'clear',now);
 assert.equal(result.tickets,1);p=result.growth;assert.equal(p.slotTickets,8);
 assert.equal(rewardDungeon(p,3,'clear',now,true).awarded,false);
 result=rewardDungeon(p,3,'sweep',now,true);assert.equal(result.tickets,1);p=result.growth;
 assert.equal(p.slotTickets,9);assert.equal(p.ascensionStones,8);assert.equal(p.followerDismantleProgress,2);
 assert.equal(rewardDungeon(p,3,'third',now,true).awarded,false);
 assert.equal(rewardDungeon(p,3,'new-day',now+86400000,true).growth.slotTickets,10);
});
