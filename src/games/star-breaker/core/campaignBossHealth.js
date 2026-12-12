import {openingBossHealth,campaignPressure,BOSS_ORDER} from './balance.js';
import {stageScale,stageNumber} from './campaignV30.js';

function hpForColor(order,unlockAt,time){
 const index=Math.min(BOSS_ORDER.length,Math.max(1,Math.floor(Number(order)||1)));
 const hp=openingBossHealth(index,unlockAt,time);
 const color=BOSS_ORDER[index-1];
 return color==='indigo'?Math.round(hp*1.25):color==='yellow'?Math.round(hp*1.5):hp;
}

export function campaignBossHealth(rawStage,order,unlockAt,time,{tuneEarly=true}={}){
 const stage=stageNumber(rawStage),hp=hpForColor(order,unlockAt,time);
 const scale=stageScale(stage).hp*campaignPressure(stage).bossHp;
 if(!tuneEarly||stage>10||order<=1)return Math.max(1,Math.round(hp*scale));
 const red=hpForColor(1,unlockAt,time);
 return Math.max(1,Math.round((red+(hp-red)*.5)*scale));
}
