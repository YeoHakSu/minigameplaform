import test from 'node:test';
import assert from 'node:assert/strict';
import {betaWallet,patchBetaWallet,resetBetaDungeonAttempts} from '../src/games/star-breaker/core/betaToolsV76.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {growthDay,dungeonTierOptions} from '../src/games/star-breaker/core/growthV31.js';
import {LAB_TECHS,labTechLevel,maxBetaLabResearch,readLabSchedule,scheduleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {simulateArena} from '../src/arenaSimulationV72.js';
test('beta wallet clamps each amount without changing regular accounts',()=>{
 const regular=normalizeCampaign({growth:{coins:15}});
 assert.equal(patchBetaWallet(regular,{coins:500}),regular);
 assert.equal(resetBetaDungeonAttempts(regular),regular);
 const beta={...regular,betaV76:{researchPoints:42}}, next=patchBetaWallet(beta,{coins:999,relicTickets:55,slot1Shards:4,slot2Shards:7,startingGold:12000,followerEggShards:-5,crystals:'23',researchPoints:17,partDrawPromotion:90});
 const wallet=betaWallet(normalizeCampaign(next));
 assert.deepEqual(wallet,{coins:999,relicTickets:55,followerEggShards:0,slot1Shards:4,slot2Shards:7,partDrawPromotion:3,crystals:23,startingGold:10000});
 assert.ok(!Object.hasOwn(next.betaV76,'researchPoints'));
 assert.equal(betaWallet(patchBetaWallet(next,{partDrawPromotion:0})).partDrawPromotion,0);
 assert.equal(patchBetaWallet(next,{coins:11}).growth.partDrawPromotion,3);
 assert.equal(regular.growth.coins,15);assert.equal(next.currency,regular.currency);
});
test('beta reset restores two attempts per dungeon without rewinding clears or reward IDs',()=>{
 const now=Date.now(),raw={betaV76:{},growth:{day:growthDay(now),used:[2,1,2,1,0],clears:[1,2,3,4,5],dungeonRuns:{old:true}}};
 const next=resetBetaDungeonAttempts(raw);
 assert.deepEqual(Array.from({length:5},(_,index)=>dungeonTierOptions(next.growth,index,now).remain),[2,2,2,2,2]);
 assert.deepEqual(next.growth.clears,[1,2,3,4,5]);assert.equal(next.growth.dungeonRuns.old,true);assert.equal(raw.growth.used[0],2);
});
test('ranked simulation can neutralize research without changing local practice',()=>{
 const upgraded={campaign:{permanent:{maxHp:20,damage:20}}};
 const blank={campaign:{}};
 const neutral=simulateArena(upgraded,blank,{normalizeResearch:true});
 assert.equal(neutral.frames[0].first.maxHp,neutral.frames[0].second.maxHp);
 const practice=simulateArena(upgraded,blank);
 assert.ok(practice.frames[0].first.maxHp>practice.frames[0].second.maxHp);
});

test('beta max research applies every individual cap and clears both jobs without spending balances',()=>{
 const now=Date.UTC(2026,11,7);
 const regular=normalizeCampaign({growth:{coins:15,dungeonResearchMs:61},production:{gold:now-999999999}});
 assert.equal(maxBetaLabResearch(regular,now),regular);
 const loaded=scheduleLabResearch(scheduleLabResearch({...regular,betaV76:{crystals:30}},'storage',now),'time',now);
 // These tests exercise accumulated dungeon credit separately from ordinary scheduling.
 const beta={...loaded,growth:{...loaded.growth,dungeonResearchMs:71}};
 const before=readLabSchedule(beta);
 assert.equal(before.active?.id,'storage');
 assert.equal(before.queued?.id,'time');
 const next=normalizeCampaign(maxBetaLabResearch(beta,now));
 for(const tech of LAB_TECHS)assert.equal(labTechLevel(next,tech.id),tech.cap,tech.id);
 assert.equal(labTechLevel(regular,'time'),0);
 assert.equal(readLabSchedule(next).active,null);
 assert.equal(readLabSchedule(next).queued,null);
 assert.equal(next.growth.coins,15);
 assert.equal(next.betaV76.crystals,30);
 assert.equal(next.growth.dungeonResearchMs,71);
 assert.equal(next.production.gold,now-8*3600000);
 assert.equal(readLabSchedule(beta).active?.id,'storage');
});
