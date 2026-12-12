import {openingBossHealth,campaignPressure,BOSS_ORDER} from './balance.js';
import {stageScale,stageNumber} from './campaignV30.js';

export const CAMPAIGN_PURPLE_HP_MULTIPLIER=4;
export const CAMPAIGN_BOSS_HP_MULTIPLIERS=Object.freeze(BOSS_ORDER.map((_,index)=>
 CAMPAIGN_PURPLE_HP_MULTIPLIER**(index/(BOSS_ORDER.length-1))
));

export function campaignBossHealth(rawStage,order,unlockAt,time,{redMaxHp}={}){
 const stage=stageNumber(rawStage);
 const scale=stageScale(stage).hp*campaignPressure(stage).bossHp;
 const index=Math.min(BOSS_ORDER.length-1,Math.max(0,(Math.floor(Number(order))||1)-1));
 const red=Number.isFinite(redMaxHp)&&redMaxHp>0?Math.round(redMaxHp):Math.max(1,Math.round(openingBossHealth(1,unlockAt,time)*scale));
 return Math.round(red*CAMPAIGN_BOSS_HP_MULTIPLIERS[index]);
}
