// The overview and three management views are a single loop in either direction.
const HANGAR_SWIPE_ORDER = [null, 'relics', 'followers', 'slots'];

export function hangarSwipeV116(section, direction) {
  if (direction !== 1 && direction !== -1) return section;
  const index = HANGAR_SWIPE_ORDER.indexOf(section ?? null);
  if (index < 0) return section;
  const count = HANGAR_SWIPE_ORDER.length;
  return HANGAR_SWIPE_ORDER[(index + direction + count) % count];
}
