import {BETA_TOOLS_ENABLED} from './betaToolsV76.js';
import {DUNGEON_DAILY_LIMIT,DUNGEON_MAX_LEVEL,dungeonAllowed,dungeonInfo,dungeonTierOptions,normalizeGrowth,researchBaseDiscountMs,rewardDungeon} from './growthV31.js';

export const betaDungeonsOpen=campaign=>BETA_TOOLS_ENABLED&&Boolean(campaign?.betaV76);
export function dungeonPickerV97(campaign,index,now=Date.now()){
 const regular=dungeonTierOptions(campaign?.growth,index,now);
 return {...regular,max:DUNGEON_MAX_LEVEL};
}
export function stepDungeonTier(tier,direction){
 const current=Number.isInteger(tier)?Math.min(DUNGEON_MAX_LEVEL,Math.max(1,tier)):1;
 const step=direction<0?-1:direction>0?1:0;
 return (current-1+step+DUNGEON_MAX_LEVEL)%DUNGEON_MAX_LEVEL+1;
}
export function dungeonClearRecorded(campaign,id,now=Date.now()){
 const d=dungeonInfo(id);
 if(!d)return false;
 const p=normalizeGrowth(campaign?.growth,now);
 return d.difficulty<=p.clears[d.kind]||(betaDungeonsOpen(campaign)&&campaign.betaV76.dungeonClears?.[id]===true);
}
export function canChallengeDungeon(campaign,id,now=Date.now(),sweep=false){
 const d=dungeonInfo(id);
 if(!d||d.retired)return false;
 if(!betaDungeonsOpen(campaign))return dungeonAllowed(campaign?.growth,id,now,sweep);
 const p=normalizeGrowth(campaign?.growth,now);
 return p.used[d.kind]<DUNGEON_DAILY_LIMIT&&(!sweep||dungeonClearRecorded(campaign,id,now));
}
export function rewardCampaignDungeon(campaign,id,runId,now=Date.now(),sweep=false){
 if(!betaDungeonsOpen(campaign))return rewardDungeon(campaign.growth,id,runId,now,sweep);
 const d=dungeonInfo(id),p=normalizeGrowth(campaign.growth,now);
 if(!runId||!d||p.dungeonRuns[runId]||!canChallengeDungeon(campaign,id,now,sweep))return {growth:p,awarded:false};
 const original=p.clears;
 // Reuse the regular economy and run-id ledger, but don't mark unplayed lower tiers cleared.
 const authorized=[...original];
 authorized[d.kind]=Math.max(authorized[d.kind],d.difficulty-(sweep?0:1));
 const result=rewardDungeon({...p,clears:authorized},id,runId,now,sweep);
 if(!result.awarded)return {...result,growth:p};
 const exact={...campaign.betaV76.dungeonClears,[id]:true};
 const clears=[...original];
 // All encoded dungeon IDs use the legacy kind as their final digit grouping.
 while(clears[d.kind]<DUNGEON_MAX_LEVEL&&exact[(clears[d.kind])*5+d.kind+1]===true)clears[d.kind]++;
 const resultCampaign={growth:{...result.growth,clears},betaV76:{...campaign.betaV76,dungeonClears:exact}};
 const reward=d.kind===1?{...result.reward,amount:researchBaseDiscountMs(resultCampaign)/1000}:result.reward;
 return {...result,...resultCampaign,reward};
}
