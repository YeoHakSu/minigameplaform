import assert from 'node:assert/strict';
import {test} from 'node:test';
import {finishCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {canDismantleFollower,dismantleFollower,normalizeGrowth} from '../src/games/star-breaker/core/growthV31.js';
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
test('one persistent ticket per three individually dismantled surplus followers',()=>{
 const unit=(id,type='red',stars=0)=>({id,type,stars,xp:0});
 let p=normalizeGrowth({slotTickets:0,followers:[unit('assigned'),unit('a'),unit('b'),unit('c'),unit('ascended','red',1),unit('unique','orange')],equipped:['assigned']},now);
 for(const id of ['assigned','ascended','unique','missing']){
  assert.equal(canDismantleFollower(p,id,now),false);
  assert.equal(dismantleFollower(p,id,now).removed,false);
 }
 for(const [i,id] of ['a','b','c'].entries()){
  const result=dismantleFollower(p,id,now);
  assert.equal(result.removed,true);
  assert.equal(result.tickets,i===2?1:0);
  p=normalizeGrowth(JSON.parse(JSON.stringify(result.growth)),now+86400000);
  assert.equal(p.followerDismantleProgress,(i+1)%3);
 }
 assert.equal(p.slotTickets,1);
 assert.deepEqual(p.followers.map(x=>x.id),['assigned','ascended','unique']);
 assert.equal(dismantleFollower(p,'c',now).removed,false);
});
