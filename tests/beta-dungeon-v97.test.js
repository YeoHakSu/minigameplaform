import assert from 'node:assert/strict';
import test from 'node:test';
import {createBetaCampaign,patchBetaWallet} from '../src/games/star-breaker/core/betaToolsV76.js';
import {canChallengeDungeon,dungeonClearRecorded,dungeonPickerV97,rewardCampaignDungeon,stepDungeonTier} from '../src/games/star-breaker/core/betaDungeonV97.js';
import {dungeonId,dungeonInfo} from '../src/games/star-breaker/core/growthV31.js';
import {finishCampaign,normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {takeBattleSupplies} from '../src/games/star-breaker/core/economyV36.js';
const now=Date.UTC(2026,11,8);
test('test seed is exactly 1,000,000 for three draw resources once per session and independent from the original regular save',()=>{
 const clean=normalizeCampaign({growth:{slotShards:7,followerEggShards:12,relicTickets:41,equipmentGachaV65:true}});
 const testState=createBetaCampaign(clean);
 assert.equal(testState.growth.slotShards,1_000_000);
 assert.equal(testState.growth.followerEggShards,1_000_000);
 assert.equal(testState.growth.relicTickets,1_000_000);
 assert.equal(clean.growth.relicTickets,41);
 assert.notEqual(clean.growth.slotShards,testState.growth.slotShards);
 assert.equal(clean.growth.followerEggShards,12);
 const changed=patchBetaWallet(testState,{slotShards:75,followerEggShards:0,relicTickets:50});
 assert.equal(createBetaCampaign(changed),changed);
 assert.equal(changed.growth.slotShards,75);
 assert.equal(changed.growth.followerEggShards,0);
 assert.equal(changed.growth.relicTickets,50);
});
test('beta can challenge all 100 tiers at every active dungeon, but cannot sweep one it has not cleared',()=>{
 const clean=normalizeCampaign({}), practice=createBetaCampaign(clean);
 for(let index=0;index<4;index++){
  const id=dungeonId(100,index);
  assert.equal(dungeonPickerV97(clean,index,now).max,100);
  assert.equal(dungeonPickerV97(clean,index,now).highest,1);
  assert.equal(dungeonPickerV97(practice,index,now).max,100);
  assert.equal(canChallengeDungeon(clean,id,now),false);
  assert.equal(canChallengeDungeon(practice,id,now),true);
  assert.equal(canChallengeDungeon(practice,id,now,true),false);
 }
});
test('sandbox real clear records only exact tier; one clear plus one sweep exhausts that dungeon',()=>{
 const initial=createBetaCampaign(normalizeCampaign({})), id=dungeonId(100,1);
 const next=finishCampaign(initial,{id:'trial100',stage:1,trialId:id,won:true},now);
 const kind=dungeonInfo(id).kind;
 assert.equal(dungeonClearRecorded(next,id,now),true);
 assert.equal(dungeonClearRecorded(next,dungeonId(99,1),now),false);
 assert.equal(next.growth.clears[kind],0);
 assert.equal(next.growth.used[kind],1);
 assert.equal(next.lastDungeonReward.amount,2000);
 assert.equal(canChallengeDungeon(next,id,now,true),true);
 assert.equal(rewardCampaignDungeon(next,id,'trial100',now,true).awarded,false);
 const result=rewardCampaignDungeon(next,id,'sweep100',now,true);
 assert.equal(result.awarded,true);
 const after={...next,growth:result.growth,betaV76:result.betaV76};
 assert.equal(after.growth.used[kind],2);
 assert.equal(canChallengeDungeon(after,id,now),false);
 assert.equal(canChallengeDungeon(after,dungeonId(100,0),now),true);
 const first=takeBattleSupplies(after,now), second=takeBattleSupplies(first.campaign,now), third=takeBattleSupplies(second.campaign,now);
 assert.equal(first.boost.gold,0);
 assert.equal(second.boost.gold,0);
 assert.equal(third.boost.gold,0);
 assert.equal(canChallengeDungeon(after,dungeonId(100,4),now),false);
});

test('daily dungeon arrows wrap at both ends without changing cleared status',()=>{
 assert.equal(stepDungeonTier(1,-1),100);
 assert.equal(stepDungeonTier(100,1),1);
 assert.equal(stepDungeonTier(2,-1),1);
 assert.equal(stepDungeonTier(99,1),100);
});
