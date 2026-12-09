import test from 'node:test';
import assert from 'node:assert/strict';
import {createBetaCampaign} from '../src/games/star-breaker/core/betaToolsV76.js';
import {normalizeCampaign,bonuses} from '../src/games/star-breaker/core/campaignV30.js';
import {storageHours} from '../src/games/star-breaker/core/economyV36.js';
import {relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
import {labSpeedTier} from '../src/games/star-breaker/core/upgradeCapV61.js';
import {LAB_TECHS,labTechLevel,readLabSchedule,stepBetaLabResearch} from '../src/games/star-breaker/core/labV50.js';
const now=470_000;
const step=(p,id,d)=>stepBetaLabResearch(p,id,d,now);
test('only the isolated test campaign can step research; every registered track respects zero and its own cap',()=>{
 const regular=normalizeCampaign();
 const initial=JSON.stringify(regular);
 assert.strictEqual(step(regular,'time',1),regular);
 const beta=createBetaCampaign(regular);
 for(const tech of LAB_TECHS){
  const id=tech.id;
  let p=beta;
  assert.strictEqual(step(p,id,-1),p);
  const before=JSON.stringify(p);
  for(let i=1;i<=tech.cap;i++){
   p=normalizeCampaign(step(p,id,1));
   assert.equal(labTechLevel(p,id),i,id);
  }
  assert.strictEqual(step(p,id,1),p);
  assert.strictEqual(step(p,id,2),p);
  for(let i=tech.cap-1;i>=0;i--){
   p=normalizeCampaign(step(p,id,-1));
   assert.equal(labTechLevel(p,id),i,id);
  }
  assert.equal(JSON.stringify(beta),before);
 }
 assert.equal(JSON.stringify(regular),initial);
});
test('live beta values feed actual stat, combat speed, storage, and draw mechanics',()=>{
 let p=createBetaCampaign(normalizeCampaign({labV50:{speedResearchV109:true,speedResearchV77:true,battleSpeed:2,speedResearch:2,legacySpeedResearch:15,legacyStageSpeedMask:7},permanent:{critDamage:8},growth:{relicLab:{batch:9,duration:50}}}));
 p=step(step(p,'stat:damage',1),'stat:attackSpeed',1);
 assert.equal(bonuses(p).damage,.02);
 assert.equal(bonuses(p).attackSpeed,.02);
 p=normalizeCampaign(step(step(p,'battleSpeed',-1),'battleSpeed',-1));
 assert.equal(labSpeedTier(p.labV50),0);
 assert.equal(p.labV50.legacyStageSpeedMask,0);
 p=step(p,'storage',1);
 assert.equal(storageHours(p),8.5);
 p=step(p,'relic:drawCooldown',1);
 assert.equal(relicLabEffects(p.growth.relicLab).duration,2950);
 p=step(p,'relic:batch',-1);
 assert.equal(relicLabEffects(p.growth.relicLab).batch,9);
});
test('touching another track preserves both jobs; editing a job clears only its stale order',()=>{
 const active={id:'stat:damage',level:1,paid:0,durationMs:90_000,endsAt:now+10_000};
 const queued={id:'stat:attackSpeed',level:1,paid:0,durationMs:60_000};
 const before=createBetaCampaign(normalizeCampaign({labV50:{active,queued,speedResearchV109:true},growth:{coins:600,dungeonResearchMs:3000}}));
 const orders=readLabSchedule(before);
 const untouched=step(before,'time',1);
 assert.deepEqual(readLabSchedule(untouched).active,orders.active);
 assert.deepEqual(readLabSchedule(untouched).queued,orders.queued);
 const editQueued=step(before,queued.id,1);
 assert.deepEqual(readLabSchedule(editQueued).active,orders.active);
 assert.equal(readLabSchedule(editQueued).queued,null);
 const editActive=step(before,active.id,1);
 assert.deepEqual(readLabSchedule(editActive).active,{...orders.queued,endsAt:now+queued.durationMs});
 assert.equal(readLabSchedule(editActive).queued,null);
 assert.equal(editActive.growth.coins,before.growth.coins);
 assert.equal(editActive.growth.dungeonResearchMs,before.growth.dungeonResearchMs);
 assert.equal(editActive.labInboxV112,before.labInboxV112);
});
