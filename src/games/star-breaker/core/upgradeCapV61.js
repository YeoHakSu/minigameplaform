// Keep persistent level normalization, the lab preview, and combat on one cap.
export const BATTLE_UPGRADE_BASE_CAP = 10;
export const LAB_RESEARCH_MAX_LEVEL = 20;
export const LAB_UPGRADE_CAP_MAX_LEVEL = LAB_RESEARCH_MAX_LEVEL;
export const LAB_SPEED_MILESTONES = Object.freeze([1,10,20]);
export const legacyLabSpeedTier = lab=>Math.max(0,Math.min(3,Math.floor(Number(lab?.legacySpeedUnlock ?? Math.max(Number(lab?.battleSpeed)||0,lab?.active?.id==="battleSpeed"?Number(lab.active.level)||0:0,lab?.queued?.id==="battleSpeed"?Number(lab.queued.level)||0:0))||0)));
export const labSpeedTier = lab=>Math.max(Math.min(Math.max(0,Math.floor(Number(lab?.battleSpeed)||0)),legacyLabSpeedTier(lab)), LAB_SPEED_MILESTONES.filter(level=>(Number(lab?.battleSpeed)||0)>=level).length);
export function normalizeUpgradeCapResearch(value) {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(LAB_UPGRADE_CAP_MAX_LEVEL, Math.floor(value))) : 0;
}
