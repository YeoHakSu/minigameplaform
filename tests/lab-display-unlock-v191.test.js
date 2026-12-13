import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {LAB_DISPLAY_TREES,labPrerequisites,labAncestorPrerequisites,labMissingPrerequisites,labQuote,labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch} from '../src/games/star-breaker/core/labV50.js';

const expected={
 combat:[['startGold'],['boost:maxHp'],['boost:damage'],['boost:attackSpeed'],['boost:crit','pierceChance'],['boost:critDamage','outerIntercept'],['boost:regen'],['boost:goldRate'],['stat:goldGain'],['battleSpeed']],
 starting:[['stat:maxHp'],['stat:damage'],['stat:attackSpeed'],['stat:crit'],['stat:critDamage'],['stat:regen'],['stat:goldRate']],
 equipment:[['relic:batch'],['relic:drawCooldown'],['relic:capacity'],['relic:sale'],['relic:quality'],['relic:extra']],
 skills:[['skill:orbital'],['skill:shockwave'],['skill:gravity'],['skill:barrier'],['skill:repair'],['skill:amplify'],['skill:rapid']],
 followers:[['followerDrawDiscount'],['followerDrawExtra'],['slotDrawDiscount'],['slotDrawExtra'],['outerSlotUnlock']],
 lab:[['time'],['upgradeCap'],['storage'],['dailyRewardGold'],['dailyRewardFollower']],
};
const nowStart=Date.UTC(2026,11,12);
const restore=value=>normalizeCampaign(JSON.parse(JSON.stringify(value)));
const fresh=()=>normalizeCampaign({growth:{outerResearchRequired:true,coins:20_000}});

test('V191 displayed rows are the sole prerequisite graph, including both members of the preceding split row',()=>{
 assert.deepEqual(Object.fromEntries(LAB_DISPLAY_TREES.map(({id,rows})=>[id,rows])),expected);
 for(const [tab,rows] of Object.entries(expected)){
  for(const [index,row] of rows.entries()){
   for(const id of row){
    assert.deepEqual(labPrerequisites(id),rows[index-1]??[],tab+' '+id+' immediate prerequisites');
    assert.deepEqual(labAncestorPrerequisites(id),rows.slice(0,index).flat(),tab+' '+id+' all preceding rows');
   }
  }
 }
});

test('a running first level can unlock reservations, but the rest of the prior row must be complete',()=>{
 for(const [tab,rows] of Object.entries(expected)){
  let p=fresh(),now=nowStart;
  for(const [index,row] of rows.entries()){
   for(const id of row)assert.equal(labQuote(p,id)?.level,1,tab+' '+id);
   const firstLater=rows[index+1]?.[0];
   // Complete the right branch first so positional pairing cannot pass by mistake.
   for(const id of [...row].reverse()){
    if(firstLater){
     assert.ok(labMissingPrerequisites(p,firstLater).includes(id),tab+' '+firstLater+' needs '+id);
     assert.equal(labQuote(p,firstLater),null);
     assert.strictEqual(scheduleLabResearch(p,firstLater,now),p);
    }
    const started=scheduleLabResearch(p,id,now);
    assert.equal(readLabSchedule(started).active?.id,id);
    const end=readLabSchedule(started).active.endsAt;
    if(firstLater){
     const lastMissing=labMissingPrerequisites(p,firstLater).length===1;
     const preview=labQuote(settleLabResearch(started,end-1),firstLater);
     assert.equal(Boolean(preview),lastMissing,tab+' '+firstLater);
    }
    p=settleLabResearch(restore(started),end);
    now=end;
    assert.equal(labTechLevel(p,id),1);
   }
  }
  for(const [other,otherRows] of Object.entries(expected)){
   if(tab===other)continue;
   const root=otherRows[0][0],next=otherRows[1][0];
   assert.equal(labQuote(p,root)?.level,1,tab+' must not affect '+other+' root');
   assert.equal(labQuote(p,next),null,tab+' must not open '+other+' downstream');
  }
 }
});

test('V191 legacy Support levels and paid active/queued jobs survive without bypassing gate for a new order',()=>{
 const active={id:'dailyRewardGold',level:2,paid:120,durationMs:8_000,endsAt:nowStart+8_000,effectsV76:true};
 const queued={id:'dailyRewardFollower',level:2,paid:120,durationMs:15_000,effectsV76:true};
 const p=restore({growth:{coins:712},labV50:{dailyRewardGold:1,dailyRewardFollower:1,active,queued}});
 assert.deepEqual(readLabSchedule(p).active,active);
 assert.deepEqual(readLabSchedule(p).queued,queued);
 assert.equal(labTechLevel(p,'dailyRewardGold'),1);
 assert.equal(labTechLevel(p,'dailyRewardFollower'),1);
 const next=settleLabResearch(p,active.endsAt);
 assert.equal(labTechLevel(next,'dailyRewardGold'),2);
 assert.deepEqual(readLabSchedule(next).active,{...queued,endsAt:active.endsAt+queued.durationMs});
 const done=settleLabResearch(restore(next),active.endsAt+queued.durationMs);
 assert.equal(labTechLevel(done,'dailyRewardFollower'),2);
 assert.equal(done.growth.coins,712);
 for(const id of [active.id,queued.id]){
  assert.deepEqual(labMissingPrerequisites(done,id),['time','upgradeCap','storage']);
  assert.equal(labQuote(done,id),null);
 }
});

test('projected queue survives save, starts after completion, or refunds on stop',()=>{
 const before=normalizeCampaign({growth:{coins:20000},labV50:{time:1,upgradeCap:1}});
 const started=scheduleLabResearch(before,'storage',nowStart);
 assert.equal(labTechLevel(started,'storage'),0);
 const job=readLabSchedule(started).active;
 const pending=restore(scheduleLabResearch(started,'dailyRewardGold',nowStart+1));
 const reservation=readLabSchedule(pending).queued;
 assert.equal(reservation.requiresCompletionOf,'storage');
 assert.ok(reservation.paid>0);
 assert.equal(labQuote(pending,'dailyRewardFollower'),null);
 const next=settleLabResearch(pending,job.endsAt);
 assert.equal(labTechLevel(next,'storage'),1);
 assert.equal(readLabSchedule(next).active.id,'dailyRewardGold');
 const stopped=stopLabResearch(pending,job,nowStart+2);
 assert.equal(readLabSchedule(stopped).active,null);
 assert.equal(readLabSchedule(stopped).queued,null);
 assert.equal(labQuote(stopped,'dailyRewardGold'),null);
 assert.equal(stopped.growth.coins,started.growth.coins);
});
