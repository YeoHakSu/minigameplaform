import assert from 'node:assert/strict';
import test from 'node:test';
import {drawFollowerEggs,drawRingLayouts} from '../src/games/star-breaker/core/growthV31.js';
import {followerDrawChance,followerDrawCost} from '../src/games/star-breaker/core/followerDrawResearch.js';
import {getLabTech,labQuote,labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
const now=Date.UTC(2026,11,9);
const funds={followerEggShards:425,slotPoolV96:true,slotShards:425};
const benefits={discountLevel:30,extraLevel:30};
const rng=(values)=>{let i=0;return ()=>values[i++%values.length];};

test('research rises by 0.5 percentage points and caps at 15%; fees round per transaction',()=>{
 assert.equal(followerDrawChance(1),.005);assert.equal(followerDrawChance(30),.15);assert.equal(followerDrawChance(31),.15);
 assert.equal(followerDrawCost(1,50,1),50);
 assert.equal(followerDrawCost(10,50,1),498);
 assert.equal(followerDrawCost(500,50,30),21250);
});
test('only the paid draws incur a fee and increase the slot promotion meter',()=>{
 const follower=drawFollowerEggs(funds,10,()=>0,now,benefits);
 assert.equal(follower.items.length,20);assert.equal(follower.growth.followers.length,20);
 assert.equal(follower.growth.followerEggShards,0);
 const slot=drawRingLayouts(funds,10,()=>0,now,0,benefits);
 assert.equal(slot.ids.length,20);assert.equal(slot.outcomes.length,20);
 assert.equal(slot.growth.slotShards,0);assert.equal(slot.growth.slotDrawV96.draws,10);
 assert.equal(slot.growth.slotDrawV96.totalDraws,10);
 assert.equal(drawFollowerEggs({...funds,followerEggShards:424},10,()=>assert.fail('unaffordable'),now,benefits).items.length,0);
});
test('the bonus uses a strict probability threshold, no chained bonuses',()=>{
 assert.equal(drawFollowerEggs(funds,1,rng([.6,.149,.8]),now,benefits).items.length,2);
 assert.equal(drawFollowerEggs(funds,1,rng([.6,.15,.8]),now,benefits).items.length,1);
 assert.equal(drawRingLayouts(funds,1,rng([.6,.15,.8]),now,0,benefits).ids.length,1);
});
test('research completes and roundtrips in normal saved campaign state',()=>{
 const discount='followerDrawDiscount',extra='followerDrawExtra';
 const p=normalizeCampaign({labV50:{time:1}});
 assert.equal(getLabTech(discount).cap,30);assert.equal(getLabTech(extra).cap,30);
 assert.equal(labQuote(p,extra),null);
 const running=scheduleLabResearch(p,discount,now),done=settleLabResearch(running,running.labV50.active.endsAt);
 assert.equal(labTechLevel(done,discount),1);assert.equal(readLabSchedule(done)[discount],1);
 assert.equal(labQuote(done,extra).level,1);
 assert.equal(readLabSchedule(normalizeCampaign({labV50:{[extra]:33}}))[extra],30);
});
