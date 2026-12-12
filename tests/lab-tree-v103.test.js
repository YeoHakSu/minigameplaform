import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {LAB_TREE,LAB_TECHS,labMissingPrerequisites,labPrerequisites,labQuote,labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';

const START=5_000_000;
const completeLv1=(p,id,now)=>{
 const scheduled=scheduleLabResearch(p,id,now);
 const order=readLabSchedule(scheduled).active;
 assert.equal(order?.id,id);
 assert.equal(order.level,1);
 return [settleLabResearch(scheduled,order.endsAt),order.endsAt];
};

test('Orbital Support leads the skill tree; the other research starters are unchanged',()=>{
 const combat=['startGold','stat:maxHp','stat:damage','stat:attackSpeed','stat:crit','pierceChance','stat:critDamage','outerIntercept','stat:regen','stat:goldRate','stat:goldGain','battleSpeed'];
 const equipment=['relic:batch','relic:drawCooldown','relic:capacity','relic:sale','relic:quality','relic:extra'];
 const skills=['skill:orbital','skill:shockwave','skill:gravity','skill:barrier','skill:repair','skill:amplify','skill:rapid'];
 const followers=['followerDrawDiscount','followerDrawExtra','slotDrawDiscount','slotDrawExtra'];
 const support=['time','upgradeCap','storage','dailyRewardGold','dailyRewardFollower'];
 const boost=['damage','attackSpeed','critDamage','crit','maxHp','regen','goldRate'].map(id=>'boost:'+id);
 const caps=[
  50,50,50,50,50,50,50,50,50,50,50,3,
  10,15,10,50,30,30,
  30,30,30,30,30,30,30,
  30,30,30,30,
  20,30,30,50,20,...boost.map(()=>50)
 ];
 const raw=normalizeCampaign({});
 const actual=LAB_TREE.flatMap(tab=>tab.rows.flat());
 assert.deepEqual(actual,[...combat,...equipment,...skills,...followers,...support,...boost]);
 assert.equal(new Set(actual).size,41);
 assert.deepEqual(actual.map(id=>LAB_TECHS.find(x=>x.id===id).cap),caps);
 assert.deepEqual(LAB_TREE.map(tab=>tab.rows.flat().filter(id=>Boolean(labQuote(raw,id)))),[
  ['startGold','stat:maxHp'],['relic:batch'],['skill:orbital'],['followerDrawDiscount'],['time'],boost
 ]);
 assert.ok(LAB_TREE.every(tab=>tab.rows.every((row,index)=>row.every(id=>labPrerequisites(id).every(parent=>tab.rows[index-1]?.includes(parent)||(id==='stat:damage'&&parent==='startGold'&&tab.rows[index-2]?.includes(parent)))))));
});

test('combat advances one completed level at a time, both branch ends before recovery, then opens speed after gold gain, without a dungeon gate',()=>{
 let now=START,p=normalizeCampaign({});
 for(const id of ['stat:maxHp','startGold','stat:damage','stat:attackSpeed','stat:crit','stat:critDamage']){
  if(!['stat:maxHp','startGold'].includes(id))assert.ok(labPrerequisites(id).length>0);
  [p,now]=completeLv1(p,id,now);
 }
 assert.equal(labQuote(p,'stat:regen'),null);
 assert.deepEqual(labMissingPrerequisites(p,'stat:regen'),['pierceChance','outerIntercept']);
 [p,now]=completeLv1(p,'pierceChance',now);
 const running=scheduleLabResearch(p,'outerIntercept',now);
 assert.strictEqual(scheduleLabResearch(running,'stat:regen',now+1),running);
 now=readLabSchedule(running).active.endsAt;
 p=settleLabResearch(running,now);
 for(const id of ['stat:regen','stat:goldRate','stat:goldGain']){
  [p,now]=completeLv1(p,id,now);
 }
 assert.equal(labTechLevel(p,'battleSpeed'),0);
 const step10=normalizeCampaign({...p,labV50:{...p.labV50,legacySpeedResearch:9},growth:{...p.growth,clears:[0,0,0,0,0]}});
 const noGoldGain={...step10,permanent:{...step10.permanent,goldGain:0}};
 assert.equal(labQuote(noGoldGain,'battleSpeed'),null);
 assert.equal(labQuote(step10,'battleSpeed').level,1);
 const cleared=normalizeCampaign({...step10,growth:{...step10.growth,clears:[2,3,4,0,0]}});
 assert.deepEqual(labQuote(step10,'battleSpeed'),labQuote(cleared,'battleSpeed'));
});

test('grandfathered research progress and both persisted orders survive reordered trees',()=>{
 const active={id:'time',level:1,paid:0,durationMs:75_000,endsAt:START};
 const queued={id:'stat:regen',level:1,paid:0,durationMs:122_000};
 const saved=normalizeCampaign({permanent:{damage:4},labV50:{active,queued,speedResearchV77:true}});
 const parsed=normalizeCampaign(JSON.parse(JSON.stringify(saved)));
 assert.deepEqual(readLabSchedule(parsed).active,active);
 assert.deepEqual(readLabSchedule(parsed).queued,queued);
 assert.equal(labTechLevel(parsed,'stat:maxHp'),0);
 assert.equal(labTechLevel(parsed,'stat:damage'),4);
 const early=settleLabResearch(parsed,START-1);
 assert.strictEqual(early,parsed);
 const final=settleLabResearch(parsed,START+queued.durationMs);
 assert.equal(labTechLevel(final,'time'),1);
 assert.equal(labTechLevel(final,'stat:regen'),1);
 assert.deepEqual(labMissingPrerequisites(final,'stat:regen'),['stat:maxHp','startGold','stat:attackSpeed','stat:crit','stat:critDamage','pierceChance','outerIntercept']);
 assert.equal(labQuote(final,'stat:regen'),null);
});
