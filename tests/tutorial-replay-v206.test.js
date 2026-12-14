import test from 'node:test';
import assert from 'node:assert/strict';
import {tutorialReplayStage,createReplayProfile} from '../src/tutorialReplayV206.js';
import {shouldGuideFirstResearch,shouldGuideFirstSkill,researchLobbyGuideStep} from '../src/researchOnboarding.js';
import {arenaLobbyStep,PRESET_FIELD} from '../src/arenaPresetsV203.js';
import {dailyDungeonGuideStep} from '../src/dailyDungeonOnboarding.js';
import {starterAction,STARTER_FIELD,RELEASE_FACILITY_MILESTONES} from '../src/starterProgressionV157.js';
import {finishCampaignWithReceipt} from '../src/games/star-breaker/core/campaignV30.js';
const profile={campaign:{clear:[1,2,3,4,5,6,7],labV50:{startGold:30,'skill:orbital':20},dailyDungeonGuide:'done',
 [PRESET_FIELD]:{tutorial:6,rows:[{id:0,name:'A'},{id:1,name:'PvP'},{id:2,name:'PvE'}]}}};
test('production does not replay tutorials; repeated receipts do not give rewards',()=>{
 for(const n of [1,2,3,5,6,7]){
  const run={id:'new-run-'+n,stage:n,won:true};
  const result=finishCampaignWithReceipt(profile.campaign,run);
  const after={campaign:result.campaign};
  assert.equal(tutorialReplayStage(profile,after,run),0);
  assert.equal(tutorialReplayStage(profile,after,run,true),n);
  assert.equal(tutorialReplayStage(after,after,run,true),0);
  assert.equal(tutorialReplayStage(profile,after,{...run,won:false}),0);
  assert.equal(tutorialReplayStage(profile,after,{...run,trialId:1}),0);
  assert.equal(tutorialReplayStage(profile,after,run,false),0);
  assert.ok(!result.stageDrawRewards||Object.values(result.stageDrawRewards).every(x=>x===0));
 }
 for(const n of [4,8,9,10,15])assert.equal(tutorialReplayStage(profile,profile,{id:'x',stage:n,won:true}),0);
 assert.equal(tutorialReplayStage(profile,{campaign:{clear:[20]}},{id:'fleet-first',stage:20,won:true},false),7);
 assert.deepEqual(RELEASE_FACILITY_MILESTONES,{arena:15,guild:20});
});
test('replay opens each original coach in a disposable clone without changing saved data',()=>{
 const saved=JSON.stringify(profile);
 const hangar=createReplayProfile(profile,1);
 assert.equal(hangar[STARTER_FIELD],'hangar');
 assert.equal(starterAction({active:true,growth:hangar.campaign.growth}),'menu');
 assert.equal(shouldGuideFirstResearch(createReplayProfile(profile,2).campaign),true);
 assert.equal(shouldGuideFirstSkill(createReplayProfile(profile,3).campaign),true);
 const dungeon=createReplayProfile(profile,5).campaign;
 assert.equal(researchLobbyGuideStep(dungeon),null);
 assert.equal(dailyDungeonGuideStep(dungeon),'dailyDungeonMenu');
 const arena=createReplayProfile(profile,6).campaign;
 assert.equal(arenaLobbyStep(arena),'unlock');
 assert.equal(researchLobbyGuideStep(arena),null);
 assert.equal(arena[PRESET_FIELD].rows[1].name,'PvP');
 arena[PRESET_FIELD].rows[1].name='sandbox only';
 assert.equal(JSON.stringify(profile),saved);
});
