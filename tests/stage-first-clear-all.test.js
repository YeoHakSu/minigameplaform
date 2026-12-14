import test from 'node:test';
import assert from 'node:assert/strict';
import {STAGE_COUNT, finishCampaignWithReceipt} from '../src/games/star-breaker/core/campaignV30.js';
import {campaignStageDifficulty} from '../src/games/star-breaker/core/balance.js';
test('all 500 stages award tickets only on the first successful clear, including save reload',()=>{
 const now=Date.UTC(2026,11,13);
 for(let stage=1;stage<=STAGE_COUNT;stage++){
   const slot=(campaignStageDifficulty(stage)==='normal'?0:50)+(stage===100?1000:0);
   const run={stage,seconds:60,kills:15,bosses:7};
   const prior=Array.from({length:stage-1},(_,i)=>i+1);
   const failure=finishCampaignWithReceipt({clear:prior,growth:{slotPoolV96:true,slotShards:0}}, {...run,id:'failed',won:false},now);
   const first=finishCampaignWithReceipt(failure.campaign,{...run,id:'first',won:true},now);
   assert.deepEqual(first.stageDrawRewards,{follower:50,slot},'first: '+stage);
   const repeat=finishCampaignWithReceipt(JSON.parse(JSON.stringify(first.campaign)),{...run,id:'replay',won:true},now);
   assert.equal(repeat.stageDrawRewards,null,'replay: '+stage);
   assert.equal(repeat.campaign.growth.followerEggShards,50);
   assert.equal(repeat.campaign.growth.slotShards,slot);
   const legacy=finishCampaignWithReceipt({clear:[...prior,stage],growth:{followerEggShards:17}}, {...run,id:'legacy',won:true},now);
   assert.equal(legacy.stageDrawRewards,null,'legacy: '+stage);
   assert.equal(legacy.campaign.growth.followerEggShards,17);
 }
});
