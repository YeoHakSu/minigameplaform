import React from 'react';
import art from './games/star-breaker/achievement-art-reference.webp';

export const crystalLabelFor=locale=>({
 ko:'크리스탈',en:'Crystals',ja:'クリスタル','zh-CN':'水晶',es:'Cristales',fr:'Cristaux',de:'Kristalle',pt:'Cristais',
}[locale]??'Crystals');

export function AchievementCrystalIcon({className=''}) {
 return <svg className={className} width="33" height="42" viewBox="615 385 33 42"
  data-crystal-art="achievement" aria-hidden="true" focusable="false"
  style={{clipPath:'polygon(52% 3%,92% 30%,92% 73%,52% 98%,8% 76%,8% 32%)'}}>
  <image href={art} x="0" y="0" width="899" height="1748"/>
 </svg>;
}
