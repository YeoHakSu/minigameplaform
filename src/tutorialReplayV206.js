import {TUTORIAL_PREVIEW_BUILD} from './tutorialPreviewConfig.js';
import {STARTER_FIELD,enrollStarter} from './starterProgressionV157.js';
import {initArenaPresets,PRESET_FIELD} from './arenaPresetsV203.js';
import {shouldGuideFirstSkill,shouldGuideFirstResearch} from './researchOnboarding.js';
import {normalizeCampaign} from './games/star-breaker/core/campaignV30.js';

export function tutorialReplayStage(before,after,run,enabled=TUTORIAL_PREVIEW_BUILD){
 if(!run?.id||run.won!==true||run.trialId||before.campaign?.betaV76||!after.campaign?.clear?.includes(run.stage))return 0;
 if(before.campaign?.rewarded?.includes(run.id))return 0;
 const n=run.stage,already=before.campaign?.clear?.includes(n);
 if(!enabled)return n===20&&!already?7:0;
 if(n===1)return !already&&after[STARTER_FIELD]==='hangar'?0:1;
 if(n===2)return !already&&shouldGuideFirstResearch(after.campaign)?0:2;
 if(n===3)return !already&&shouldGuideFirstSkill(after.campaign)?0:3;
 if(n===5)return !already&&after.campaign.dailyDungeonGuide==='pending'?0:5;
 if(n===6)return !already&&!before.campaign?.[PRESET_FIELD]?0:6;
 return n===7?7:0;
}

export function createReplayProfile(profile,stage){
 const next=structuredClone(profile);
 let campaign=next.campaign=normalizeCampaign(next.campaign);
 next[STARTER_FIELD]='complete';
 // The lesson data and any sample rewards exist only in this disposable profile.
 campaign.firstResearchGuideDone=true;
 campaign.firstResearchTrainingEndsAt=null;
 campaign.firstResearchGuideBattleDone=true;
 campaign.firstSkillResearchExitGuide=false;
 campaign.firstSkillBattleGuide=null;
 campaign.firstSkillResearchGuide=null;
 campaign.dailyDungeonGuide='done';
 if(stage===1){
  next[STARTER_FIELD]=undefined;
  campaign.clear=[1];
  campaign.selectedStage=2;
  campaign.growth=normalizeCampaign().growth;
  campaign.starterLobbyVisitsV167={};
  delete campaign[PRESET_FIELD];
  return enrollStarter(next,campaign);
 }
 if(stage===2||stage===3){
  campaign.labV50=stage===3?{startGold:1}:{};
  campaign.labEffectsV77={};
  campaign.firstResearchGuideDone=stage!==2;
  campaign.firstResearchTrainingEndsAt=null;
  campaign.researchBattleGuideStep=0;
  campaign.firstResearchGuideBattleDone=stage!==2;
  campaign.firstSkillTrainingEndsAt=null;
  campaign.battleSkillLoadout=[];
  if(stage===3){campaign.firstSkillResearchGuide='pending';next.autoSkillsEnabled=false;}
 }
 if(stage===5)campaign.dailyDungeonGuide='pending';
 if(stage===6){
  campaign=initArenaPresets(campaign);
  campaign[PRESET_FIELD]={...campaign[PRESET_FIELD],tutorial:0,lobbyStep:'unlock',introSeen:false,arenaExplained:false,pveExplained:false,pvp:0,pve:0};
 }
 if(stage!==6&&campaign[PRESET_FIELD])campaign[PRESET_FIELD]={...campaign[PRESET_FIELD],tutorial:6};
 return {...next,campaign};
}
