import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {cancelQueuedLabResearch,labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {enabledNotificationTime,researchNotificationPayload,researchNotificationPlan} from '../src/researchNotificationsV102.js';
const now=1_000_000;
const initial=()=>scheduleLabResearch(normalizeCampaign({permanent:{maxHp:1},labV50:{startGold:1,time:1,upgradeCap:1}}),'stat:damage',now);
const plan=(campaign,options={})=>researchNotificationPlan(campaign,{now,enabledAt:now-50,...options});
const payload=(campaign,options)=>researchNotificationPayload(plan(campaign,options));

test('research alerts are off without a device opt-in, even with a valid order',()=>{
 assert.equal(enabledNotificationTime(null),0);
 assert.equal(enabledNotificationTime({enabledAt:true}),0);
 assert.equal(enabledNotificationTime({enabledAt:now}),now);
 assert.deepEqual(payload(initial(),{enabledAt:0}),{enabled:false});
});

test('opt-in schedules active and queued natural deadlines with a stable, distinct identity',()=>{
 const active=initial();
 const queued=scheduleLabResearch(active,'storage',now+1);
 const jobs=readLabSchedule(queued);
 const result=payload(queued,{scope:'a'});
 assert.equal(result.at,jobs.active.endsAt);
 assert.equal(result.next.at,jobs.active.endsAt+jobs.queued.durationMs);
 assert.equal(result.title,'연구 완료');
 assert.match(result.body,/공격력 Lv.1/);
 assert.notEqual(result.id,result.next.id);
 assert.deepEqual(payload(JSON.parse(JSON.stringify(queued)),{scope:'a'}),result);
 assert.notEqual(payload(queued,{scope:'b'}).id,result.id);
 assert.notEqual(payload(queued,{scope:'a',locale:'en'}).title,result.title);
});

test('updating a future deadline or cancelling syncs only the live plan',()=>{
 const active=initial();
 const queued=scheduleLabResearch(active,'storage',now+1);
 const prior=plan(queued);
 const withoutQueue=cancelQueuedLabResearch(queued,now+2);
 assert.equal(payload(withoutQueue,{previous:prior}).next,undefined);
 assert.equal(payload(withoutQueue,{previous:prior}).id,prior.entries[0].id);
 const edited=normalizeCampaign({...withoutQueue,labV50:{...withoutQueue.labV50,active:{...withoutQueue.labV50.active,endsAt:withoutQueue.labV50.active.endsAt-999}}});
 const newPlan=plan(edited,{previous:prior});
 assert.notEqual(researchNotificationPayload(newPlan).id,prior.entries[0].id);
 const stopped=stopLabResearch(edited,readLabSchedule(edited).active,now+3);
 assert.deepEqual(payload(stopped,{previous:newPlan}),{enabled:true});
});

test('natural settlement does not cancel due alarms, and neither account switches nor a later opt-in revive them',()=>{
 const active=initial(),due=readLabSchedule(active).active.endsAt;
 const previous=plan(active,{scope:'a'});
 const done=settleLabResearch(active,due);
 assert.equal(labTechLevel(done,'stat:damage'),1);
 assert.equal(payload(done,{now:due,previous,scope:'a'}).id,previous.entries[0].id);
 assert.equal(payload(active,{now:due+1,enabledAt:due+1}).id,undefined);
 assert.equal(payload(done,{now:due,previous,scope:'another-account'}).id,undefined);
 assert.equal(payload(done,{now:due+86_400_001,previous,scope:'a'}).id,undefined);
 const queued=scheduleLabResearch(active,'storage',now+1);
 const carry=plan(queued,{scope:'a'});
 const next=settleLabResearch(queued,due);
 const continued=payload(next,{now:due,previous:carry,scope:'a'});
 assert.equal(continued.id,carry.entries[0].id);
 assert.equal(continued.next.id,carry.entries[1].id);
});
