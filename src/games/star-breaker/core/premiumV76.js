const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
export const STAR_CRYSTAL_PACKS = Object.freeze([
  [1500, 100], [4900, 350], [9900, 750], [19900, 1600], [49900, 4200]
].map(([krw, crystals]) => Object.freeze({ krw, crystals })));
export const starCrystalBalance = campaign => {
  const balance = campaign?.betaV76?.crystals;
  return Number.isSafeInteger(balance) && balance >= 0 ? balance : 0;
};
export function instantResearchCrystalCost(remainingMs) {
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return 0;
  return Math.max(1, Math.ceil((4 * Math.min(remainingMs, DAY_MS) + 2 * Math.max(0, remainingMs - DAY_MS)) / HOUR_MS));
}
