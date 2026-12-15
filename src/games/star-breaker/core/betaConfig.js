// V44 per-run configuration. Beta never writes the normal save or best score.
export const BETA_START_GOLD=1_000_000, BETA_START_SHARDS=0;
// Tester builds bypass speed gates without writing research to the save.
export const testBuildAllowsAllSpeeds = env => env?.VITE_TEST_ALL_BATTLE_SPEEDS === '1';
export const PUBLIC_BETA_ALL_SPEEDS = testBuildAllowsAllSpeeds(import.meta.env);
export function normalizeBetaStartingGold(value){
  const n=Number(value);
  return Number.isFinite(n)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n))):0;
}
export const AUTO_UPGRADE_INTERVAL=.15/.8;
export const RECRUIT_BOSS_KILLS=7, AUTO_UPGRADE_BOSS_KILLS=0;
export const SLOT_UNLOCK_KILLS=Object.freeze([7,9,11,13,15,17]);
export const slotCapacity=(kills=0,beta=false)=>beta?6:SLOT_UNLOCK_KILLS.filter(n=>kills>=n).length;
export const shapeSpawnMultiplier=beta=>beta?10:1;
export const UPGRADE_MAX={damage:Infinity,attackSpeed:Infinity,critDamage:Infinity,crit:Infinity,maxHp:Infinity,regen:Infinity,goldRate:Infinity};
export const upgradeCooldown=level=>1/(1+2.25*Math.max(0,level)/20);
export const upgradeCost=(id,base,level)=>Math.ceil((id==='piercing'?20:base)*Math.pow(id==='piercing'?4:id==='attackSpeed'||id==='crit'?1.25:1.15,Math.max(0,level)));
export function coreSize(upgrades){return 1+Math.min(7,Math.max(0,Math.floor(upgrades/100)))*.1;}

export const AUTO_UPGRADE_LEVEL=15, RECRUIT_UPGRADE_LEVEL=50;
export const totalUpgradeLevel=levels=>Object.keys(UPGRADE_MAX).reduce((sum,id)=>sum+Math.max(0,Number(levels[id])||0),0);
