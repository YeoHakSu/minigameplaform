import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {researchBaseDiscountMs,rewardDungeon,dungeonInfo} from '../src/games/star-breaker/core/growthV31.js';
import {applyNewResearchBaseDiscount,labDuration,labEffectiveDuration,labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {dungeonRewardParts} from '../src/dungeonRewardV65.js';
import {researchNotificationPlan} from '../src/researchNotificationsV102.js';
const t=Date.UTC(2026,11,13,5);
const seed=()=>normalizeCampaign({permanent:{maxHp:1},labV50:{startGold:1,time:1,upgradeCap:1}});
const job=p=>readLabSchedule(p).active;
const clear=(p,id,key,at,sweep=false)=>{
 const r=rewardDungeon(p.growth,id,key,at,sweep);
 assert.equal(r.awarded,true);
 const next=applyNewResearchBaseDiscount(p,{...p,growth:r.growth},at);
 return [next,r.reward];
};
test('highest 1 → 2 → 1 is 20s → 40s → 40s permanently, including sweep and reload',()=>{
 const [one]=clear(seed(),2,'one',t);
 const [two]=clear(one,7,'two',t+1);
 const [replay,receipt]=clear(two,2,'replay',t+86_400_000,true);
 assert.deepEqual([one,two,replay].map(researchBaseDiscountMs),[20_000,40_000,40_000]);
 assert.equal(receipt.amount,40);
 assert.equal(replay.growth.dungeonResearchMs,0);
 assert.equal(researchBaseDiscountMs(normalizeCampaign(JSON.parse(JSON.stringify(replay)))),40_000);
 assert.deepEqual(dungeonRewardParts(dungeonInfo(2),2).map(p=>p.amount),[20]);
 assert.equal(researchBaseDiscountMs({...seed(),betaV76:{dungeonClears:{497:true}}}),2_000_000);
});
test('percent reduces the base first, then 40s applies on every subsequent job including a reservation',()=>{
 const p={...seed(),growth:{...seed().growth,clears:[0,2,0,0,0]}};
 const a=scheduleLabResearch(p,'stat:damage',t);
 const queued=scheduleLabResearch(a,'storage',t+1),q=readLabSchedule(queued).queued;
 assert.equal(job(a).endsAt-t,59_400-40_000);
 assert.equal(researchNotificationPlan(queued,{now:t,enabledAt:t-1}).entries[1].at,job(a).endsAt+labDuration('storage',1,1)-40_000);
 const b=settleLabResearch(queued,job(a).endsAt);
 assert.equal(labTechLevel(b,'stat:damage'),1);
 assert.equal(job(b).endsAt-job(a).endsAt,labEffectiveDuration(p,q));
 const c=scheduleLabResearch(settleLabResearch(b,job(b).endsAt),'stat:attackSpeed',job(b).endsAt+1);
 assert.equal(job(c).endsAt-(job(b).endsAt+1),59_400-40_000);
 assert.equal(researchBaseDiscountMs(c),40_000);
 assert.equal(job(stopLabResearch(queued,job(queued),t+2)).endsAt,t+2+labEffectiveDuration(p,q));
});
test('only a new best retroactively shortens an active timer, at most down to one second',()=>{
 const [one]=clear(seed(),2,'one',t);
 const a=scheduleLabResearch(one,'storage',t+1);
 const [two]=clear(a,7,'two',t+2);
 assert.equal(job(two).endsAt,job(a).endsAt-20_000);
 const [replay]=clear(two,2,'again',t+86_400_000);
 // The long study was settled only if naturally due; lower clears never add a reduction.
 if(job(replay))assert.equal(job(replay).endsAt,job(two).endsAt);
 const cap={...seed(),growth:{...seed().growth,clears:[0,100,0,0,0]}};
 assert.equal(job(scheduleLabResearch(cap,'stat:damage',t)).endsAt,t+1000);
});
