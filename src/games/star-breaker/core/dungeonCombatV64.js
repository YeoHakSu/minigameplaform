// Legacy dungeon IDs/rewards belong to growthV31; these are combat rules only.
import {DUNGEON_MAX_LEVEL} from './growthV31.js';
import {campaignReferenceScale} from './campaignV30.js';
import {campaignReferencePressure, openingBossHealth, openingProgress, bossScale} from './balance.js';
import {campaignReferenceContactDamage} from './stageEconomyV77.js';

export const DUNGEON_SURVIVAL_GRACE_MS=500;
const bossTypes=Object.freeze({
 red:{radius:46,speed:96,damage:1},
 orange:{radius:42,speed:127,damage:.83/1.18},
 blue:{radius:44,speed:108,damage:.95/1.18},
 yellow:{radius:50,speed:91,damage:1.08/1.18}
});
export const dungeonReferenceStage=tier=>Math.max(1,Math.min(DUNGEON_MAX_LEVEL,Math.floor(Number(tier)||1)))*10+1;
export function combatDungeonMission(info){
 if(!info)return null;
 const referenceStage=dungeonReferenceStage(info.difficulty);
 const scale=campaignReferenceScale(referenceStage),pressure=campaignReferencePressure(referenceStage);
 const contact=campaignReferenceContactDamage(referenceStage);
 // Reference the first campaign boss at its normal 60s spawn. Four-boss missions
 // share that health budget; shield missions trade raw HP for blocked hits.
 const bossBudget=Math.round(openingBossHealth(1,0,60)*scale.hp*pressure.bossHp);
 const bossDamage=contact.boss*(.144+.856*openingProgress(60,0))*bossScale(1,true)*1.35;
 const normalHp=Math.max(1,Math.round(scale.hp*pressure.enemyHp));
 const stage={referenceStage,bossDamage};
 // Keep the short dungeon goals achievable by scaling stats and pressure rather
 // than raising the quota past what can spawn within 30 seconds.
 const spawnPressure=Math.min(1.7,pressure.density);
 switch(info.kind){
  case 0:return {...stage,mode:'boss',limit:30,goal:1,bosses:[{color:'red',at:0}],bossHp:bossBudget};
  case 1:return {...stage,mode:'bosses',limit:30,goal:4,bosses:[
   {color:'red',at:0,side:0,turn:0},
   {color:'orange',at:.85,side:1,turn:1},
   {color:'blue',at:1.7,side:1,turn:0},
   {color:'yellow',at:2.55,side:0,turn:1}
  ],bossHp:bossBudget/4};
  case 2:return {...stage,mode:'survive',limit:25,goal:25,normal:{initial:3,interval:.74/spawnPressure,hp:normalHp,speed:124,damage:contact.normal,radius:19}};
  case 3:return {...stage,mode:'kills',limit:30,goal:Math.round(18*spawnPressure),normal:{initial:5,interval:.34/spawnPressure,hp:normalHp,speed:145,damage:Math.max(1,Math.round(contact.normal*.27)),radius:17}};
  case 4:return {...stage,mode:'armor',limit:30,goal:1,bosses:[{color:'yellow',at:0}],bossHp:Math.round(bossBudget*.85),armor:5+Math.min(6,Math.floor((referenceStage-1)/100))};
  default:return null;
 }
}
export function trialBossStats(mission,color){
 const t=bossTypes[color]||bossTypes.red;
 return {radius:t.radius,maxHp:mission.bossHp,speed:t.speed,damage:Math.round(mission.bossDamage*t.damage)};
}
