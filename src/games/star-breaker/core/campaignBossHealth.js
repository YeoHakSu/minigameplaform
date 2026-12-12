import {campaignPressure,BOSS_ORDER} from './balance.js';
import {stageScale,stageNumber} from './campaignV30.js';

export const CAMPAIGN_PURPLE_HP_MULTIPLIER=4;
export const CAMPAIGN_BOSS_HP_MULTIPLIERS=Object.freeze(BOSS_ORDER.map((_,index)=>
 CAMPAIGN_PURPLE_HP_MULTIPLIER**(index/(BOSS_ORDER.length-1))
));

// Fixed Stage Balance sheet baseline: summon timing and follower unlocks do not change max HP.
export function campaignBossHealth(rawStage,order){
 const stage=stageNumber(rawStage);
 const scale=stageScale(stage).hp*campaignPressure(stage).bossHp;
 const index=Math.min(BOSS_ORDER.length-1,Math.max(0,(Math.floor(Number(order))||1)-1));
 const red=Math.round(50*scale);
 return Math.round(red*CAMPAIGN_BOSS_HP_MULTIPLIERS[index]);
}
