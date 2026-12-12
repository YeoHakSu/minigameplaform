import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign,finishCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {readLabSchedule,scheduleLabResearch,labTechLevel,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {enrollFirstSkillResearchGuide,isFirstSkillResearchStageClear,FIRST_SKILL_RESEARCH,researchLobbyGuideStep,startFirstGuidedSkill,nextBattleSkillGuide,finishBattleSkillGuide} from '../src/researchOnboarding.js';
const now=20_000;
const p=normalizeCampaign({clear:[1,2],labV50:{startGold:1},starCrystals:7});
const victory={id:'first-stage-three',stage:3,won:true};
const register=(old,run=victory)=>enrollFirstSkillResearchGuide(old,finishCampaign(old,run,now),run);

test('first ordinary 1-3 victory triggers a one-time Shockwave lesson and no automatic spending',()=>{
 assert.equal(isFirstSkillResearchStageClear(p,3,true),true);
 const pending=register(p);
 assert.equal(pending.firstSkillResearchGuide,'pending');
 assert.equal(readLabSchedule(pending).active,null);
 assert.equal(researchLobbyGuideStep(pending),'researchSkillMenu');
 assert.equal(researchLobbyGuideStep(pending,{open:true}),'researchSkillOpen');
 assert.equal(researchLobbyGuideStep(pending,{facility:'research'}),'researchSkillLab');
 const started=startFirstGuidedSkill(pending,now);
 assert.equal(started.firstSkillResearchGuide,'done');
 assert.equal(started.starCrystals,7);
 assert.equal(readLabSchedule(started).active,null);
 assert.equal(labTechLevel(started,FIRST_SKILL_RESEARCH),1);
 assert.deepEqual(started.battleSkillLoadout,['shockwave']);
 assert.equal(nextBattleSkillGuide(started,3),false);
 assert.equal(nextBattleSkillGuide(started,4,true),false);
 assert.equal(nextBattleSkillGuide(started,4),true);
 assert.equal(nextBattleSkillGuide(finishBattleSkillGuide(started),4),false);
 assert.equal(researchLobbyGuideStep(started),null);
 assert.equal(startFirstGuidedSkill(started,now),started);

});
test('losses, dungeons, repeats and previously unlocked Shockwave do not trigger the tutorial',()=>{
 for(const patch of [{won:false},{trialId:2},{stage:4}])assert.equal(register(p,{...victory,...patch}).firstSkillResearchGuide,undefined);
 assert.equal(register(normalizeCampaign({...p,clear:[1,2,3]})).firstSkillResearchGuide,undefined);
 const researched=settleLabResearch(scheduleLabResearch(p,FIRST_SKILL_RESEARCH,now),now+72e6);
 assert.equal(register(researched).firstSkillResearchGuide,undefined);
});
test('a full queue does not lock gameplay; training never changes the active job',()=>{
 const busy=scheduleLabResearch(p,'boost:maxHp',now);
 const full=scheduleLabResearch(busy,'boost:damage',now);
 const pending=register(full);
 assert.equal(pending.firstSkillResearchGuide,'pending');
 assert.equal(isFirstSkillResearchStageClear(full,3,true),false);
 assert.equal(researchLobbyGuideStep(pending),null);
 const available=settleLabResearch(pending,readLabSchedule(pending).active.endsAt);
 assert.equal(researchLobbyGuideStep(available),'researchSkillMenu');
 const started=startFirstGuidedSkill(available,readLabSchedule(pending).active.endsAt);
 assert.deepEqual(readLabSchedule(started).active,readLabSchedule(available).active);
 assert.equal(readLabSchedule(started).queued,null);
 assert.equal(labTechLevel(started,FIRST_SKILL_RESEARCH),1);
 assert.equal(started.firstSkillResearchGuide,'done');
});
