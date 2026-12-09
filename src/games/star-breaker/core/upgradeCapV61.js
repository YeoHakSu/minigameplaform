// Keep persistent level normalization, the lab preview, and combat on one cap.
export const BATTLE_UPGRADE_BASE_CAP = 10;
export const LAB_RESEARCH_MAX_LEVEL = 30;
export const LAB_UPGRADE_CAP_MAX_LEVEL = 20;
export const LAB_TIME_MAX_LEVEL = 20;
const oldMilestones = Object.freeze([10, 15, 20]);
export const LAB_SPEED_MILESTONES = Object.freeze([1, 2, 3]);
export const LAB_BATTLE_SPEED_MAX = 3;
const safeLevel = value => Math.max(0, Math.floor(Number(value) || 0));
const oldTier = level => oldMilestones.filter(step => safeLevel(level) >= step).length;
export const legacyLabSpeedTier = lab => Math.min(3, safeLevel(lab?.legacySpeedUnlock ?? Math.max(
  safeLevel(lab?.battleSpeed),
  lab?.active?.id === 'battleSpeed' ? safeLevel(lab.active.level) : 0,
  lab?.queued?.id === 'battleSpeed' ? safeLevel(lab.queued.level) : 0
)));
export const speedTierForResearch = lv => Math.min(LAB_BATTLE_SPEED_MAX,safeLevel(lv));
function v74Tier(lab) {
  const level = safeLevel(lab?.battleSpeed);
  return lab?.speedModelV74 ? Math.min(3, level)
    : Math.max(Math.min(level, legacyLabSpeedTier(lab)), [1, 10, 20].filter(step => level >= step).length);
}
export const labSpeedResearchLevel = lab => lab?.speedResearchV109
  ? speedTierForResearch(lab.speedResearch)
  : lab?.speedResearchV77 ? Math.max(speedTierForResearch(lab.battleSpeed), oldTier(lab.speedResearch)) : v74Tier(lab);
export const labSpeedTier = lab => Math.max(speedTierForResearch(lab?.speedResearchV77?lab.battleSpeed:0),labSpeedResearchLevel(lab));
// Legacy progress within a tier reduces its next quote; it does not unlock
// a speed before reaching the old milestone or finishing the new tier.
export function legacySpeedRemainingFraction(raw, nextLevel){
  const upper=oldMilestones[nextLevel-1],lower=oldMilestones[nextLevel-2]??0;
  if(!upper)return 1;
  const progress=Math.min(upper-1,safeLevel(raw?.legacySpeedResearch));
  return (upper-Math.max(lower,progress))/(upper-lower);
}
export function migrateLabSpeedState(raw, cleared = []) {
  const lab = raw || {}, battleSpeed = labSpeedTier(lab), speedResearch = labSpeedResearchLevel(lab);
  const legacyStageSpeedMask = lab.speedModelV74 || lab.speedResearchV77
    ? safeLevel(lab.legacyStageSpeedMask) & 7
    : [10, 20, 30].reduce((mask, stage, ix) => mask | (cleared.includes(stage) ? 1 << ix : 0), 0);
  const legacySpeedResearch=Math.min(20,Math.max(
    safeLevel(lab.speedResearchV109?lab.legacySpeedResearch:lab.speedResearchV77?lab.speedResearch:0),
    oldMilestones[speedResearch-1]??0
  ));
  const normalized = {...lab,...normalizeLabAttackResearch(lab),battleSpeed,speedResearch,
    legacySpeedResearch,legacyStageSpeedMask,speedModelV74:true,speedResearchV77:true,speedResearchV109:true};
  if (lab.speedResearchV109) return normalized;
  const migrateJob=(job,previous,oldV74)=>{
    if(job?.id!=='battleSpeed')return job&&!lab.speedResearchV77?{...job,effectsV76:true}:job;
    const oldStep=oldV74?oldMilestones[previous]:job.legacySpeedGrant??job.level;
    if(!Number.isInteger(job.level)||!Number.isInteger(oldStep)||oldStep<1||oldStep>20)return null;
    if(oldV74&&job.level!==safeLevel(lab.battleSpeed)+1+previous-battleSpeed)return null;
    if(!oldV74&&(oldStep<=previous||(!oldMilestones.includes(job.legacySpeedGrant)&&oldStep!==previous+1)))return null;
    // Two previously paid steps may now sit within the same tier. Their
    // original legacy step disambiguates the timers and prevents double credit.
    const {legacySpeedGrant,...rest}=job;
    return {...rest,level:Math.min(3,oldTier(oldStep-1)+1),legacySpeedStep:oldStep};
  };
  const oldV74=!lab.speedResearchV77;
  const active=migrateJob(lab.active,oldV74?battleSpeed:legacySpeedResearch,oldV74);
  const previous=oldV74?battleSpeed+(active?.id==='battleSpeed'?1:0):active?.legacySpeedStep??legacySpeedResearch;
  const queued=migrateJob(lab.queued,previous,oldV74);
  return {...normalized,active,queued};
}
export function normalizeUpgradeCapResearch(value) {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(LAB_UPGRADE_CAP_MAX_LEVEL, Math.floor(value))) : 0;
}

export const LAB_ATTACK_RESEARCH_MAX = 30;
function attackResearchLevel(value) {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(LAB_ATTACK_RESEARCH_MAX, Math.floor(value))) : 0;
}
export function normalizeLabAttackResearch(lab) {
  return {
    pierceChance: attackResearchLevel(lab?.pierceChance),
    outerIntercept: attackResearchLevel(lab?.outerIntercept)
  };
}
