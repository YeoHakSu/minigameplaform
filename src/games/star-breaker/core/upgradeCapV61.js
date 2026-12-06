// Keep persistent level normalization, the lab preview, and combat on one cap.
export const BATTLE_UPGRADE_BASE_CAP = 10;
export const LAB_RESEARCH_MAX_LEVEL = 20;
export const LAB_UPGRADE_CAP_MAX_LEVEL = LAB_RESEARCH_MAX_LEVEL;
export const LAB_SPEED_MILESTONES = Object.freeze([1, 2, 3]);
export const LAB_BATTLE_SPEED_MAX = LAB_SPEED_MILESTONES.length;
const safeLevel = value => Math.max(0, Math.floor(Number(value) || 0));
export const legacyLabSpeedTier = lab => Math.min(LAB_BATTLE_SPEED_MAX, safeLevel(lab?.legacySpeedUnlock ?? Math.max(
  safeLevel(lab?.battleSpeed),
  lab?.active?.id === 'battleSpeed' ? safeLevel(lab.active.level) : 0,
  lab?.queued?.id === 'battleSpeed' ? safeLevel(lab.queued.level) : 0
)));
// Old saves used 1/10/20 unless grandfathered into earlier unlocks.
export const labSpeedTier = lab => {
  const level = safeLevel(lab?.battleSpeed);
  return lab?.speedModelV74 ? Math.min(LAB_BATTLE_SPEED_MAX, level)
    : Math.max(Math.min(level, legacyLabSpeedTier(lab)), [1, 10, 20].filter(step => level >= step).length);
};
export function migrateLabSpeedState(raw, cleared = []) {
  const lab = raw || {};
  const battleSpeed = labSpeedTier(lab);
  const legacyStageSpeedMask = lab.speedModelV74
    ? safeLevel(lab.legacyStageSpeedMask) & 7
    : [10, 20, 30].reduce((mask, stage, ix) => mask | (cleared.includes(stage) ? 1 << ix : 0), 0);
  if (lab.speedModelV74) return { ...lab, battleSpeed, legacyStageSpeedMask };
  const from = safeLevel(lab.battleSpeed);
  const convert = (job, previousLevel, nextLevel) => job?.id === 'battleSpeed'
    ? (job.level === previousLevel + 1 && nextLevel <= LAB_BATTLE_SPEED_MAX
      ? { ...job, level: nextLevel } : null)
    : job;
  const active = convert(lab.active, from, battleSpeed + 1);
  const delta = active?.id === 'battleSpeed' ? 1 : 0;
  const queued = convert(lab.queued, from + delta, battleSpeed + delta + 1);
  return { ...lab, active, queued, battleSpeed, legacyStageSpeedMask, speedModelV74: true };
}
export function normalizeUpgradeCapResearch(value) {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(LAB_UPGRADE_CAP_MAX_LEVEL, Math.floor(value))) : 0;
}
