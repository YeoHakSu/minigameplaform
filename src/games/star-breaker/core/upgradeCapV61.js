// Keep persistent level normalization, the lab preview, and combat on one cap.
export const BATTLE_UPGRADE_BASE_CAP = 10;
export const LAB_RESEARCH_MAX_LEVEL = 30;
export const LAB_UPGRADE_CAP_MAX_LEVEL = 20;
export const LAB_TIME_MAX_LEVEL = 20;
export const LAB_SPEED_MILESTONES = Object.freeze([10, 15, 20]);
export const LAB_BATTLE_SPEED_MAX = LAB_SPEED_MILESTONES.at(-1);
const safeLevel = value => Math.max(0, Math.floor(Number(value) || 0));
export const legacyLabSpeedTier = lab => Math.min(3, safeLevel(lab?.legacySpeedUnlock ?? Math.max(
  safeLevel(lab?.battleSpeed),
  lab?.active?.id === 'battleSpeed' ? safeLevel(lab.active.level) : 0,
  lab?.queued?.id === 'battleSpeed' ? safeLevel(lab.queued.level) : 0
)));
export const speedTierForResearch = lv => LAB_SPEED_MILESTONES.filter(step => safeLevel(lv) >= step).length;
function v74Tier(lab) {
  const level = safeLevel(lab?.battleSpeed);
  return lab?.speedModelV74 ? Math.min(3, level)
    : Math.max(Math.min(level, legacyLabSpeedTier(lab)), [1, 10, 20].filter(step => level >= step).length);
}
export const labSpeedResearchLevel = lab => lab?.speedResearchV77
  ? Math.min(LAB_BATTLE_SPEED_MAX, safeLevel(lab.speedResearch))
  : (LAB_SPEED_MILESTONES[v74Tier(lab)-1] || 0);
export const labSpeedTier = lab => lab?.speedResearchV77
  ? Math.max(Math.min(3,safeLevel(lab.battleSpeed)),speedTierForResearch(labSpeedResearchLevel(lab)))
  : v74Tier(lab);

export function migrateLabSpeedState(raw, cleared = []) {
  const lab = raw || {}, battleSpeed = labSpeedTier(lab), speedResearch = labSpeedResearchLevel(lab);
  const legacyStageSpeedMask = lab.speedModelV74 || lab.speedResearchV77
    ? safeLevel(lab.legacyStageSpeedMask) & 7
    : [10, 20, 30].reduce((mask, stage, ix) => mask | (cleared.includes(stage) ? 1 << ix : 0), 0);
  const normalized = {...lab,...normalizeLabAttackResearch(lab),battleSpeed,speedResearch,legacyStageSpeedMask,speedModelV74:true,speedResearchV77:true};
  if (lab.speedResearchV77) return normalized;
  // An in-flight V74 speed level previously granted an immediate tier. Preserve
  // that grant and its original timer when moving the job into the new track.
  const from = safeLevel(lab.battleSpeed);
  const convert = (job, previousLevel, offset) => {
    if (job?.id !== 'battleSpeed') return job ? {...job,effectsV76:true} : job;
    const grant = LAB_SPEED_MILESTONES[battleSpeed + offset - 1];
    return job.level === previousLevel + 1 && grant
      ? {...job,level:speedResearch+offset,legacySpeedGrant:grant} : null;
  };
  const active = convert(lab.active, from, 1);
  const delta = active?.id === 'battleSpeed' ? 1 : 0;
  const queued = convert(lab.queued, from + delta, delta + 1);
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
