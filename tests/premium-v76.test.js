import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {readLabSchedule,finishLabWithStarCrystals,labTechLevel,scheduleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {instantResearchCrystalCost,researchRemainingSeconds,STAR_CRYSTAL_PACKS,starCrystalBalance} from '../src/games/star-breaker/core/premiumV76.js';

const hour=3_600_000, now=24*hour;
const makeWallet=crystals=>normalizeCampaign({betaV76:{crystals},permanent:{maxHp:1,damage:13},labV50:{startGold:1},storageLevel:1});
const quote=p=>{const active=readLabSchedule(p).active;return {...active,cost:instantResearchCrystalCost(active.endsAt-now)};};
test('star crystal price proposal and 10-minute ceiling',()=>{
 assert.deepEqual(STAR_CRYSTAL_PACKS.map(({krw,crystals})=>[krw,crystals]),[[4900,189],[9900,393],[19900,821],[49900,2136],[99900,4431]]);
 for(const [remaining,expected] of [[-1,0],[0,0],[1,1],[600000,1],[600001,1],[600999,1],[601000,2],[1200999,2],[1201000,3],[hour,6],[24*hour,144],[24*hour+1,144],[24*hour+1000,145],[7*24*hour,1008],[10*24*hour,1440]])assert.equal(instantResearchCrystalCost(remaining),expected);
});
test('the countdown and crystal price agree on the 10:00 to 10:01 boundary',()=>{
 for(const [ms,seconds,price] of [[0,0,0],[1,1,1],[599999,599,1],[600000,600,1],[600999,600,1],[601000,601,2]]){
  assert.equal(researchRemainingSeconds(ms),seconds);
  assert.equal(instantResearchCrystalCost(ms),price);
 }
});
test('beta crystals debit the recalculated cost and start the queued job without ordinary gold spending',()=>{
 const running=scheduleLabResearch(makeWallet(500),'stat:damage',now);
 const reserved=scheduleLabResearch(running,'time',now);
 const approval=quote(reserved),confirmedAt=now+hour;
 const cost=instantResearchCrystalCost(approval.endsAt-confirmedAt);
 assert.ok(cost<approval.cost);
 const next=finishLabWithStarCrystals(reserved,approval,confirmedAt);
 assert.equal(starCrystalBalance(reserved),500);
 assert.equal(starCrystalBalance(next),500-cost);
 assert.equal(next.growth.coins,reserved.growth.coins);
 assert.equal(labTechLevel(next,'stat:damage'),14);
 assert.equal(readLabSchedule(next).active.id,'time');
 assert.equal(readLabSchedule(next).active.endsAt,confirmedAt+readLabSchedule(reserved).queued.durationMs);
 assert.equal(readLabSchedule(next).queued,null);
 assert.equal(finishLabWithStarCrystals(next,approval,confirmedAt),next);
});
test('a changed job, higher quote, insufficient balance, and natural finish cannot deduct crystals',()=>{
 const running=scheduleLabResearch(makeWallet(1),'stat:damage',now);
 const approval=quote(running);
 assert.ok(approval.cost>1);
 assert.equal(finishLabWithStarCrystals(running,approval,now),running);
 const funded=scheduleLabResearch(makeWallet(500),'stat:damage',now);
 assert.equal(finishLabWithStarCrystals(funded,{...approval,endsAt:approval.endsAt-1},now),funded);
 assert.equal(finishLabWithStarCrystals(funded,{...approval,cost:approval.cost-1},now),funded);
 const finished=finishLabWithStarCrystals(funded,approval,approval.endsAt);
 assert.equal(labTechLevel(finished,'stat:damage'),14);
 assert.equal(starCrystalBalance(finished),500);
});

test('regular research with no crystals cannot complete from a valid quote',()=>{
 const running=scheduleLabResearch(normalizeCampaign({permanent:{maxHp:1,damage:13},labV50:{startGold:1}}),'stat:damage',now);
 const approval=quote(running);
 assert.equal(finishLabWithStarCrystals(running,approval,now),running);
 assert.equal(labTechLevel(running,'stat:damage'),13);
 assert.equal(starCrystalBalance(running),0);
});
