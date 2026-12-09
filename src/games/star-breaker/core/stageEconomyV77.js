// The standard stage budget is an unmodified amount earned during the run.
import {upgradeCost} from './betaConfig.js';

export const BATTLE_UPGRADE_BASES = Object.freeze({damage:2,attackSpeed:3,critDamage:5,crit:5,maxHp:2,regen:5,goldRate:5});
const anchors = [[1,80],[100,70],[200,60],[300,50],[400,40],
 ...[500,600,700,800,900,1000].map(stage=>[stage,40-10*Math.log(stage/400)])];
const damageAnchors = [[1,8,25],[10,11,33],[20,14,45],[50,16,50],[100,20,62],[200,28,88],[300,36,112],[400,42,133],[500,49,155],[1000,80,256]];
const validStage = stage=>Math.max(1,Math.min(1000,Math.floor(Number(stage)||1)));
export function stageGoldRate(stage){
 const s=validStage(stage),next=anchors.findIndex(([end])=>s<=end);
 if(next<=0)return anchors[0][1]/100;
 const [start,hi]=anchors[next-1],[end,lo]=anchors[next];
 return (hi+(lo-hi)*Math.log1p((s-start)/100)/Math.log1p((end-start)/100))/100;
}
export function nominalUpgradeGold(level) {
 let total=0;
 for(const [id,base] of Object.entries(BATTLE_UPGRADE_BASES)){
  for(let step=0;step<level;step++)total+=upgradeCost(id,base,step);
 }
 return total;
}
const profiles=Array.from({length:1001},(_,stage)=>{
 const level=Math.max(1,Math.floor(stage/10)),rate=stageGoldRate(stage),target=Math.round(nominalUpgradeGold(level)*rate);
 return Object.freeze({level,rate,target,normalBudget:Math.round(target*(stage===1?.8:stage<50?.60:.35)),normalPoints:Math.min(90,14+Math.floor(stage/7))});
});
export const stageGoldProfile = stage=>profiles[validStage(stage)];
export const CAMPAIGN_BOSS_DAMAGE_MULTIPLIERS=Object.freeze({red:1,orange:1.10,yellow:1.20,green:1.25,blue:1.30,indigo:1.40,purple:1.50});
export function campaignBossContactDamage(stage,color='red'){
 const s=validStage(stage);
 const red=s<=100?10+10*(s-1)/99:10+s/10;
 return red*(CAMPAIGN_BOSS_DAMAGE_MULTIPLIERS[color]??1);
}
export function campaignContactDamage(stage){
 return campaignReferenceContactDamage(validStage(stage));
}
export function campaignReferenceContactDamage(s){
 const next=damageAnchors.findIndex(([end])=>s<=end);
 if(next===0)return {normal:8,boss:25};
 const right=next<0?damageAnchors.length-1:next;
 const [start,normal,boss]=damageAnchors[right-1],[end,n,b]=damageAnchors[right],t=(s-start)/(end-start);
 const normalDamage=normal+(n-normal)*t,bossDamage=boss+(b-boss)*t;
 return s<=50?{normal:normalDamage,boss:bossDamage}:{normal:16+(normalDamage-16)*.78,boss:50+(bossDamage-50)*.78};
}
const normalGoldAt=(profile,points)=>Math.floor(profile.normalBudget*Math.min(profile.normalPoints,points)/profile.normalPoints);
export const CAMPAIGN_BOSS_GOLD_COLORS=Object.freeze(['red','orange','yellow','green','blue','indigo','purple']);
export function campaignBossKillGold(profile,color,bossKills){
 const colorIndex=CAMPAIGN_BOSS_GOLD_COLORS.indexOf(color);
 const index=colorIndex>=0?colorIndex:Math.max(0,Math.min(6,(Math.floor(Number(bossKills))||1)-1));
 // Use the stage's baseline for a one-point enemy, not the exhausted
 // wave-budget floor or a premium tank, so boss gold is independent of kill order.
 const normal=Math.max(1,Math.round(profile.normalBudget/profile.normalPoints));
 return Math.round(normal*(3+index/3));
}
export function stageKillGold(profile,progress,enemy,bossKills){
 if(enemy.isBoss)return campaignBossKillGold(profile,enemy.colorId,bossKills);
 const points=Math.min(profile.normalPoints, progress+(enemy.type==='tank'?3:1));
 // The budget limits bonus gold, not the guaranteed gold per ordinary kill.
 return Math.max(1,normalGoldAt(profile,points)-normalGoldAt(profile,progress));
}
