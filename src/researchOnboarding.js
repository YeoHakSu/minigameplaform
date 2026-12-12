import {LAB_TECHS,labQuote,labTechLevel,readLabSchedule,settleLabResearch,FIRST_SKILL_RESEARCH} from './games/star-breaker/core/labV50.js';
import {normalizeCampaign} from './games/star-breaker/core/campaignV30.js';
import {getBattleSkillLoadout} from './games/star-breaker/core/skillLoadoutV109.js';
import {researchLabLocked} from './starterProgressionV157.js';

export const FIRST_LAB_TECH='startGold';
export function shouldGuideFirstResearch(campaign){
 if(campaign?.firstResearchGuideDone===true||researchLabLocked(campaign?.clear))return false;
 const {active,queued}=readLabSchedule(campaign);
 return !active&&!queued&&!LAB_TECHS.some(({id})=>labTechLevel(campaign,id)>0)&&Boolean(labQuote(campaign,FIRST_LAB_TECH));
}
export function startFirstGuidedResearch(campaign,now=Date.now()){
 if(!shouldGuideFirstResearch(campaign))return campaign;
 const next=normalizeCampaign(campaign);
 const quote=labQuote(next,FIRST_LAB_TECH);
 if(!quote||quote.level!==1||quote.paid!==0)return campaign;
 const endsAt=now+quote.durationMs;
 // This one job has a separate free finish; keep saved dungeon time credits.
 next.labV50={...readLabSchedule(next),active:{...quote,endsAt}};
 return {...next,firstResearchGuideDone:true,firstResearchTrainingEndsAt:endsAt};
}
export function trainingResearchJob(campaign){
 const active=readLabSchedule(campaign).active;
 return active?.id===FIRST_LAB_TECH&&active.level===1&&active.endsAt===campaign?.firstResearchTrainingEndsAt?active:null;
}
export function finishFirstGuidedResearch(campaign,now=Date.now()){
 const active=trainingResearchJob(campaign);
 if(!active)return campaign;
 if(active.endsAt<=now)return settleLabResearch(campaign,now);
 const next=normalizeCampaign(campaign);
 next.labV50={...readLabSchedule(next),active:{...active,endsAt:now}};
 return settleLabResearch(next,now);
}
export const hasCompletedResearchTraining=campaign=>Number.isSafeInteger(campaign?.firstResearchTrainingEndsAt)&&
 campaign.firstResearchGuideBattleDone!==true&&labTechLevel(campaign,FIRST_LAB_TECH)>=1;
// Positions 0–2 are the former three reminders; fold them into one without
// replaying it for saves already at starting speed (3) or battle start (4).
const GUIDE_SPEED=3, GUIDE_BATTLE=4;
const controlProgress=campaign=>Math.max(0,Math.min(GUIDE_BATTLE,Math.floor(Number(campaign?.researchBattleGuideStep)||0)));
const nextControl=campaign=>controlProgress(campaign)<GUIDE_SPEED?'researchControlsInfo':controlProgress(campaign)===GUIDE_SPEED?'researchSpeed':null;
export function advanceResearchBattleGuide(campaign,step){
 if(!hasCompletedResearchTraining(campaign)||!step||nextControl(campaign)!==step)return campaign;
 return {...campaign,researchBattleGuideStep:step==='researchControlsInfo'?GUIDE_SPEED:GUIDE_BATTLE};
}
export const finishResearchWalkthrough=campaign=>hasCompletedResearchTraining(campaign)&&controlProgress(campaign)===GUIDE_BATTLE?
 {...campaign,firstResearchGuideBattleDone:true}:campaign;

export const isFirstResearchStageClear=(campaign,stage,won,trial=false)=>
 !trial&&won===true&&stage===2&&researchLabLocked(campaign?.clear);
export {FIRST_SKILL_RESEARCH};
const alreadyStartedSkill=campaign=>{
 const {active,queued}=readLabSchedule(campaign);
 return labTechLevel(campaign,FIRST_SKILL_RESEARCH)>0||active?.id===FIRST_SKILL_RESEARCH||queued?.id===FIRST_SKILL_RESEARCH;
};
const firstSkillMilestone=(campaign,stage,won,trial)=>
 !trial&&won===true&&stage===3&&!researchLabLocked(campaign?.clear)&&!campaign.clear.includes(3)&&
 !campaign.firstSkillResearchGuide&&!alreadyStartedSkill(campaign);
export const isFirstSkillResearchStageClear=(campaign,stage,won,trial=false)=>
 firstSkillMilestone(campaign,stage,won,trial)&&!readLabSchedule(campaign).active&&Boolean(labQuote(campaign,FIRST_SKILL_RESEARCH));
export function enrollFirstSkillResearchGuide(before,after,run){
 return firstSkillMilestone(before,run?.stage,run?.won,run?.trialId)&&after.clear.includes(3)?
  {...after,firstSkillResearchGuide:'pending'}:after;
}
export function shouldGuideFirstSkill(campaign){
 return campaign?.firstSkillResearchGuide==='pending'&&campaign.clear?.includes(3)&&
 !readLabSchedule(campaign).active&&!alreadyStartedSkill(campaign)&&labQuote(campaign,FIRST_SKILL_RESEARCH)?.level===1;
}
export function startFirstGuidedSkill(campaign,now=Date.now()){
 if(!shouldGuideFirstSkill(campaign))return campaign;
 const next=normalizeCampaign(campaign),quote=labQuote(next,FIRST_SKILL_RESEARCH);
 if(!quote||quote.level!==1||quote.paid!==0)return campaign;
 const endsAt=now+quote.durationMs;
 next.labV50={...readLabSchedule(next),active:{...quote,endsAt}};
 return {...next,firstSkillResearchGuide:'running',firstSkillTrainingEndsAt:endsAt};
}
export function firstSkillResearchJob(campaign){
 const {active}=readLabSchedule(campaign);
 return campaign?.firstSkillResearchGuide==='running'&&active?.id===FIRST_SKILL_RESEARCH&&active.level===1&&active.endsAt===campaign.firstSkillTrainingEndsAt?active:null;
}
export function finishFirstGuidedSkill(campaign,now=Date.now()){
 const job=firstSkillResearchJob(campaign);
 if(!job)return campaign;
 if(job.endsAt<=now)return settleLabResearch(campaign,now);
 const next=normalizeCampaign(campaign);
 next.labV50={...readLabSchedule(next),active:{...job,endsAt:now}};
 return settleLabResearch({...next,firstSkillTrainingEndsAt:now},now);
}
export function finishSkillResearchExitGuide(campaign,stage){
 return stage>=4&&campaign?.firstSkillResearchExitGuide?{...campaign,firstSkillResearchExitGuide:false}:campaign;
}
export function battleSkillPracticeId(campaign,stage,trial=false){
 if(trial||stage<4||campaign?.firstSkillBattleGuide!=='pending')return null;
 // Earlier releases may already have granted Shockwave. Finish that practice
 // with the originally equipped skill rather than rewriting saved loadouts.
 const skill=campaign.firstSkillBattlePracticeId??'shockwave';
 return getBattleSkillLoadout(campaign).includes(skill)?skill:null;
}
export function finishBattleSkillGuide(campaign){
 return campaign?.firstSkillBattleGuide==='pending'?{...campaign,firstSkillBattleGuide:'done'}:campaign;
}
export function researchLobbyGuideStep(campaign,{open=false,closing=false,facility=false,blocked=false,drawer=false}={}){
 if(blocked)return null;
 if(hasCompletedResearchTraining(campaign)){
  if(facility)return facility==='research'?'researchBack':null;
  const index=controlProgress(campaign);
  if(index===GUIDE_BATTLE)return 'researchBattle';
  if(closing)return null;
  if(!open)return 'researchControlsMenu';
  if(!drawer)return 'researchDrawer';
  return nextControl(campaign);
 }
 if(campaign?.firstSkillResearchExitGuide&&battleSkillPracticeId(campaign,4))return facility==='research'?'researchSkillBack':facility||closing?null:'researchSkillBattle';
 if((shouldGuideFirstSkill(campaign)||firstSkillResearchJob(campaign))&&!closing){
  if(facility)return facility==='research'?'researchSkillLab':null;
  return open?'researchSkillOpen':'researchSkillMenu';
 }
 if(facility||closing||!shouldGuideFirstResearch(campaign)&&!trainingResearchJob(campaign))return null;
 return open?'researchOpen':'researchMenu';
}
