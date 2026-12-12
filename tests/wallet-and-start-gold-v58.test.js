import test from 'node:test';
import assert from 'node:assert/strict';
import {walletAmount,compactAmount} from '../src/walletAmountsV58.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {START_GOLD} from '../src/games/star-breaker/core/Fleet.js';
import {normalizeCampaign,upgradePrice} from '../src/games/star-breaker/core/campaignV30.js';
import {labQuote,labStartingGold,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';

test('wallet keeps exact amounts and shows one decimal plus single-letter denominations',()=>{
 assert.deepEqual(walletAmount(9_999,'ko'),{exact:'9,999',shown:'9.9K'});
 assert.deepEqual(walletAmount(9_999.5,'de'),{exact:'9.999,5',shown:'9.9K'});
 assert.deepEqual(walletAmount(10_000,'en'),{exact:'10,000',shown:'10K'});
 assert.deepEqual(walletAmount(19_988,'en'),{exact:'19,988',shown:'19.9K'});
 assert.deepEqual(walletAmount(999_999,'en'),{exact:'999,999',shown:'999.9K'});
 assert.deepEqual(walletAmount(12_988_201,'en'),{exact:'12,988,201',shown:'12.9M'});
 assert.equal(walletAmount(2e9).shown,'2B');
 assert.equal(walletAmount(2500).shown,'2.5K');
 assert.deepEqual([3,6,9,12,15,18,21,24,27,30].map(n=>compactAmount(10**n)),['1K','1M','1B','1T','1P','1E','1Z','1Y','1R','1Q']);
 assert.equal(compactAmount(999),null);
 assert.equal(walletAmount(4.3e18).shown,'4.3E');
 assert.deepEqual(walletAmount(Infinity),{exact:'0',shown:'0'});
});

test('starting-gold research uses timed lab without currency cost, queues, saves, and caps at Lv.50',()=>{
 const start=normalizeCampaign({currency:1000,permanent:{maxHp:1,damage:1,attackSpeed:1,crit:1,critDamage:1,regen:1,goldRate:1,goldGain:1},labV50:{pierceChance:1,outerIntercept:1},growth:{coins:3000}});
 const quote=labQuote(start,'startGold');
 assert.deepEqual({paid:quote.paid,time:quote.durationMs,level:quote.level},{paid:0,time:60_000,level:1});
 const underway=scheduleLabResearch(start,'startGold',100_000);
 const schedule=readLabSchedule(underway);
 assert.equal(labStartingGold(underway),0);
 assert.equal(settleLabResearch(underway,schedule.active.endsAt-1),underway);
 const queued=scheduleLabResearch(underway,'startGold',100_001);
 const persisted=normalizeCampaign(JSON.parse(JSON.stringify(queued)));
 const levelOne=settleLabResearch(persisted,schedule.active.endsAt);
 assert.equal(labStartingGold(levelOne),25);
 const levelTwo=settleLabResearch(levelOne,readLabSchedule(levelOne).active.endsAt);
 assert.equal(labStartingGold(levelTwo),50);
 assert.equal(levelTwo.growth.coins,3000);
 assert.equal(labStartingGold({labV50:{startGold:200}}),3750);
 assert.equal(labQuote(normalizeCampaign({currency:1000,permanent:{maxHp:1},labV50:{startGold:50}}),'startGold'),null);
});

test('starting-gold bonus applies to fresh standard and dungeon battles but never adds to resumed gold',()=>{
 globalThis.window??={addEventListener(){},removeEventListener(){}};
 const canvas={width:360,height:780,getContext:()=>({})};
 const campaign=normalizeCampaign({growth:{coins:17_000},labV50:{startGold:4}});
 for(const [campaignTrial,base] of [[0,START_GOLD],[101,40]]){
  const fresh=new GameEngine(canvas,{campaign,campaignTrial});
  assert.equal(fresh.gold,base+100);
  assert.equal(fresh.campaign.growth.coins,17_000);
  fresh.gold=42;
  const resumed=new GameEngine(canvas,{campaign,campaignTrial});
  resumed.restore(fresh.snapshot());
  assert.equal(resumed.gold,42);
  assert.equal(resumed.campaign.growth.coins,17_000);
 }
});
