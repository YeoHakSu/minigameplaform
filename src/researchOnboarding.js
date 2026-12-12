import {LAB_TECHS,labQuote,labTechLevel,readLabSchedule,settleLabResearch} from './games/star-breaker/core/labV50.js';
import {normalizeCampaign} from './games/star-breaker/core/campaignV30.js';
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
const CONTROL_STEPS=['researchBossPriority','researchBossAuto','researchUpgradeInspect','researchSpeed'];
const controlProgress=campaign=>Math.max(0,Math.min(CONTROL_STEPS.length,Math.floor(Number(campaign?.researchBattleGuideStep)||0)));
export function advanceResearchBattleGuide(campaign,step){
 if(!hasCompletedResearchTraining(campaign)||CONTROL_STEPS[controlProgress(campaign)]!==step||!step)return campaign;
 return {...campaign,researchBattleGuideStep:controlProgress(campaign)+1};
}
export const finishResearchWalkthrough=campaign=>hasCompletedResearchTraining(campaign)&&controlProgress(campaign)===CONTROL_STEPS.length?
 {...campaign,firstResearchGuideBattleDone:true}:campaign;

export const isFirstResearchStageClear=(campaign,stage,won,trial=false)=>
 !trial&&won===true&&stage===2&&researchLabLocked(campaign?.clear);
export function researchLobbyGuideStep(campaign,{open=false,closing=false,facility=false,blocked=false,drawer=false,upgradeDialog=false}={}){
 if(blocked)return null;
 if(hasCompletedResearchTraining(campaign)){
  if(facility)return facility==='research'?'researchBack':null;
  const index=controlProgress(campaign);
  if(index===CONTROL_STEPS.length)return 'researchBattle';
  if(closing)return null;
  if(!open)return 'researchControlsMenu';
  if(!drawer)return 'researchDrawer';
  if(index===2&&!upgradeDialog)return 'researchUpgradeOpen';
  return CONTROL_STEPS[index];
 }
 if(facility||closing||!shouldGuideFirstResearch(campaign)&&!trainingResearchJob(campaign))return null;
 return open?'researchOpen':'researchMenu';
}
