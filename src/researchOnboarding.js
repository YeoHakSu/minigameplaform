import {LAB_TECHS,labQuote,labTechLevel,readLabSchedule,scheduleLabResearch} from './games/star-breaker/core/labV50.js';
import {researchLabLocked} from './starterProgressionV157.js';

export const FIRST_LAB_TECH='boost:maxHp';
export function shouldGuideFirstResearch(campaign){
 if(campaign?.firstResearchGuideDone===true||researchLabLocked(campaign?.clear))return false;
 const {active,queued}=readLabSchedule(campaign);
 return !active&&!queued&&!LAB_TECHS.some(({id})=>labTechLevel(campaign,id)>0)&&Boolean(labQuote(campaign,FIRST_LAB_TECH));
}
export function startFirstGuidedResearch(campaign,now=Date.now()){
 if(!shouldGuideFirstResearch(campaign))return campaign;
 const next=scheduleLabResearch(campaign,FIRST_LAB_TECH,now);
 return readLabSchedule(next).active?.id===FIRST_LAB_TECH?{...next,firstResearchGuideDone:true}:campaign;
}

export const isFirstResearchStageClear=(campaign,stage,won,trial=false)=>
 !trial&&won===true&&stage===2&&researchLabLocked(campaign?.clear);
export function researchLobbyGuideStep(campaign,{open=false,closing=false,facility=false,blocked=false}={}){
 if(blocked||facility||closing||!shouldGuideFirstResearch(campaign))return null;
 return open?'researchOpen':'researchMenu';
}
