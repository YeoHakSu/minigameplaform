// Legacy dungeon IDs/rewards belong to growthV31; these are combat rules only.
export const DUNGEON_SURVIVAL_GRACE_MS=500;
const bossTypes=Object.freeze({
 red:{radius:46,hp:1,speed:96,damage:1.18},
 orange:{radius:42,hp:.83,speed:127,damage:.83},
 blue:{radius:44,hp:.95,speed:108,damage:.95},
 yellow:{radius:50,hp:1.16,speed:91,damage:1.08}
});
export function combatDungeonMission(info){
 if(!info)return null;
 const tier=Math.max(1,Math.min(10,Number(info.difficulty)||1));
 const step=tier-1;
 const bossBudget=32+step*9+Math.max(0,step-3)**2*5;
 switch(info.kind){
  case 0:return {mode:'boss',limit:30,goal:1,bosses:[{color:'red',at:0}],bossHp:bossBudget};
  case 1:return {mode:'bosses',limit:30,goal:4,bosses:[
   {color:'red',at:0,side:0,turn:0},
   {color:'orange',at:.85,side:1,turn:1},
   {color:'blue',at:1.7,side:1,turn:0},
   {color:'yellow',at:2.55,side:0,turn:1}
  ],bossHp:bossBudget/4};
  case 2:return {mode:'survive',limit:25,goal:25,normal:{initial:3,interval:Math.max(.28,.74-step*.008),hp:2+(step>=7?1:0),speed:124+step*2,damage:14+step*.8,radius:19}};
  case 3:return {mode:'kills',limit:30,goal:18+step*2+Math.max(0,step-4)*2,normal:{initial:5,interval:Math.max(.19,.34-step*.013),hp:1+(step>=7?1:0)+(step>=9?1:0),speed:145+step*5,damage:3+Math.floor(step/4),radius:17}};
  case 4:return {mode:'armor',limit:30,goal:1,bosses:[{color:'yellow',at:0}],bossHp:32+step*8+Math.max(0,step-3)**2*1.25,armor:5+step};
  default:return null;
 }
}
export function trialBossStats(mission,color,tier){
 const t=bossTypes[color]||bossTypes.red;
 return {radius:t.radius,maxHp:mission.mode==='bosses'?mission.bossHp:Math.round(mission.bossHp*(mission.mode==='armor'?1:t.hp)),speed:t.speed+(tier-1)*2,damage:Math.round((11+(tier-1)*2.8)*t.damage)};
}
