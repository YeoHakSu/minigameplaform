import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign,bonuses} from '../src/games/star-breaker/core/campaignV30.js';
import {LAB_TECHS,LAB_DISPLAY_TREES,OUTER_SLOT_RESEARCH,getLabTech,labDuration,labQuote,labTechLevel,labBattleUpgradeCap,labStartingGold,settleLabResearch,scheduleLabResearch,readLabSchedule} from '../src/games/star-breaker/core/labV50.js';
import {runSpeeds} from '../src/games/star-breaker/core/runProgress.js';
import {storageHours} from '../src/games/star-breaker/core/economyV36.js';
import {relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
const base=raw=>normalizeCampaign(raw);
const speeds=campaign=>runSpeeds(new Set(),false,campaign);
const T=1_000_000;
test('V116 uses exact durations and preserves separate design caps',()=>{
 const exceptions={dailyRewardGold:50,dailyRewardFollower:20,startGold:50,time:20,battleSpeed:3,'relic:batch':10,'relic:drawCooldown':15,'relic:capacity':10,'relic:sale':50,pierceChance:50,outerIntercept:50,
 ...Object.fromEntries(['damage','attackSpeed','maxHp','crit','critDamage','goldGain','goldRate','regen'].map(id=>['stat:'+id,50])),
 ...Object.fromEntries(['damage','attackSpeed','maxHp','crit','critDamage','goldRate','regen'].map(id=>['boost:'+id,50]))};
 assert.equal(LAB_TECHS.length,41);
 assert.ok(LAB_TECHS.every(t=>t.cap===(exceptions[t.id]??30)));
 assert.equal(labDuration('stat:damage',50,20),276_480_000);
 assert.equal(labDuration('upgradeCap',30,20),138_240_000);
 assert.equal(labDuration('relic:batch',10,20),207_360_000);
 assert.equal(labDuration('relic:drawCooldown',15,20),172_800_000);
 const p=base({storageLevel:20,permanent:{maxHp:1},labV50:{upgradeCap:30,startGold:50,time:20},growth:{relicLab:{batch:20,capacity:20}}});
 assert.equal(storageHours(p),18);assert.equal(labBattleUpgradeCap(p),40);assert.equal(labStartingGold(p),3750);
 assert.equal(relicLabEffects(p.growth.relicLab).batch,10);assert.equal(relicLabEffects(p.growth.relicLab).capacity,15);
 assert.equal(labQuote(p,'stat:damage').durationMs,48_000);
 for(const id of ['upgradeCap','time','startGold','relic:batch'])assert.equal(labQuote(p,id),null);
});
test('V77 preserves paid active and queued research above the former cap',()=>{
 const id='stat:damage';
 const p=base({permanent:{damage:24},labV50:{active:{id,level:25,paid:330,durationMs:90000,endsAt:T},queued:{id,level:26,paid:345,durationMs:90000}}});
 assert.equal(labTechLevel(p,id),24);assert.equal(bonuses(p).damage,.48);assert.equal(labQuote(p,id),null);
 const done=settleLabResearch(JSON.parse(JSON.stringify(p)),T+90000);
 assert.equal(labTechLevel(done,id),26);assert.equal(bonuses(done).damage,.52);assert.equal(labQuote(done,id),null);
 assert.equal(labQuote({...done,permanent:{...done.permanent,maxHp:1},labV50:{...done.labV50,startGold:1}},id).level,27);
});
test('battle speed preserves legacy tiers and stage grants but new players unlock at 1/2/3',()=>{
 for(let old=1;old<=3;old++)assert.equal(speeds(base({labV50:{battleSpeed:old}})).at(-1),2+old);
 for(const [old, expected] of [[3,1],[10,2],[20,3]]) assert.equal(labTechLevel(base({labV50:{battleSpeed:old,legacySpeedUnlock:0}}),'battleSpeed'),expected);
 let p=base({labV50:{battleSpeed:0,active:{id:'battleSpeed',level:1,paid:0,durationMs:30000,endsAt:T},queued:{id:'battleSpeed',level:2,paid:0,durationMs:45000}}});
 assert.equal(speeds(p).at(-1),2);
 p=settleLabResearch(p,T);assert.equal(speeds(p).at(-1),3);
 p=settleLabResearch(p,T+45000);assert.equal(speeds(p).at(-1),4);
 const fresh=base({});
 assert.equal(fresh.labV50.speedModelV74,true);
 for(const [lv,speed] of [[0,2],[1,3],[2,4],[3,5]])assert.equal(speeds({...fresh,labV50:{...fresh.labV50,speedResearch:lv}}).at(-1),speed);
 assert.deepEqual(speeds({...fresh,clear:[10,20,30]}),[.5,1,2]);
 assert.deepEqual(speeds(base({clear:[10,30]})),[.5,1,2,3,5]);
});

test('V73 speed work above old level three migrates without moving its deadlines',()=>{
 const id='battleSpeed', active={id,level:10,paid:0,durationMs:50_000,endsAt:T};
 const old=base({labV50:{battleSpeed:9,legacySpeedUnlock:0,active,
  queued:{id:'stat:damage',level:1,paid:0,durationMs:75_000}}});
 const migrated=readLabSchedule(JSON.parse(JSON.stringify(old)));
 assert.equal(migrated.battleSpeed,1);
 assert.deepEqual(migrated.active,{...active,level:2,legacySpeedStep:15});
 const next=settleLabResearch(old,T);
 assert.equal(speeds(next).at(-1),4);
 assert.equal(readLabSchedule(next).active.endsAt,T+75_000);
});
test('all 1528 steps complete through actual queues with the time discount track first',()=>{
 let p=base({growth:{clears:[1,1,1,0,0],coins:59000}}), now=T, count=0;
 const sequence=[getLabTech('time'), ...LAB_DISPLAY_TREES.flatMap(tab=>tab.rows.flat()).filter(id=>id!=='time'&&id!==OUTER_SLOT_RESEARCH).map(getLabTech)];
 for(const tech of sequence){
  for(let i=labTechLevel(p,tech.id);i<tech.cap;i++){
   const q=labQuote(p,tech.id);
   assert.equal(q.level,i+1);
   p=scheduleLabResearch(p,tech.id,now);
   now+=q.durationMs;
   p=settleLabResearch(JSON.parse(JSON.stringify(p)),now);
   count++;
  }
  assert.equal(labQuote(p,tech.id),null);
 }
 assert.equal(count,1528);
 assert.equal(now-T,124_520_544_000);
});

test('3× follows gold gain research without dungeon eligibility, timing milestones are retained',()=>{
 const id='battleSpeed', fresh=base({permanent:{maxHp:1,damage:1,attackSpeed:1,crit:1,critDamage:1,regen:1,goldRate:1,goldGain:1},labV50:{'boost:maxHp':1,'boost:damage':1,'boost:attackSpeed':1,'boost:crit':1,'boost:critDamage':1,'boost:regen':1,'boost:goldRate':1,pierceChance:1,outerIntercept:1,startGold:1}});
 const p={...fresh,labV50:{...fresh.labV50,legacySpeedResearch:9},growth:{clears:[0,0,0,0,0]}};
 const noGoldGain={...p,permanent:{...p.permanent,goldGain:0},growth:{clears:[1,1,1,1,1]}};
 assert.equal(labQuote(noGoldGain,id),null);
 assert.equal(labQuote(p,id).level,1);
 for(const [lv,hours] of [[1,48],[2,84],[3,120]]) assert.equal(labDuration(id,lv),hours*3_600_000);
 const charged=scheduleLabResearch(p,id,T);
 const done=settleLabResearch(charged,readLabSchedule(charged).active.endsAt);
 assert.equal(speeds(done).at(-1),3);
});
test('current and legacy saves apply fixed research rates',()=>{
 const fresh=base({}); const sample={...fresh,permanent:{...fresh.permanent,maxHp:30,goldRate:30,goldGain:15}};
 const values=bonuses(sample);
 assert.equal(values.goldRate,.30);
 assert.equal(values.goldGain,.15);
 assert.equal(values.maxHp,.30);
 const legacy=base({permanent:{maxHp:20,goldRate:10}});
 assert.equal(bonuses(legacy).maxHp,.2);
 assert.equal(bonuses(legacy).goldRate,.1);
 assert.equal(bonuses(legacy).goldGain,0);
});
