import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {LAB_TREE,LAB_TECHS,labDuration,labMissingPrerequisites,labPrerequisites,labQuote,labTechLevel,labTechUnlocked,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {storageHours,productionInfo} from '../src/games/star-breaker/core/economyV36.js';
import {drawParts,normalizeGrowth,relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
const START=2_000_000,HOUR=3_600_000;

test('research maps all projects once and allows a successor reservation during its required first level',()=>{
 const nodeIds=LAB_TREE.flatMap(tab=>tab.rows.flat());
 assert.deepEqual(nodeIds.toSorted(),LAB_TECHS.map(tech=>tech.id).toSorted());
 assert.deepEqual(labPrerequisites('stat:attackSpeed'),['stat:damage']);
 assert.deepEqual(labPrerequisites('stat:crit'),['stat:attackSpeed']);
 assert.deepEqual(labPrerequisites('stat:critDamage'),['stat:crit']);
 assert.deepEqual(labPrerequisites('stat:regen'),['stat:critDamage']);
 const fresh=normalizeCampaign({permanent:{maxHp:1},labV50:{startGold:1}});
 assert.deepEqual(labMissingPrerequisites(fresh,'stat:attackSpeed'),['stat:damage']);
 assert.equal(labQuote(fresh,'stat:attackSpeed'),null);
 assert.strictEqual(scheduleLabResearch(fresh,'stat:attackSpeed',START),fresh);
 assert.equal(labTechUnlocked(fresh,'stat:maxHp'),true);
 const underway=scheduleLabResearch(fresh,'stat:damage',START);
 const doneAt=readLabSchedule(underway).active.endsAt;
 assert.equal(readLabSchedule(scheduleLabResearch(underway,'stat:attackSpeed',doneAt-1)).queued.requiresCompletionOf,'stat:damage');
 const done=settleLabResearch(underway,doneAt);
 assert.equal(labTechLevel(done,'stat:damage'),1);
 assert.equal(labQuote(done,'stat:attackSpeed').level,1);
 assert.equal(labQuote(done,'stat:crit'),null);
 assert.equal(labQuote(done,'stat:critDamage'),null);
});

test('old completed, running and reserved tracks retain effects, ceilings and clocks behind new gates',()=>{
 const active={id:'relic:capacity',level:16,paid:0,durationMs:3*HOUR,endsAt:START+HOUR};
 const queued={id:'relic:extra',level:1,paid:0,durationMs:HOUR};
 const raw=normalizeCampaign({permanent:{critDamage:6},growth:{relicLab:{capacity:15}},labV50:{speedResearchV77:true,active,queued}});
 assert.equal(labTechUnlocked(raw,'stat:critDamage'),false);
 assert.equal(labTechUnlocked(raw,'relic:extra'),false);
 assert.deepEqual(readLabSchedule(raw).active,active);
 assert.deepEqual(readLabSchedule(raw).queued,queued);
 const next=settleLabResearch(JSON.parse(JSON.stringify(raw)),active.endsAt);
 assert.equal(labTechLevel(next,'relic:capacity'),16);
 assert.equal(labTechLevel(next,'relic:quality'),0);
 assert.equal(readLabSchedule(next).active.endsAt,active.endsAt+queued.durationMs);
 const done=settleLabResearch(next,active.endsAt+queued.durationMs);
 assert.equal(labTechLevel(done,'relic:extra'),1);
 assert.equal(labQuote(done,'relic:extra'),null);
 assert.equal(labQuote(done,'relic:capacity'),null);
});

test('capacity, quality, sale, extra drop and production use the explicit V114 rates',()=>{
 const track=Array.from({length:10},(_,i)=>(i+1)*7.2*.8);
 assert.deepEqual(track.map((_,i)=>labDuration('relic:capacity',i+1,20)/HOUR),track.map(h=>Math.round(h*100)/100));
 assert.equal(Array.from({length:10},(_,i)=>labDuration('relic:capacity',i+1)).reduce((a,b)=>a+b,0),16.5*24*HOUR);
 assert.equal(labDuration('relic:capacity',1),7.2*HOUR);
 assert.equal(labDuration('relic:capacity',11,20),0);
 assert.equal(labDuration('relic:quality',31,20),0);
 const tier=[0,1,5,10,20,30,100].map(level=>relicLabEffects({capacity:level,quality:level,sale:level,extra:level}));
 assert.deepEqual(tier.map(x=>x.capacity),[5,6,10,15,15,15,15]);
 assert.deepEqual(tier.map(x=>x.quality),[0,1,5,10,20,30,30]);
 assert.deepEqual(tier.map(x=>Math.round(x.sale*100)),[100,101,105,110,120,130,150]);
 assert.deepEqual(tier.map(x=>Math.round(x.extra*1_000)),[0,5,25,50,100,150,150]);
 assert.deepEqual([0,1,30].map(storageLevel=>storageHours({storageLevel})),[8,8.5,23]);
 const now=100*HOUR;
 const raw=normalizeCampaign({storageLevel:1,production:{gold:now-8.7*HOUR,bonusGold:now-8.7*HOUR,relic:now-25*HOUR}});
 assert.deepEqual(productionInfo(raw,now).amount,{gold:15300,follower:72});
});

test('normalization and new rolls preserve a historical inventory already above revised capacity',()=>{
 const old=Array.from({length:41},(_,i)=>({id:'old-'+i,key:'guard',quality:i}));
 const raw=normalizeGrowth({partsV48:true,relicLab:{capacity:30},partInventory:[old],partEquipped:['old-2'],relicTickets:1},START);
 assert.equal(raw.partInventory[0].length,41);
 const rolled=drawParts(raw,1,START,()=>0);
 assert.equal(rolled.partInventory[0].length,41);
 assert.deepEqual(rolled.partInventory[0].map(i=>i.id).toSorted(),old.map(i=>i.id).toSorted());
 assert.equal(rolled.partEquipped[0],'old-2');
 assert.equal(rolled.lastPartDraw.items[0].sold,true);
});
