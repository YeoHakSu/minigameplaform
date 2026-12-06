import assert from 'node:assert/strict';
import test from 'node:test';
import {
 DUNGEONS,DUNGEON_MAX_LEVEL,dungeonId,dungeonInfo,dungeonTierOptions,dungeonAllowed,
 rewardDungeon,normalizeGrowth,
} from '../src/games/star-breaker/core/growthV31.js';
import {finishCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';

const now=Date.UTC(2026,11,5,13);
const normalized=(overrides={})=>normalizeGrowth(overrides,now);
const forKind=(kind,level=1)=>dungeonId(level,DUNGEONS.findIndex(d=>d.legacyKind===kind));

test('existing dungeon IDs and clears are stable; old-tier choices contain cleared tiers only',()=>{
 const raw=normalized({clears:[3,10,2,0,6]});
 assert.deepEqual(DUNGEONS.map((_,index)=>dungeonId(1,index)),[1,2,4,3,5]);
 assert.deepEqual(DUNGEONS.map((_,index)=>dungeonId(10,index)),[46,47,49,48,50]);
 assert.deepEqual(dungeonTierOptions(raw,0,now),{highest:4,cleared:3,prior:[3,2,1],remain:2});
 assert.deepEqual(dungeonTierOptions(raw,1,now),{highest:DUNGEON_MAX_LEVEL,cleared:10,prior:[9,8,7,6,5,4,3,2,1],remain:2});
 assert.deepEqual(dungeonTierOptions(raw,2,now),{highest:1,cleared:0,prior:[],remain:2});
 assert.equal(dungeonInfo(51),null);
 assert.equal(dungeonAllowed(raw,forKind(0,4),now),true);
 assert.equal(dungeonAllowed(raw,forKind(0,5),now),false);
 assert.equal(dungeonAllowed(raw,forKind(0,4),now,true),false);
 assert.equal(dungeonAllowed(raw,forKind(0,3),now,true),true);
});

test('five independent rewards use their existing inventories without inflating other resources',()=>{
 const ids=[1,2,3,4,5];
 let growth=normalized({slotTickets:0,areaInventory:{expand:2,double:3,triple:4},areaSlots:['expand','double',null,null,null,null]});
 for(const id of ids){
  const r=rewardDungeon(growth,id,'run-'+id,now);
  assert.equal(r.awarded,true);
  assert.equal(r.points,0);
  growth=r.growth;
 }
 assert.deepEqual(growth.used,[1,1,1,1,1]);
 assert.deepEqual(growth.clears,[1,1,1,1,1]);
 assert.equal(growth.relicTickets,60);
 assert.equal(growth.ascensionStones,0);
 assert.equal(growth.coins,100);
 assert.equal(growth.dungeonResearchMs,20_000);
 assert.equal(growth.dungeonStartGold,150);
 assert.equal(growth.fusionCores,0);
 assert.equal(growth.xpTickets.xp1000,0);
 assert.equal(growth.slotTickets,1);
 assert.deepEqual(growth.areaInventory,{expand:2,double:3,triple:4});
 assert.deepEqual(growth.areaSlots,['expand','double',null,null,null,null]);
 for(const level of [1,4,5,8,10]){
  const workshop=dungeonInfo(forKind(4,level));
  assert.equal(workshop.reward,'다음 전투 시작 골드');
  assert.equal(workshop.amount,150*level);
 }
 assert.equal(dungeonInfo(forKind(2)).reward,'부하 슬롯 뽑기권');
 assert.equal(dungeonInfo(forKind(2,10)).amount,1);
});

test('daily limits and idempotency include the two newly active dungeons',()=>{
 let growth=normalized({clears:[0,0,1,0,1]});
 assert.equal(rewardDungeon(growth,3,'',now).awarded,false);
 growth=rewardDungeon(growth,3,'one',now,true).growth;
 assert.equal(rewardDungeon(growth,3,'one',now,true).awarded,false);
 growth=rewardDungeon(growth,3,'two',now,true).growth;
 assert.equal(rewardDungeon(growth,3,'three',now,true).awarded,false);
 assert.equal(rewardDungeon(growth,5,'four',now,true).awarded,true);
 assert.deepEqual(dungeonTierOptions(growth,3,now+86400000),{highest:2,cleared:1,prior:[1],remain:2});
 const trial={id:'done',trialId:5,stage:1,won:true};
 const lost=finishCampaign({growth}, {...trial,id:'loss',won:false},now);
 assert.equal(lost.growth.used[4],0);
 const won=finishCampaign({growth},trial,now);
 assert.equal(won.growth.dungeonStartGold,150);
 assert.deepEqual(won.growth.areaInventory,growth.areaInventory);
 assert.equal(won.growth.used[4],1);
 assert.equal(finishCampaign(won,trial,now).growth.dungeonStartGold,150);
});

test('old engine objectives remain intact and training/shield modes are reachable',()=>{
 globalThis.window??={addEventListener(){},removeEventListener(){}};
 const engine=(campaignTrial)=>new GameEngine({width:960,height:1200,getContext:()=>({})},{campaignTrial});
 const capture=engine(forKind(2));capture.running=true;capture.state.start();
 assert.equal(capture.startTrial(forKind(2)),true);
 assert.equal(capture.dungeon.time,60);
 assert.ok(capture.dungeon.goal>0);
 capture.state.kills=capture.dungeon.goal-1;
 capture.updateTrials();assert.equal(capture.campaignWon,false);
 capture.state.kills++;capture.updateTrials();assert.equal(capture.campaignWon,true);
 const shield=engine(forKind(4));shield.running=true;shield.state.start();
 assert.equal(shield.startTrial(forKind(4)),true);
 const boss=shield.enemies.find(e=>e.trialId===forKind(4));
 assert.ok(boss?.trialArmor>0);
 const old=engine(forKind(0));old.running=true;old.state.start();old.startTrial(forKind(0));
 assert.equal(old.enemies.find(e=>e.trialId===forKind(0)).trialArmor,0);
 assert.equal(shield.enemies.find(e=>e.trialId===forKind(4)).maxHp,old.enemies.find(e=>e.trialId===forKind(0)).maxHp);
});
