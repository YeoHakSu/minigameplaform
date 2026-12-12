export const RESEARCH_CRYSTAL_INTERVAL_MS = 10 * 60_000;
export const STAR_CRYSTAL_PACKS = Object.freeze([
  [4900, 140], [9900, 300], [19900, 650], [49900, 1800], [99000, 3800]
].map(([krw, crystals]) => Object.freeze({ krw, crystals })));
function crystalAmount(balance) {
  return Number.isSafeInteger(balance) && balance >= 0 ? balance : 0;
}
export const starCrystalBalance = campaign => crystalAmount(campaign?.betaV76
  ? campaign.betaV76.crystals : campaign?.starCrystals);

function writeStarCrystals(campaign, balance) {
  return campaign?.betaV76
    ? { ...campaign, betaV76: { ...campaign.betaV76, crystals: balance } }
    : { ...campaign, starCrystals: balance };
}
export function creditStarCrystals(campaign, amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) return campaign;
  return writeStarCrystals(campaign, Math.min(Number.MAX_SAFE_INTEGER, starCrystalBalance(campaign) + amount));
}
export function debitStarCrystals(campaign, amount) {
  const balance = starCrystalBalance(campaign);
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > balance) return null;
  return writeStarCrystals(campaign, balance - amount);
}
// Match the displayed whole-second countdown: 10:00.x is still 10:00.
export function researchRemainingSeconds(remainingMs) {
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return 0;
  return Math.max(1, Math.floor(remainingMs / 1000));
}
export function instantResearchCrystalCost(remainingMs) {
  return Math.ceil(researchRemainingSeconds(remainingMs) / (RESEARCH_CRYSTAL_INTERVAL_MS / 1000));
}
