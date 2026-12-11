import test from 'node:test';
import assert from 'node:assert/strict';
import {betaWallet,patchBetaWallet,resetBetaDungeonAttempts} from '../src/games/star-breaker/core/betaToolsV76.js';
import {normalizeCampaign,bonuses} from '../src/games/star-breaker/core/campaignV30.js';
import {growthDay,dungeonTierOptions,relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
import {LAB_TECHS,labTechLevel,maxBetaLabResearch,readLabSchedule,resetBetaLabResearch,scheduleLabResearch,labBattleUpgradeCap,labStartingGold} from '../src/games/star-breaker/core/labV50.js';
import {labSpeedTier} from '../src/games/star-breaker/core/upgradeCapV61.js';
import {storageHours} from '../src/games/star-breaker/core/economyV36.js';
import {simulateArena} from '../src/arenaSimulationV72.js';
test('beta wallet clamps each amount without changing regular accounts',()=>{
 const regular=normalizeCampaign({growth:{coins:15}});
 assert.equal(patchBetaWallet(regular,{coins:500}),regular);
 assert.equal(resetBetaDungeonAttempts(regular),regular);
 const beta={...regular,betaV76:{researchPoints:42}}, next=patchBetaWallet(beta,{coins:999,relicTickets:55,slotShards:11,startingGold:12000,followerEggShards:-5,crystals:'23',researchPoints:17,partDrawPromotion:90});
 const wallet=betaWallet(normalizeCampaign(next));
 assert.deepEqual(wallet,{coins:999,relicTickets:55,followerEggShards:0,slotShards:11,partDrawPromotion:3,crystals:23,startingGold:12000});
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
 const regular=normalizeCampaign({storageLevel:1,labV50:{time:1,upgradeCap:1},growth:{coins:15,dungeonResearchMs:61},production:{gold:now-999999999}});
 assert.equal(maxBetaLabResearch(regular,now),regular);
 const loaded=scheduleLabResearch(scheduleLabResearch({...regular,betaV76:{crystals:30}},'storage',now),'time',now);
 // These tests exercise accumulated dungeon credit separately from ordinary scheduling.
 const beta={...loaded,growth:{...loaded.growth,dungeonResearchMs:71}};
 const before=readLabSchedule(beta);
 assert.equal(before.active?.id,'storage');
 assert.equal(before.queued?.id,'time');
 const next=normalizeCampaign(maxBetaLabResearch(beta,now));
 for(const tech of LAB_TECHS)assert.equal(labTechLevel(next,tech.id),tech.cap,tech.id);
 assert.equal(labTechLevel(regular,'time'),1);
 assert.equal(readLabSchedule(next).active,null);
 assert.equal(readLabSchedule(next).queued,null);
 assert.equal(next.growth.coins,15);
 assert.equal(next.betaV76.crystals,30);
 assert.equal(next.growth.dungeonResearchMs,71);
 assert.equal(next.production.gold,now-8.5*3600000);
 assert.equal(readLabSchedule(beta).active?.id,'storage');
});

test('beta reset drops actual legacy effects and pending research without spending, refunding or claiming anything',()=>{
 const now=Date.now(),job={id:'storage',level:21,paid:8,durationMs:60_000,endsAt:now+60_000};
 const gear=Array.from({length:13},(_,n)=>({id:'retained-'+n,key:'freeze',quality:90-n,stars:0}));
 const profile=normalizeCampaign({
  clear:[10,20,30],xp:123,growth:{
   coins:25,relicTickets:111,equipmentGachaV65:true,slot1Shards:31,slot2Shards:32,slotGachaV65:true,followerEggShards:33,
   relicLab:{designV77:true,capacity:29,duration:10,earnedV76:{capacity:20,drawCooldown:20,quality:20,sale:60}},
   partsV48:true,partInventory:[gear],partEquipped:[gear[0].id],partDrawPromotion:2,
   dungeonResearchMs:14_000,dungeonStartGoldQueue:[40],followers:[{type:'homing',id:'beta-unit'}]},
  storageLevel:20,labEffectsV77:{stats:{damage:18,maxHp:23,attackSpeed:4},storage:20},
  permanent:{damage:10,maxHp:10},production:{gold:now-10_000,relic:now-5_000},
  labV50:{speedResearchV77:true,legacyStageSpeedMask:7,battleSpeed:3,speedResearch:20,upgradeCap:20,startGold:20,time:20,active:job,queued:{id:'storage',level:22,paid:5,durationMs:60_000}}
 });
 assert.equal(resetBetaLabResearch(profile),profile);
 const beta={...profile,betaV76:{crystals:108,startingGold:200}};
 const next=normalizeCampaign(resetBetaLabResearch(beta));
 for (const tech of LAB_TECHS) assert.equal(labTechLevel(next,tech.id),0,tech.id);
 assert.deepEqual(bonuses(next),bonuses(normalizeCampaign()));
 assert.equal(labBattleUpgradeCap(next),10);
 assert.equal(labStartingGold(next),0);
 assert.equal(labSpeedTier(next.labV50),0);
 assert.equal(next.labV50.legacyStageSpeedMask,0);
 assert.equal(storageHours(next),8);
 assert.deepEqual(relicLabEffects(next.growth.relicLab),relicLabEffects());
 assert.deepEqual(betaWallet(next),betaWallet(beta));
 assert.deepEqual(next.production,beta.production);
 assert.deepEqual(next.growth.partInventory[0],gear);
 assert.deepEqual(next.growth.partEquipped,beta.growth.partEquipped);
 assert.deepEqual(next.growth.followers,beta.growth.followers);
 assert.deepEqual(next.growth.dungeonStartGoldQueue,[40]);
 assert.equal(next.growth.dungeonResearchMs,14_000);
 assert.deepEqual(next.clear,beta.clear);
 assert.equal(next.xp,beta.xp);
 assert.equal(readLabSchedule(next).active,null);
 assert.equal(readLabSchedule(next).queued,null);
 assert.equal(readLabSchedule(beta).active?.paid,8);
 assert.equal(readLabSchedule(beta).queued?.paid,5);
});

test('resource max, promotion controls and zone 2 switch mutate only an isolated test snapshot',async()=>{
 const {BETA_WALLET_LIMIT,createBetaCampaign,maxBetaWallet,setBetaSlotArea2,betaSlotArea2,setBetaDrawPromotions,betaDrawPromotions}=await import('../src/games/star-breaker/core/betaToolsV76.js');
 const regular=normalizeCampaign({growth:{coins:13,slotPoolV96:true,ringLayouts:['starter','twin'],ringCopies:[0,0],slotInventory:{starter:1,twin:1},
   followers:[{id:'orange',type:'orange'}],formation:[null,null,null,'orange',null,null],equipped:['orange'],slotOuterUnlocked:true}});
 const before=structuredClone(regular);
 assert.equal(maxBetaWallet(regular),regular);assert.equal(setBetaSlotArea2(regular,false),regular);assert.equal(setBetaDrawPromotions(regular,{equipment:3,slots:2}),regular);
 const test=createBetaCampaign(regular), rich=maxBetaWallet(test);
 const wallet=betaWallet(rich);
 for(const key of ['coins','crystals','relicTickets','followerEggShards','slotShards'])assert.equal(wallet[key],BETA_WALLET_LIMIT);
 assert.equal(wallet.startingGold,Number.MAX_SAFE_INTEGER);
 assert.equal(wallet.partDrawPromotion,0);
 const ascended=setBetaDrawPromotions(rich,{equipment:3,slots:2});
 assert.deepEqual(betaDrawPromotions(ascended),{equipment:3,slots:2});
 assert.equal(betaWallet(ascended).coins,wallet.coins);
 const locked=normalizeCampaign(setBetaSlotArea2(ascended,false));
 assert.equal(betaSlotArea2(locked),false);assert.equal(locked.growth.ringLayouts[1],null);
 assert.equal(locked.growth.followers[0].id,'orange');
 const reopened=normalizeCampaign(setBetaSlotArea2(locked,true));
 assert.equal(betaSlotArea2(reopened),true);assert.equal(reopened.growth.ringLayouts[1],'twin');
 assert.equal(reopened.growth.formation[3],'orange');assert.deepEqual(regular,before);
});
