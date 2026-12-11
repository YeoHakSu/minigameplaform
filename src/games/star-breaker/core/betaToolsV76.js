import {normalizeBetaStartingGold} from './betaConfig.js';
import {sameSlotLayoutType,slotDrawStatus,SLOT_DRAW_MAX_TIER} from './slotLayouts.js';
// The public build is currently a beta. Set VITE_BETA_TOOLS=0 in a release build.
export const BETA_TOOLS_ENABLED = import.meta.env?.VITE_BETA_TOOLS !== '0';
export const BETA_PROFILE_KEY='super-rush-v76-beta-profile';
export const BETA_WALLET_LIMIT=1000000000;
export const BETA_GROWTH_FIELDS=['coins','relicTickets','followerEggShards','slotShards'];
const amount=(value,max)=>Math.min(max,Math.max(0,Number.isFinite(Number(value))?Math.floor(Number(value)):0));
export function betaWallet(campaign) {
 const fields=Object.fromEntries(BETA_GROWTH_FIELDS.map(id=>[id,amount(id==='slotShards'?(campaign?.growth?.slotShards??(Number(campaign?.growth?.slot1Shards||0)+Number(campaign?.growth?.slot2Shards||0))):campaign?.growth?.[id],BETA_WALLET_LIMIT)]));
 return {...fields,partDrawPromotion:amount(campaign?.growth?.partDrawPromotion,3),
  crystals:amount(campaign?.betaV76?.crystals,BETA_WALLET_LIMIT),startingGold:normalizeBetaStartingGold(campaign?.betaV76?.startingGold)};
}
export function patchBetaWallet(campaign,input) {
 if(!BETA_TOOLS_ENABLED||!campaign?.betaV76)return campaign;
 const merged={...betaWallet(campaign),...input},growth={...campaign.growth};
 for(const id of BETA_GROWTH_FIELDS)growth[id]=amount(merged[id],BETA_WALLET_LIMIT);
 growth.partDrawPromotion=amount(merged.partDrawPromotion,3);
 const betaV76={...campaign.betaV76,crystals:amount(merged.crystals,BETA_WALLET_LIMIT),startingGold:normalizeBetaStartingGold(merged.startingGold)};
 delete betaV76.researchPoints; // Ignore the retired beta-only test balance without touching legacy paid lab jobs.
 return {...campaign,growth,betaV76};
}
export function resetBetaDungeonAttempts(campaign) {
 if(!BETA_TOOLS_ENABLED||!campaign?.betaV76)return campaign;
 return {...campaign,growth:{...campaign.growth,used:[0,0,0,0,0]}};
}

export const BETA_START_DRAW_SHARDS=1_000_000;
// Called only when the current, in-memory test session first forks a regular save.
export function createBetaCampaign(campaign) {
 if(!BETA_TOOLS_ENABLED||campaign?.betaV76)return campaign;
 return {...campaign,growth:{...campaign?.growth,relicTickets:BETA_START_DRAW_SHARDS,followerEggShards:BETA_START_DRAW_SHARDS,slotShards:BETA_START_DRAW_SHARDS},betaV76:{crystals:0,startingGold:0}};
}


// All changes are isolated to the in-memory test campaign.
export function maxBetaWallet(campaign){
 return patchBetaWallet(campaign,Object.fromEntries([
  ...BETA_GROWTH_FIELDS.map(key=>[key,BETA_WALLET_LIMIT]),
  ['crystals',BETA_WALLET_LIMIT],['startingGold',Number.MAX_SAFE_INTEGER],
 ]));
}
export function betaSlotArea2(campaign){
 return Boolean(campaign?.growth?.slotOuterUnlocked||campaign?.growth?.ringLayouts?.[1]);
}
export function setBetaSlotArea2(campaign,enabled){
 if(!BETA_TOOLS_ENABLED||!campaign?.betaV76||typeof enabled!=='boolean')return campaign;
 const growth={...campaign.growth,outerResearchRequired:true,slotOuterUnlocked:enabled};
 const betaV76={...campaign.betaV76};
 if(enabled===betaSlotArea2(campaign)&&!betaV76.area2Hold)return {...campaign,growth,betaV76};
 const ringLayouts=[...(growth.ringLayouts??['starter',null])];
 const ringCopies=[...(growth.ringCopies??[0,0])];
 const formation=[...(growth.formation??Array(6).fill(null))];
 let equipped=[...(growth.equipped??[])];
 if(!enabled){
  if(ringLayouts[1]){
   betaV76.area2Hold={layout:ringLayouts[1],copy:ringCopies[1],followers:formation.slice(3,6)};
   const removed=new Set(betaV76.area2Hold.followers.filter(Boolean));
   equipped=equipped.filter(id=>!removed.has(id));
  }
  ringLayouts[1]=null;ringCopies[1]=0;formation.fill(null,3,6);
 }else if(betaV76.area2Hold){
  const {layout,copy,followers}=betaV76.area2Hold;
  if(growth.slotInventory?.[layout]>copy&&!sameSlotLayoutType(layout,ringLayouts[0])){
   ringLayouts[1]=layout;ringCopies[1]=copy;
   const stillOwned=new Set((growth.followers??[]).map(unit=>unit.id));
   const restore=followers.map(id=>id&&(stillOwned.has(id)||id.startsWith('base:1:'))&&!equipped.includes(id)?id:null);
   formation.splice(3,3,...restore);equipped.push(...restore.filter(Boolean));
  }
  delete betaV76.area2Hold;
 }
 return {...campaign,betaV76,growth:{...growth,ringLayouts,ringCopies,formation,equipped}};
}
export const betaDrawPromotions=campaign=>({
 equipment:betaWallet(campaign).partDrawPromotion,
 slots:slotDrawStatus(campaign?.growth).drawTier,
});
export function setBetaDrawPromotions(campaign,values){
 if(!BETA_TOOLS_ENABLED||!campaign?.betaV76)return campaign;
 const previous=betaDrawPromotions(campaign),next=patchBetaWallet(campaign,{partDrawPromotion:values.equipment??previous.equipment});
 return {...next,growth:{...next.growth,slotDrawV96:{...next.growth.slotDrawV96,schema:101,tier:amount(values.slots??previous.slots,SLOT_DRAW_MAX_TIER)}}};
}
