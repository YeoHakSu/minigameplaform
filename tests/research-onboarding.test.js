import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {labStartingGold,readLabSchedule,scheduleLabResearch,settleLabResearch,stopLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {FIRST_LAB_TECH,shouldGuideFirstResearch,startFirstGuidedResearch,finishFirstGuidedResearch,finishResearchWalkthrough,trainingResearchJob,hasCompletedResearchTraining,advanceResearchBattleGuide} from '../src/researchOnboarding.js';

test('first research requires an actual 1-2 clear and no previous research',()=>{
 const locked=normalizeCampaign({clear:[1,3]});
 assert.equal(shouldGuideFirstResearch(locked),false);
 assert.equal(startFirstGuidedResearch(locked),locked);
 const p=normalizeCampaign({clear:[1,2]});
 assert.equal(shouldGuideFirstResearch(p),true);
 const existing=scheduleLabResearch(p,'stat:maxHp',10000);
 assert.equal(shouldGuideFirstResearch(existing),false);
 assert.equal(shouldGuideFirstResearch(settleLabResearch(existing,1000000)),false);
});

test('guided research starts the exact ordinary job once and persists across stop or reload',()=>{
 const p=normalizeCampaign({clear:[1,2]});
 const next=startFirstGuidedResearch(p,10000);
 const run=readLabSchedule(next).active;
 assert.equal(next.firstResearchGuideDone,true);
 assert.equal(run.id,FIRST_LAB_TECH);
 assert.equal(run.level,1);
 assert.equal(run.paid,0);
 assert.equal(run.endsAt,70000);
 assert.equal(startFirstGuidedResearch(next,12000),next);
 const stopped=stopLabResearch(next,run,11000);
 assert.equal(readLabSchedule(stopped).active,null);
 assert.equal(shouldGuideFirstResearch(normalizeCampaign(JSON.parse(JSON.stringify(stopped)))),false);
});

test('the first 1-2 victory routes to the menu and announces the unlocked lab before visiting',async()=>{
 const {isFirstResearchStageClear,researchLobbyGuideStep}=await import('../src/researchOnboarding.js');
 const before=normalizeCampaign({clear:[1]});
 assert.equal(isFirstResearchStageClear(before,2,true),true);
 assert.equal(isFirstResearchStageClear(before,2,false),false);
 assert.equal(isFirstResearchStageClear(before,2,true,true),false);
 assert.equal(isFirstResearchStageClear(before,3,true),false);
 assert.equal(researchLobbyGuideStep(before),null);
 const after=normalizeCampaign({clear:[1,2]});
 assert.equal(isFirstResearchStageClear(after,2,true),false);
 assert.equal(researchLobbyGuideStep(after),'researchMenu');
 assert.equal(researchLobbyGuideStep(after,{open:true}),'researchOpen');
 assert.equal(researchLobbyGuideStep(after,{facility:'research'}),null);
 const running=startFirstGuidedResearch(after,10000);
 assert.equal(researchLobbyGuideStep(running),'researchMenu');
 assert.equal(researchLobbyGuideStep(running,{facility:'research'}),null);
 const finished=finishFirstGuidedResearch(running,10001);
 assert.equal(hasCompletedResearchTraining(finished),true);
 assert.equal(researchLobbyGuideStep(finished,{facility:'research'}),'researchBack');
 assert.equal(researchLobbyGuideStep(finished),'researchControlsMenu');
 const open={open:true,drawer:true};
 assert.equal(researchLobbyGuideStep(finished,{open:true}),'researchDrawer');
 assert.equal(researchLobbyGuideStep(finished,open),'researchBossPriority');
 assert.equal(advanceResearchBattleGuide(finished,'researchBossAuto'),finished);
 const afterPriority=advanceResearchBattleGuide(finished,'researchBossPriority');
 assert.equal(researchLobbyGuideStep(afterPriority,open),'researchBossAuto');
 const afterAuto=advanceResearchBattleGuide(afterPriority,'researchBossAuto');
 assert.equal(researchLobbyGuideStep(afterAuto,open),'researchUpgradeOpen');
 assert.equal(researchLobbyGuideStep(afterAuto,{...open,upgradeDialog:true}),'researchUpgradeInspect');
 const afterSettings=advanceResearchBattleGuide(afterAuto,'researchUpgradeInspect');
 assert.equal(researchLobbyGuideStep(afterSettings,open),'researchSpeed');
 assert.equal(finishResearchWalkthrough(afterSettings),afterSettings);
 const afterSpeed=advanceResearchBattleGuide(afterSettings,'researchSpeed');
 assert.equal(researchLobbyGuideStep(afterSpeed,open),'researchBattle');
 assert.equal(researchLobbyGuideStep(finishResearchWalkthrough(afterSpeed)),null);
});

test('first guided Starting Gold finishes once for free without spending saved time credit',()=>{
 const p=normalizeCampaign({clear:[1,2],growth:{dungeonResearchMs:90000}});
 const active=startFirstGuidedResearch(p,10000);
 assert.equal(trainingResearchJob(active).id,'startGold');
 assert.equal(active.growth.dungeonResearchMs,90000);
 const finished=finishFirstGuidedResearch(active,10001);
 assert.equal(readLabSchedule(finished).active,null);
 assert.equal(labStartingGold(finished),25);
 assert.equal(finished.growth.dungeonResearchMs,90000);
 assert.equal(finishFirstGuidedResearch(finished,10002),finished);
 assert.equal(trainingResearchJob(scheduleLabResearch(finished,'startGold',10002)),null);
 const normal=scheduleLabResearch(normalizeCampaign({clear:[1,2]}),'startGold',10000);
 assert.equal(finishFirstGuidedResearch(normal,10001),normal);
});
