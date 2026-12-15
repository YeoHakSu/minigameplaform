import {GACHA_COST} from './games/star-breaker/core/slotLayouts.js';

import {TUTORIAL_PREVIEW_BUILD} from "./tutorialPreviewConfig.js";

export const STARTER_FIELD='starterProgressionV157';
export const RELEASE_FACILITY_MILESTONES=Object.freeze({arena:15,guild:20});
// Launch checklist: disable the tutorial-only early arena and fleet gates.
const EARLY_FACILITY_TUTORIAL_TEST=TUTORIAL_PREVIEW_BUILD;
const facilityMilestones=EARLY_FACILITY_TUTORIAL_TEST?{arena:6,guild:7}:RELEASE_FACILITY_MILESTONES;
export const STARTER_MILESTONES=Object.freeze({followers:1,research:2,trial:5,relics:7,...facilityMilestones,rank:facilityMilestones.arena});

export function researchLabLocked(clear=[]) {
 return !clear.includes(STARTER_MILESTONES.research);
}

const LOBBY_FACILITY_CHAIN=Object.freeze(['followers','research','trial','arena','guild']);
// Same lock rules and progression data govern both actual access and the hint.
export function lobbyFacilityLockStage(clear=[],id,beta=false){
 if(beta)return null;
 const target=id==='rank'?'arena':id;
 const index=LOBBY_FACILITY_CHAIN.indexOf(target);
 for(let i=index;i>=0;i--){
  const stage=STARTER_MILESTONES[LOBBY_FACILITY_CHAIN[i]];
  if(!clear?.includes(stage))return stage;
 }
 return null;
}
export function lobbyFacilityLocked(clear=[],id,beta=false){
 return lobbyFacilityLockStage(clear,id,beta)!==null;
}

export function facilityUnlockedByClear(before,after,run){
 if(run?.won!==true||run.trialId||before?.betaV76)return false;
 return ['arena','guild'].some(id=>run.stage===STARTER_MILESTONES[id]&&
  lobbyFacilityLocked(before?.clear,id)&&!lobbyFacilityLocked(after?.clear,id));
}

export function consecutiveClears(clear=[]){
 const completed=new Set(clear);
 let last=0;
 while(completed.has(last+1))last++;
 return last;
}
export function starterLocked(progress,clear,id){
 return Boolean(progress && (STARTER_MILESTONES[id]??0)>consecutiveClears(clear));
}
// New/reset saves use the research gate. Keep anything already unlocked or
// equipped under an earlier build, including the pre-research tutorial.
export function withStarterAreaResearch(profile){
 if(!profile?.[STARTER_FIELD]||profile.campaign?.growth?.outerResearchRequired)return profile;
 const growth=profile.campaign?.growth??{};
 return {...profile,campaign:{...profile.campaign,growth:{...growth,outerResearchRequired:true,
  slotOuterUnlocked:Boolean(growth.slotOuterUnlocked||growth.ringLayouts?.[1]),
 }}};
}

export function enrollStarter(profile,campaign){
 if(profile[STARTER_FIELD]||campaign.clear.some(stage=>stage>1))return profile;
 const growth=campaign.growth;
 return withStarterAreaResearch({...profile,[STARTER_FIELD]:'hangar',campaign:{...campaign,growth:{...growth,
  followerEggShards:Math.max(GACHA_COST,growth.followerEggShards),
  slotShards:Math.max(GACHA_COST,growth.slotShards),
 }}});
}

export const starterFollowerPlaced=growth=>Boolean(growth.starterFollowerV157&&growth.equipped.includes(growth.starterFollowerV157));
export const starterSlotPlaced=growth=>Boolean(growth.starterSlotDrawV157&&(!growth.starterSlotLayoutV159||growth.ringLayouts[0]===growth.starterSlotLayoutV159));
export const starterLobbyReady=campaign=>campaign?.starterLobbyVisitsV167?.achievements===true&&campaign?.starterLobbyVisitsV167?.mission===true;
export function starterAction({open,facility,section,growth,active,selected,lobbyVisits}){
 if(!active)return null;
 if(!facility){
  if(starterFollowerPlaced(growth) && starterSlotPlaced(growth)){
   if(lobbyVisits?.achievements!==true)return open?'achievements':'menu';
   if(lobbyVisits?.mission!==true)return open?'mission':'menu';
   return 'start';
  }
  return open?'hangar':'menu';
 }
 if(facility!=='followers')return null;
 if(section==='followers')return growth.starterFollowerV157?'slots':'followerDraw';
 if(section==='slots')return !growth.starterSlotDrawV157?'slotDraw':starterSlotPlaced(growth)?'slotBack':'slotEquip';
 if(!growth.starterFollowerV157)return 'followers';
 if(!starterSlotPlaced(growth))return 'slots';
 if(!starterFollowerPlaced(growth))return selected?'chooseFollower':'chooseSector';
 return 'lobbyBack';
}
