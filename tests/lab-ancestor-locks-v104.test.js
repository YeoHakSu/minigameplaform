import assert from 'node:assert/strict';
import test from 'node:test';
import {bonuses,normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {LAB_TREE,labAncestorPrerequisites,labMissingPrerequisites,labPrerequisites,labQuote,labTechLevel,labTechUnlocked,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';

const NOW=2_100_000;
test('legacy attack Lv1 does not unlock attack speed while maximum HP is Lv0',()=>{
 const before=normalizeCampaign({permanent:{damage:1,attackSpeed:4},labV50:{startGold:1}});
 assert.deepEqual(labPrerequisites('stat:attackSpeed'),['stat:damage']);
 assert.deepEqual(labAncestorPrerequisites('stat:attackSpeed'),['stat:maxHp','startGold','stat:damage']);
 assert.deepEqual(labMissingPrerequisites(before,'stat:attackSpeed'),['stat:maxHp']);
 assert.equal(labTechLevel(before,'stat:damage'),1);
 assert.equal(labTechLevel(before,'stat:attackSpeed'),4);
 assert.equal(bonuses(before).damage,.02);
 assert.equal(bonuses(before).attackSpeed,.08);
 for(const id of ['stat:damage','stat:attackSpeed','stat:crit','pierceChance']){
  assert.equal(labTechUnlocked(before,id),false);
  assert.equal(labQuote(before,id),null);
  assert.strictEqual(scheduleLabResearch(before,id,NOW),before);
 }
 const started=scheduleLabResearch(before,'stat:maxHp',NOW);
 const active=readLabSchedule(started).active;
 assert.equal(active.id,'stat:maxHp');
 assert.equal(labQuote(started,'stat:attackSpeed'),null);
 const after=settleLabResearch(started,active.endsAt);
 assert.equal(labQuote(after,'stat:attackSpeed').level,5);
 assert.equal(labQuote(after,'stat:damage').level,2);
});

test('gear, skills and support require earlier ancestors even if their direct parent and descendant are already levelled',()=>{
 const examples=[
  [normalizeCampaign({growth:{relicLab:{drawCooldown:1,capacity:2}}}),'relic:capacity','relic:batch'],
  [normalizeCampaign({labV50:{'skill:gravity':1,'skill:orbital':2}}),'skill:orbital','skill:shockwave'],
  [normalizeCampaign({labV50:{upgradeCap:1},storageLevel:2}),'storage','time'],
 ];
 for(const [p,node,root] of examples){
  assert.equal(labTechLevel(p,node),2);
  assert.equal(labTechLevel(p,labPrerequisites(node)[0]),1);
  assert.deepEqual(labMissingPrerequisites(p,node),[root]);
  assert.equal(labQuote(p,node),null);
  const started=scheduleLabResearch(p,root,NOW);
  const end=readLabSchedule(started).active.endsAt;
  assert.equal(labQuote(started,node),null);
  assert.equal(labQuote(settleLabResearch(started,end),node).level,3);
 }
});

test('paid legacy in-flight and queued work settle with original deadlines but cannot authorize new downstream work',()=>{
 const active={id:'stat:damage',level:2,paid:70,durationMs:75_000,endsAt:NOW};
 const queued={id:'stat:attackSpeed',level:1,paid:80,durationMs:85_000};
 const legacy=normalizeCampaign({permanent:{damage:1},labV50:{speedResearchV77:true,active,queued},growth:{coins:100}});
 const saved=normalizeCampaign(JSON.parse(JSON.stringify(legacy)));
 assert.deepEqual(readLabSchedule(saved).active,active);
 assert.deepEqual(readLabSchedule(saved).queued,queued);
 const activeOnly=normalizeCampaign({...saved,labV50:{...saved.labV50,queued:null}});
 assert.equal(labQuote(activeOnly,'stat:damage'),null);
 assert.equal(labQuote(activeOnly,'stat:attackSpeed'),null);
 const intermediate=settleLabResearch(saved,NOW);
 assert.deepEqual(readLabSchedule(intermediate).active,{...queued,endsAt:NOW+queued.durationMs});
 const done=settleLabResearch(intermediate,NOW+queued.durationMs);
 assert.equal(labTechLevel(done,'stat:damage'),2);
 assert.equal(labTechLevel(done,'stat:attackSpeed'),1);
 assert.equal(done.growth.coins,100);
 assert.equal(labQuote(done,'stat:attackSpeed'),null);
});

test('every distinct ancestor on both incoming branches is transitively included for nodes after the merge',()=>{
 const combat=LAB_TREE.find(x=>x.id==='combat');
 assert.deepEqual(labPrerequisites('stat:regen'),['stat:critDamage','outerIntercept']);
 assert.deepEqual(labAncestorPrerequisites('battleSpeed').toSorted(),combat.rows.flat().filter(id=>id!=='battleSpeed').toSorted());
});
