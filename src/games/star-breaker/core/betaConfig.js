// V44 per-run configuration. Beta never writes the normal save or best score.
export const RECRUIT_BOSS_KILLS=4, AUTO_UPGRADE_BOSS_KILLS=2;
export const BOSS_RECRUIT_CHANCE=.05, BOSS_RECRUIT_COST=100;
export const SLOT_UNLOCK_KILLS=Object.freeze([4,6,8,10,12,14]);
export const slotCapacity=(kills=0,beta=false)=>beta?6:SLOT_UNLOCK_KILLS.filter(n=>kills>=n).length;
export const shapeSpawnMultiplier=beta=>beta?10:1;
export const UPGRADE_MAX={damage:Infinity,attackSpeed:20,critDamage:Infinity,crit:25,piercing:10,maxHp:Infinity,fleetDamage:Infinity,goldRate:Infinity};
export const upgradeCooldown=level=>1/(1/.4375+(10-1/.4375)*Math.min(20,Math.max(0,level))/20);
export const upgradeCost=(id,base,level)=>Math.ceil((id==='piercing'?20:base)*Math.pow(id==='piercing'?1.5:Number.isFinite(UPGRADE_MAX[id])?1.25:1.15,Math.max(0,level)));
export function coreSize(upgrades){const stops=[[0,1],[30,1.1],[75,1.2],[150,1.35],[225,1.5],[300,1.7]];for(let i=1;i<stops.length;i++){const [x,y]=stops[i], [a,b]=stops[i-1];if(upgrades<=x)return b+(y-b)*Math.max(0,upgrades-a)/(x-a);}return 1.7;}
