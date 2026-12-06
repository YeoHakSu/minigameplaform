import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign,bonuses} from '../src/games/star-breaker/core/campaignV30.js';
import {LAB_TECHS,labQuote,labTechLevel,labBattleUpgradeCap,labStartingGold,settleLabResearch,scheduleLabResearch,readLabSchedule} from '../src/games/star-breaker/core/labV50.js';
import {runSpeeds} from '../src/games/star-breaker/core/runProgress.js';
import {storageHours} from '../src/games/star-breaker/core/economyV36.js';
import {relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
const base=raw=>normalizeCampaign(raw);
const speeds=campaign=>runSpeeds(new Set(),false,campaign);
const T=1_000_000;
test('V64 every tech has 20 new-order levels and effects progress to Lv20',()=>{
 assert.ok(LAB_TECHS.every(t=>t.cap===20));
 const p=base({storageLevel:20,labV50:{upgradeCap:20,startGold:20,time:20},growth:{relicLab:{batch:20,capacity:20}}});
 assert.equal(storageHours(p),28);assert.equal(labBattleUpgradeCap(p),30);assert.equal(labStartingGold(p),1000);
 assert.equal(relicLabEffects(p.growth.relicLab).batch,23);assert.equal(relicLabEffects(p.growth.relicLab).capacity,30);
 assert.equal(labQuote(p,'stat:damage').durationMs,12000);
 for(const id of ['storage','upgradeCap','time','startGold','relic:batch','relic:capacity'])assert.equal(labQuote(p,id),null);
});
test('V64 preserves paid active and queued research beyond the new cap',()=>{
 const id='stat:damage';
 const p=base({permanent:{damage:24},labV50:{active:{id,level:25,paid:330,durationMs:90000,endsAt:T},queued:{id,level:26,paid:345,durationMs:90000}}});
 assert.equal(labTechLevel(p,id),24);assert.equal(bonuses(p).damage,.48);assert.equal(labQuote(p,id),null);
 const done=settleLabResearch(JSON.parse(JSON.stringify(p)),T+90000);
 assert.equal(labTechLevel(done,id),26);assert.equal(bonuses(done).damage,.52);assert.equal(labQuote(done,id),null);
});
test('V64 battle speed keeps old earned/paid tiers and uses 1/10/20 for new players',()=>{
 for(let old=1;old<=3;old++)assert.equal(speeds(base({labV50:{battleSpeed:old}})).at(-1),2+old);
 let p=base({labV50:{battleSpeed:0,active:{id:'battleSpeed',level:1,paid:0,durationMs:30000,endsAt:T},queued:{id:'battleSpeed',level:2,paid:0,durationMs:45000}}});
 assert.equal(speeds(p).at(-1),2);
 p=settleLabResearch(p,T);assert.equal(speeds(p).at(-1),3);
 p=settleLabResearch(p,T+45000);assert.equal(speeds(p).at(-1),4);
 let fresh=scheduleLabResearch(base({}),'battleSpeed',T);
 assert.equal(fresh.labV50.legacySpeedUnlock,0);
 fresh=settleLabResearch(fresh,readLabSchedule(fresh).active.endsAt);
 for(const [lv,speed] of [[1,3],[3,3],[9,3],[10,4],[19,4],[20,5]])assert.equal(speeds({...fresh,labV50:{...fresh.labV50,battleSpeed:lv}}).at(-1),speed);
 assert.deepEqual(speeds({...fresh,clear:[20,30]}),[.5,1,2,3,4,5]);
});
