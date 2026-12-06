export const DEFAULT_UPGRADE_ORDER = Object.freeze(['damage','attackSpeed','critDamage','crit','maxHp','regen','goldRate']);
export const UPGRADE_ORDER_STORAGE_KEY = 'super-rush-v61-upgrade-order';

export function normalizeUpgradeOrder(raw) {
  const known = new Set(DEFAULT_UPGRADE_ORDER);
  return [...new Set([...(Array.isArray(raw) ? raw.filter(key => known.has(key)) : []), ...DEFAULT_UPGRADE_ORDER])];
}
export function moveUpgradeOrder(raw, key, step) {
  const order = normalizeUpgradeOrder(raw), index = order.indexOf(key), target = index + step;
  if (index >= 0 && (step === -1 || step === 1) && target >= 0 && target < order.length)
    [order[index], order[target]] = [order[target], order[index]];
  return order;
}
export function orderedUpgradeItems(items, raw) {
  const byKey = new Map(items.map(item => [item.id, item]));
  return normalizeUpgradeOrder(raw).map(key => byKey.get(key)).filter(Boolean);
}
export function nextPriorityUpgrade(items, raw, gold) {
  return orderedUpgradeItems(items, raw).find(item => !item.locked && !item.capped && gold >= item.cost);
}
