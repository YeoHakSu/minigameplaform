import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign,finishCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {readLabSchedule,scheduleLabResearch,labTechLevel,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {enrollFirstSkillResearchGuide,isFirstSkillResearchStageClear,FIRST_SKILL_RESEARCH,researchLobbyGuideStep,startFirstGuidedSkill,firstSkillResearchJob,finishFirstGuidedSkill,finishSkillResearchExitGuide,battleSkillPracticeId,finishBattleSkillGuide} from '../src/researchOnboarding.js';
const now=20_000;
const p=normalizeCampaign({clear:[1,2],labV50:{startGold:1},starCrystals:7});
const victory={id:'first-stage-three',stage:3,won:true};
const register=(old,run=victory)=>enrollFirstSkillResearchGuide(old,finishCampaign(old,run,now),run);

test('first ordinary 1-3 victory triggers a one-time Orbital Support lesson and no automatic spending',()=>{
 assert.equal(isFirstSkillResearchStageClear(p,3,true),true);
 const pending=register(p);
 assert.equal(pending.firstSkillResearchGuide,'pending');
 assert.equal(readLabSchedule(pending).active,null);
 assert.equal(researchLobbyGuideStep(pending),'researchSkillMenu');
 assert.equal(researchLobbyGuideStep(pending,{open:true}),'researchSkillOpen');
 assert.equal(researchLobbyGuideStep(pending,{facility:'research'}),'researchSkillLab');
 const running=startFirstGuidedSkill(pending,now);
 assert.equal(running.firstSkillResearchGuide,'running');
 assert.equal(labTechLevel(running,FIRST_SKILL_RESEARCH),0);
 assert.ok(firstSkillResearchJob(running)?.endsAt>now);
 assert.deepEqual(running.battleSkillLoadout,[]);
 assert.equal(researchLobbyGuideStep(running,{facility:'research'}),'researchSkillLab');
 const started=finishFirstGuidedSkill(running,now+1);
 assert.equal(started.firstSkillResearchGuide,'done');
 assert.equal(started.starCrystals,7);
 assert.equal(readLabSchedule(started).active,null);
 assert.equal(labTechLevel(started,FIRST_SKILL_RESEARCH),1);
 assert.deepEqual(started.battleSkillLoadout,['orbital']);
 assert.equal(battleSkillPracticeId(started,3),null);
 assert.equal(battleSkillPracticeId(started,4,true),null);
 assert.equal(battleSkillPracticeId(started,4),'orbital');
 assert.equal(battleSkillPracticeId(finishBattleSkillGuide(started),4),null);
 assert.equal(researchLobbyGuideStep(started,{facility:'research'}),'researchSkillBack');
 assert.equal(researchLobbyGuideStep(started),'researchSkillBattle');
 assert.equal(researchLobbyGuideStep(finishSkillResearchExitGuide(started,4)),null);
 assert.equal(finishFirstGuidedSkill(started,now+2),started);
 const natural=settleLabResearch(running,firstSkillResearchJob(running).endsAt);
 assert.deepEqual(natural.battleSkillLoadout,['orbital']);
 assert.equal(startFirstGuidedSkill(started,now),started);

});
test('losses, dungeons, repeats and previously unlocked Orbital Support do not trigger the tutorial',()=>{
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
 const stillBusy=settleLabResearch(pending,readLabSchedule(pending).active.endsAt);
 assert.equal(researchLobbyGuideStep(stillBusy),null);
 assert.equal(startFirstGuidedSkill(stillBusy,now),stillBusy);
 const freeAt=readLabSchedule(stillBusy).active.endsAt;
 const available=settleLabResearch(stillBusy,freeAt);
 assert.equal(researchLobbyGuideStep(available),'researchSkillMenu');
 const started=startFirstGuidedSkill(available,freeAt);
 assert.equal(readLabSchedule(started).active.id,FIRST_SKILL_RESEARCH);
 assert.equal(started.firstSkillResearchGuide,'running');
});

test('existing Shockwave practice and in-progress research from V185 are kept',()=>{
 const legacy=normalizeCampaign({clear:[1,2,3],firstSkillResearchGuide:'done',firstSkillBattleGuide:'pending',labV50:{'skill:shockwave':1},battleSkillLoadout:['shockwave']});
 assert.equal(battleSkillPracticeId(legacy,4),'shockwave');
 assert.deepEqual(legacy.battleSkillLoadout,['shockwave']);
 assert.equal(researchLobbyGuideStep(legacy),null);
 const oldJob={id:'skill:shockwave',level:1,paid:0,durationMs:60000,endsAt:now};
 const researching=normalizeCampaign({labV50:{active:oldJob}});
 assert.equal(labTechLevel(settleLabResearch(researching,now),'skill:shockwave'),1);
});
