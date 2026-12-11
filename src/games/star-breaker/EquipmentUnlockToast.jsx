import React from 'react';
import {translate} from '../../localeTextV49.js';
import {EQUIPMENT_UNLOCK_GLINT_MS} from './equipmentUnlockTiming.js';

// Normalized to the same edges as the approved metal plate. The second
// specular highlight mirrors the first across the rectangle's center.
const RIM_HALF = 'M16 53 A36 32 0 0 1 51 15 H565 A36 32 0 0 1 601 47 V55';
export default function EquipmentUnlockToast({event,locale='ko'}) {
 const achievement=event.kind==='achievement';
 const name=achievement?event.names.map(n=>translate(n,locale)).join(' · '):event.relics[0].name;
 return <div className="life-event sr137-unlock-plate" role="status" data-battle-notice={event.kind}>
  <svg className="sr137-unlock-glints" viewBox="0 0 616 244" preserveAspectRatio="none" aria-hidden="true" focusable="false">
   <defs>
    <radialGradient id="sr137-unlock-halo"><stop stopColor="#d2aaff" stopOpacity=".47"/><stop offset=".30" stopColor="#9b77e8" stopOpacity=".25"/><stop offset="1" stopColor="#8952fa" stopOpacity="0"/></radialGradient>
    <radialGradient id="sr137-unlock-tail"><stop stopColor="#f7e6ff" stopOpacity=".93"/><stop offset=".35" stopColor="#d2adff" stopOpacity=".68"/><stop offset="1" stopColor="#aa70f0" stopOpacity="0"/></radialGradient>
    <radialGradient id="sr137-unlock-white"><stop stopColor="#fff"/><stop offset=".42" stopColor="#fff8ff" stopOpacity=".88"/><stop offset="1" stopColor="#f4d9ff" stopOpacity="0"/></radialGradient>
   </defs>
   {[0,1].map(i=><g key={i} transform={i?'translate(617 244) rotate(180)':undefined}><g>
    <ellipse cx="-7" rx="51" ry="12" fill="url(#sr137-unlock-halo)"/>
    <ellipse cx="-6" rx="41" ry="3.4" fill="url(#sr137-unlock-tail)"/>
    <ellipse rx="13" ry="1.45" fill="url(#sr137-unlock-white)"/>
    <animateMotion path={RIM_HALF} dur={EQUIPMENT_UNLOCK_GLINT_MS+'ms'} rotate="auto" fill="freeze"/>
   </g></g>)}
  </svg>
  {achievement?<><strong>{translate('🏆 업적 달성!',locale)}</strong><span>{name}</span></>:<><strong>{name+' 장비 해금!'}</strong><span>✦ +{event.value}</span>{event.relics.map(r=><small key={r.id}>{r.effect}</small>)}</>}
 </div>;
}
