import test from 'node:test';
import assert from 'node:assert/strict';
import {creditRewardStar,rewardStarAppearance} from '../src/games/star-breaker/core/rewardStarGrowth.js';
import {claimProduction,productionInfo} from '../src/games/star-breaker/core/economyV36.js';

const time=day=>Date.UTC(2026,11,day,15);
function run(missed=[],last=10){
 let s=null;
 for(let i=1;i<=last;i++)if(!missed.includes(i))s=creditRewardStar(s,time(i),1440);
 return s;
}
test('one credited claim per Seoul day, resets at 15:00 UTC',()=>{
 const s=creditRewardStar(null,time(1)-1,240);
 assert.equal(rewardStarAppearance(creditRewardStar(s,time(1)-1,240),time(1)-1).count,1);
 assert.equal(rewardStarAppearance(creditRewardStar(s,time(1),240),time(1)).count,2);
 assert.equal(creditRewardStar(s,time(1)-86400001,240),s);
});
test('star grows every credited day and colors move from blue toward red',()=>{
 let last=0;
 for(let i=0;i<=10;i++){
  const a=rewardStarAppearance(run([],i),time(i),{beforeEnding:true});
  assert.equal(a.count,i); assert.ok(a.scale>last);last=a.scale;
  assert.ok(!(a.color[1]>a.color[0]&&a.color[1]>a.color[2]));
 }
 assert.ok(rewardStarAppearance(null,time(1)).color[2]>.9);
 assert.ok(rewardStarAppearance(run(),time(10),{beforeEnding:true}).color[0]>.95);
});
test('all three endings follow the two five-day windows and remain fixed',()=>{
 for(const [misses,kind] of [[[],'black-hole'],[[7],'neutron'],[[3],'white-dwarf'],[[3,7],'white-dwarf'],[[10],'neutron']]){
  const s=run(misses),a=rewardStarAppearance(s,time(11));
  assert.equal(a.kind,kind);assert.equal(a.scale,1);assert.equal(a.drop,0);
  assert.equal(creditRewardStar(s,time(11)),s);
  assert.deepEqual(rewardStarAppearance(s,time(20)),a);
 }
 const a=rewardStarAppearance(run([3],7),time(7)),b=rewardStarAppearance(run([3],8),time(8));
 assert.equal(a.kind,'star');assert.equal(b.kind,'star');assert.ok(b.scale>a.scale);
 assert.equal(rewardStarAppearance(run([10]),time(10)).kind,'star');
});
test('payout and claim credit are saved together; repeat claims still pay normally',()=>{
 const now=time(1), mark=now-10*60000;
 const p={production:{gold:mark,bonusGold:mark,relic:mark}};
 const n=claimProduction(p,now), shown=productionInfo(p,now).amount;
 assert.equal(n.growth.coins-claimProduction(p,mark).growth.coins,shown.gold);
 assert.equal(rewardStarAppearance(n.rewardStarV164,now).count,1);
 assert.equal(claimProduction(p,mark).rewardStarV164,undefined);
 const sameDay=claimProduction(n,now+5*60000);
 assert.ok(sameDay.growth.coins>n.growth.coins);
 assert.equal(sameDay.rewardStarV164.claimed,n.rewardStarV164.claimed);
 assert.equal(sameDay.rewardStarV164.earnedMinutes,n.rewardStarV164.earnedMinutes+5);
});

test('two-day cooldown does not touch reward payout and replay starts on the next collection',async()=>{
 const {rewardStarReplay,restartRewardStar}=await import('../src/games/star-breaker/core/rewardStarGrowth.js');
 const s=run([3]), first=time(11);
 assert.equal(rewardStarReplay(s,first).daysLeft,2);
 assert.equal(rewardStarReplay(s,time(12)).daysLeft,1);
 assert.strictEqual(restartRewardStar(s,time(12)),s);
 assert.deepEqual(restartRewardStar(s,time(13)),{discovered:['white-dwarf']});
 const restarted=restartRewardStar(s,time(13));
 const next=creditRewardStar(restarted,time(15),240);
 assert.deepEqual(next.discovered,['white-dwarf']);
 assert.equal(rewardStarAppearance(next,time(15)).count,1);
 const missLast=run([10]);
 assert.equal(rewardStarReplay(missLast,time(11)).daysLeft,2);
 assert.equal(rewardStarReplay(missLast,time(13)).ready,true);
});

test('all 60 four-hour steps give a distinct size, capped at 240 hours',()=>{
 let state=null,previous=0;
 for(let i=0;i<=60;i++){
  const t=time(1)+i*4*3600000-1;
  if(i)state=creditRewardStar(state,t,240);
  const a=rewardStarAppearance(state,t,{beforeEnding:true});
  assert.equal(a.growthStage,i);assert.ok(a.scale>previous);previous=a.scale;
 }
 assert.equal(previous,3.45);
});
test('partial hours carry forward and the final date remains playable until the time cap or midnight',()=>{
 const t=time(1),raw=creditRewardStar(null,t,239);
 assert.equal(rewardStarAppearance(raw,t).growthStage,0);
 assert.equal(rewardStarAppearance(creditRewardStar(raw,t+60000,1),t+60000).growthStage,1);
 let s=run([],9);s=creditRewardStar(s,time(10),240);
 assert.equal(rewardStarAppearance(s,time(10)).kind,'star');
 assert.equal(rewardStarAppearance(s,time(10)).growthStage,55);
 assert.equal(rewardStarAppearance(s,time(11)).kind,'black-hole');
 s=creditRewardStar(s,time(10)+20*3600000,1200);
 assert.equal(rewardStarAppearance(s,time(10)+20*3600000).kind,'black-hole');
 assert.equal(rewardStarAppearance(s,time(10)+20*3600000,{beforeEnding:true}).growthStage,60);
});
