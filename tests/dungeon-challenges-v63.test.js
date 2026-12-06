import test from 'node:test';
import assert from 'node:assert/strict';
import {CHALLENGES,challengeFor,startChallenge,advanceChallenge,actChallenge,crateTarget,weakView,activeAttack,aliveDroneCount,repairPercent,routeView} from '../src/games/star-breaker/core/dungeonChallengeV63.js';
import {challengeCopy} from '../src/dungeonChallengeCopyV63.js';
import {dungeonInfo,dungeonAllowed} from '../src/games/star-breaker/core/growthV31.js';
import {finishCampaign} from '../src/games/star-breaker/core/campaignV30.js';

const start=(kind,tier=1,seed=741)=>startChallenge(challengeFor(kind,tier),'trial-'+kind,seed);

test('all five kinds stay under thirty seconds and retain the existing tier ID and reward',()=>{
 assert.deepEqual(CHALLENGES.map(x=>x.type),['crate','weak','route','drones','repair']);
 for(let id=1;id<=50;id++){
  const before=dungeonInfo(id),mission=challengeFor(before.kind,before.difficulty);
  assert.equal(mission.tier,before.difficulty);
  assert.ok(mission.limit>0&&mission.limit<=30);
  assert.ok(before.amount>=1);
  for(const locale of ['en','ja','zh-CN','es','fr','de','pt']){
   assert.doesNotMatch(challengeCopy(mission.title,locale),/[가-힣]/u);
   assert.doesNotMatch(challengeCopy(mission.objective,locale),/[가-힣]/u);
  }
 }
});

test('crates require two distinct correct glowing confirmations and an incorrect crate fails',()=>{
 const base=start(0);
 const target=crateTarget(base),first=actChallenge(base,target,100);
 assert.equal(first.count,1);
 assert.equal(first.result,null);
 assert.equal(actChallenge(first,target,101).count,1);
 const second=advanceChallenge(first,first.roundAt+1);
 assert.notEqual(crateTarget(second),target);
 const done=actChallenge(second,crateTarget(second),second.ms+1);
 assert.deepEqual(done.result,{won:true,reason:'objective'});
 assert.equal(actChallenge(done,0,99_000),done);
 assert.deepEqual(actChallenge(base,(target+1)%3,100).result,{won:false,reason:'crateMiss'});
});

test('weak-point hits count only when exposed and require three openings at all tiers',()=>{
 for(const tier of [1,10]){
  let s=start(1,tier);
  assert.equal(actChallenge(s,0,0).count,0);
  for(let hit=1;hit<=3;hit++){
   let view;
   for(let t=s.ms+1;t<24000;t+=60){
    s=advanceChallenge(s,t);view=weakView(s);
    if(view.open)break;
   }
   assert.ok(view.open);
   assert.equal(actChallenge(s,(view.target+1)%3,s.ms).count,hit-1);
   s=actChallenge(s,view.target,s.ms);
   assert.equal(s.count,hit);
   assert.equal(!!s.result,hit===3);
  }
  assert.ok(s.result.won);
 }
});

test('two-layer shot must cross both loaned training gates and land before deadline',()=>{
 let s=start(2,10);
 const view=routeView(s);
 assert.deepEqual(view.inner.filter(i=>view.outer.includes(i)),[view.correct]);
 s=actChallenge(s,(view.correct+1)%4,100);
 assert.equal(s.result,null);
 s=advanceChallenge(s,430);
 assert.equal(s.feedback,'routeMiss');
 const due=challengeFor(2).limit*1000;
 const late=advanceChallenge(s,due-100);
 assert.equal(advanceChallenge(actChallenge(late,routeView(late).correct,late.ms),due).result.reason,'timeout');
 const correct=actChallenge(s,routeView(s).correct,500);
 const done=advanceChallenge(correct,1000);
 assert.deepEqual(done.result,{won:true,reason:'objective'});
 assert.equal(done.ms,820);
});

test('drone assault can lose one drone, fails as soon as two are destroyed, and clears only when time ends',()=>{
 let s=start(3,10);
 assert.equal(actChallenge(s,0,10).doneAttacks.length,0);
 for(const attack of s.waves){
  if(attack.lane===0)continue;
  s=advanceChallenge(s,attack.at+25);
  const incoming=activeAttack(s,attack.lane);
  assert.equal(incoming.id,attack.id);
  s=actChallenge(s,attack.lane,attack.at+25);
 }
 s=advanceChallenge(s,24999);
 assert.equal(aliveDroneCount(s),2);
 assert.equal(s.result,null);
 const done=advanceChallenge(s,25000);
 assert.equal(done.result.won,true);
 const idle=advanceChallenge(start(3,10),75000);
 assert.equal(idle.result.reason,'destroyed');
 assert.ok(idle.ms<25000);
});

test('repair needs a complete gauge and two timely defenses; taps on cooldown do not advance',()=>{
 let s=start(4);
 s=actChallenge(s,'repair',0);
 assert.equal(actChallenge(s,'repair',10).count,1);
 for(let t=100;t<9000;t+=100){
  s=advanceChallenge(s,t);
  if(activeAttack(s,0))s=actChallenge(s,'defend',t);
  s=actChallenge(s,'repair',t);
  if(s.result)break;
 }
 assert.equal(repairPercent(s),100);
 assert.equal(s.blocked,2);
 assert.equal(s.result.won,true);
 assert.equal(advanceChallenge(start(4),25000).result.reason,'destroyed');
});

test('a wall-clock jump resolves without applying late input; terminal outcomes cannot change',()=>{
 let state=start(0);
 state=actChallenge(state,crateTarget(state),90000);
 assert.equal(state.count,0);
 assert.equal(state.ms,20000);
 assert.deepEqual(state.result,{won:false,reason:'timeout'});
 assert.equal(advanceChallenge(state,90001),state);
});

test('existing daily credit still spends attempts only on successful unique runs',()=>{
 const now=Date.now(),seen=[];
 for(let trialId=1;trialId<=5;trialId++){
  const d=dungeonInfo(trialId),id='clear-'+trialId;
  const won={id,stage:1,trialId,won:true,seconds:8};
  const failed=finishCampaign(null,{...won,won:false},now);
  assert.equal(failed.growth.used[d.kind],0);
  const result=finishCampaign(failed,won,now);
  assert.equal(result.growth.used[d.kind],1);
  assert.equal(result.growth.clears[d.kind],1);
  assert.equal(result.growth.dungeonRuns[id],true);
  assert.equal(finishCampaign(result,won,now).growth.used[d.kind],1);
  assert.equal(dungeonAllowed(result.growth,trialId+5,now),true);
  seen.push(d.kind);
 }
 assert.equal(new Set(seen).size,5);
});
