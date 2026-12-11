// A locked placeholder is displayed but never part of the gesture loop.
export const HANGAR_TABS=Object.freeze([
 {id:'followers',label:'부하'},{id:'slots',label:'부하 슬롯'},{id:'relics',label:'장비',comingSoon:true},
].map(Object.freeze));
const HANGAR_SWIPE_ORDER=[null,...HANGAR_TABS.filter(tab=>!tab.comingSoon).map(tab=>tab.id)];
export const isOpenHangarSection=section=>HANGAR_SWIPE_ORDER.includes(section);
const comingSoon={ko:'출시 예정',en:'Coming soon',ja:'近日公開','zh-CN':'即将推出',es:'Próximamente',fr:'Bientôt disponible',de:'Demnächst',pt:'Em breve'};
export const hangarComingSoon=locale=>comingSoon[locale]??comingSoon.en;

export function hangarSwipeV116(section, direction) {
  if (direction !== 1 && direction !== -1) return section;
  const index = HANGAR_SWIPE_ORDER.indexOf(section === "relics" ? null : section ?? null);
  if (index < 0) return section;
  const count = HANGAR_SWIPE_ORDER.length;
  return HANGAR_SWIPE_ORDER[(index + direction + count) % count];
}
