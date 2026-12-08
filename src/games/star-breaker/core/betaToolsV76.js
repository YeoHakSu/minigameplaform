import {normalizeBetaStartingGold} from './betaConfig.js';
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
