// V43 beta tuning. Switch to false for release unlocks and spawn rates.
export const BETA_TEST=true;
export const RECRUIT_BOSS_KILLS=4, AUTO_UPGRADE_BOSS_KILLS=2;
export const BOSS_RECRUIT_CHANCE=.05, SHAPE_SPAWN_MULTIPLIER=BETA_TEST?10:1;
export const UPGRADE_MAX={damage:50,attackSpeed:20,critDamage:50,crit:25,piercing:10,maxHp:50,fleetDamage:50,goldRate:50};
export const upgradeCooldown=level=>1/(1/.4375+(10-1/.4375)*Math.min(20,Math.max(0,level))/20);
export const upgradeCost=(id,base,level)=>Math.ceil((id==='piercing'?9:base)*Math.pow(1.25,Math.max(0,level)));
