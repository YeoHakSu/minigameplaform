import test from 'node:test';
import assert from 'node:assert/strict';
import {betaWallet,patchBetaWallet,resetBetaDungeonAttempts} from '../src/games/star-breaker/core/betaToolsV76.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {growthDay,dungeonTierOptions} from '../src/games/star-breaker/core/growthV31.js';
import {simulateArena} from '../src/arenaSimulationV72.js';
test('beta wallet clamps each amount without changing regular accounts',()=>{
 const regular=normalizeCampaign({growth:{coins:15}});
 assert.equal(patchBetaWallet(regular,{coins:500}),regular);
 assert.equal(resetBetaDungeonAttempts(regular),regular);
 const beta={...regular,betaV76:{}}, next=patchBetaWallet(beta,{coins:999,relicTickets:55,slot1Shards:4,slot2Shards:7,startingGold:12000,followerEggShards:-5,crystals:'23',researchPoints:17});
 const wallet=betaWallet(normalizeCampaign(next));
 assert.deepEqual(wallet,{coins:999,relicTickets:55,followerEggShards:0,slot1Shards:4,slot2Shards:7,researchPoints:17,crystals:23,startingGold:10000});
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
