// Keep persistent level normalization, the lab preview, and combat on one cap.
export const BATTLE_UPGRADE_BASE_CAP = 10;
export const LAB_UPGRADE_CAP_MAX_LEVEL = 10;
export function normalizeUpgradeCapResearch(value) {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(LAB_UPGRADE_CAP_MAX_LEVEL, Math.floor(value))) : 0;
}
