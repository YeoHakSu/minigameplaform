import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {labCompletionUnread,markLabCompletionSeen} from '../src/games/star-breaker/core/labInboxV112.js';

const start=100_000;
const first=()=>scheduleLabResearch(normalizeCampaign(), 'stat:maxHp', start);

test('lobby completion survives save and remains unread as a queued job starts',()=>{
 const one=first();
 const both=scheduleLabResearch(one,'stat:maxHp',start);
 const deadline=readLabSchedule(both).active.endsAt;
 assert.equal(labCompletionUnread(both),false);
 assert.equal(settleLabResearch(both,deadline-1),both);
 const after=settleLabResearch(both,deadline);
 assert.equal(labCompletionUnread(after),true);
 assert.equal(after.labCompletionV112,1);
 assert.equal(readLabSchedule(after).active.level,2);
 const restored=normalizeCampaign(JSON.parse(JSON.stringify(after)));
 assert.equal(labCompletionUnread(restored),true);
 const seen=markLabCompletionSeen(restored);
 assert.equal(readLabSchedule(seen).active.level,2);
 assert.equal(labCompletionUnread(seen),false);
 assert.equal(markLabCompletionSeen(seen),seen);
 const done=settleLabResearch(seen,readLabSchedule(seen).active.endsAt);
 assert.equal(done.labCompletionV112,2);
 assert.equal(labCompletionUnread(done),true);
 assert.equal(settleLabResearch(done,deadline*10),done);
});

test('stopping work and replaying a previously completed level do not make completion alerts',()=>{
 const one=first(),job=readLabSchedule(one).active;
 const canceled=stopLabResearch(one,job,start+10);
 assert.equal(labCompletionUnread(canceled),false);
 const stale={...one,permanent:{...one.permanent,maxHp:1}};
 assert.equal(labCompletionUnread(settleLabResearch(stale,job.endsAt)),false);
});
