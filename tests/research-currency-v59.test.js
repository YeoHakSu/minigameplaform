import test from 'node:test';
import assert from 'node:assert/strict';
import {applyTestWallet,claimProduction,migrateCampaignV38,productionInfo,SHOP_ITEMS} from '../src/games/star-breaker/core/economyV36.js';
import {claimMission,dayKey} from '../src/games/star-breaker/core/campaignV30.js';
import {labQuote,labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';

test('V59 converts an existing V58 balance 1:1 just once and refunds canceled cost research',()=>{
 const legacy={simplifiedV38:true,testWalletVersion:2,currency:2_000_100,researchData:25,storageLevel:3,permanent:{damage:7},growth:{coins:80,relicTickets:19},
  labV50:{time:5,cost:2,startGold:4,active:{id:'cost',level:3,paid:100,durationMs:200000,endsAt:1_000_000},queued:{id:'cost',level:4,paid:120,durationMs:210000}}};
 const p=migrateCampaignV38(legacy);
 assert.equal(p.currency,0);assert.equal(p.researchData,0);
 assert.deepEqual(p.researchCurrencyMigratedV59,{points:2_000_125,retiredResearchRefund:220});
 assert.equal(p.growth.coins,2_000_425);
 assert.equal(p.growth.relicTickets,950);assert.equal(p.storageLevel,3);assert.equal(p.permanent.damage,7);
 assert.equal(p.labV50.cost,undefined);assert.equal(p.labV50.time,5);assert.equal(p.labV50.startGold,4);
 assert.equal(readLabSchedule(p).active,null);assert.equal(readLabSchedule(p).queued,null);
 assert.deepEqual(applyTestWallet(JSON.parse(JSON.stringify(p))),p);
 assert.equal(legacy.labV50.cost,2);assert.equal(legacy.growth.coins,80);
});

test('V59 migration does not restart or discard an ongoing eligible project or eligible queue',()=>{
 const active={id:'stat:damage',level:4,paid:60,durationMs:75_000,endsAt:1_000_000};
 const queued={id:'stat:damage',level:5,paid:75,durationMs:90_000};
 const old={testWalletVersion:2,permanent:{damage:3},labV50:{cost:1,active,queued}};
 const p=applyTestWallet(old);
 assert.deepEqual(readLabSchedule(p).active,{...active,effectsV76:true});assert.deepEqual(readLabSchedule(p).queued,{...queued,effectsV76:true});
 const complete=settleLabResearch(p,1_000_000);
 assert.equal(complete.permanent.damage,4);assert.equal(readLabSchedule(complete).active.endsAt,1_090_000);
 assert.equal(complete.growth.coins,0);
});

test('legacy five-minute clock retains its original marker without stacking gold',()=>{
 const now=48*3_600_000;
 let p=applyTestWallet({testWalletVersion:2,production:{gold:now-120_000,research:now-750_000,relic:now-360_000}});
 assert.deepEqual(productionInfo(p,now).amount,{gold:60,follower:0});
 p=claimProduction(p,now);
 assert.equal(p.growth.coins,60);assert.equal(p.production.bonusGold,now-150_000);
 assert.equal(p.production.research,undefined);
 assert.deepEqual(productionInfo(p,now).amount,{gold:0,follower:0});
 assert.deepEqual(productionInfo(p,now+150_000).amount,{gold:60,follower:0});
 assert.equal(SHOP_ITEMS.some(item=>item.id==='points'),false);
 const next=claimMission({...p,day:dayKey(now),daily:{kills:300}},'daily','kills',now);
 assert.equal(next.growth.coins,1060);assert.equal(claimMission(next,'daily','kills',now).growth.coins,1060);
});

test('time-only battle-speed research completes one level at a time and is capped at level three, with no dungeon clears needed',()=>{
 let p=applyTestWallet({testWalletVersion:2,permanent:{maxHp:1,damage:1,attackSpeed:1,crit:1,critDamage:1,regen:1,goldRate:1,goldGain:1},labV50:{'boost:maxHp':1,'boost:damage':1,'boost:attackSpeed':1,'boost:crit':1,'boost:critDamage':1,'boost:regen':1,'boost:goldRate':1,pierceChance:1,outerIntercept:1,startGold:1},growth:{clears:[0,0,0,0,0]}});
 for(let i=1;i<=3;i++){
  p=scheduleLabResearch(p,'battleSpeed',1_000_000*i);
  const job=readLabSchedule(p).active;
  assert.equal(job.paid,0);assert.equal(labTechLevel(p,'battleSpeed'),i-1);
  p=settleLabResearch(p,job.endsAt);
  assert.equal(labTechLevel(p,'battleSpeed'),i);
 }
 assert.equal(labQuote(p,'battleSpeed'),null);assert.equal(p.growth.coins,0);assert.equal(p.currency,0);
});
