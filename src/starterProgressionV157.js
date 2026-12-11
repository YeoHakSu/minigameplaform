import {GACHA_COST} from './games/star-breaker/core/slotLayouts.js';

export const STARTER_FIELD='starterProgressionV157';
export const STARTER_MILESTONES=Object.freeze({research:3,trial:5,relics:7,shop:7,arena:15,rank:15,guild:20});

export function consecutiveClears(clear=[]){
 const completed=new Set(clear);
 let last=0;
 while(completed.has(last+1))last++;
 return last;
}
export function starterLocked(progress,clear,id){
 return Boolean(progress && (STARTER_MILESTONES[id]??0)>consecutiveClears(clear));
}
export function enrollStarter(profile,campaign){
 if(profile[STARTER_FIELD]||campaign.clear.some(stage=>stage>1))return profile;
 const growth=campaign.growth;
 return {...profile,[STARTER_FIELD]:'hangar',campaign:{...campaign,growth:{...growth,
  followerEggShards:Math.max(GACHA_COST,growth.followerEggShards),
  slotShards:Math.max(GACHA_COST,growth.slotShards),
 }}};
}

export const starterFollowerPlaced=growth=>Boolean(growth.starterFollowerV157&&growth.equipped.includes(growth.starterFollowerV157));
export function starterAction({open,facility,section,growth,active,selected}){
 if(!active)return null;
 if(!facility){
  if(starterFollowerPlaced(growth) && growth.starterSlotDrawV157)return 'start';
  return open?'hangar':'menu';
 }
 if(facility!=='followers')return null;
 if(section==='followers')return growth.starterFollowerV157?'followerBack':'followerDraw';
 if(section==='slots')return growth.starterSlotDrawV157?'slotBack':'slotDraw';
 if(!growth.starterFollowerV157)return 'followers';
 if(!growth.starterSlotDrawV157)return 'slots';
 if(!starterFollowerPlaced(growth))return selected?'chooseFollower':'chooseSector';
 return 'lobbyBack';
}
