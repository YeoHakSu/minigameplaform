import React,{useId} from 'react';
import shieldSheet from './art/arena-shield-concepts-v113.webp';

import {arenaShieldBadges,resolveArenaTier} from './arenaShieldV113.js';

export default function ArenaShield({league,rating,label=true}){
 const key=resolveArenaTier(league,rating),{view,label:name}=arenaShieldBadges[key];
 const clip='arena-shield-'+useId(),[x,y,width,height]=view.split(' ');
 return <span className="sr113-arena-tier" data-arena-tier={key}>
  <svg aria-hidden="true" focusable="false" viewBox={view} className="sr113-arena-shield">
   <defs><clipPath id={clip}><rect x={x} y={y} width={width} height={height}/></clipPath></defs>
   <image href={shieldSheet} width="543" height="724" clipPath={`url(#${clip})`} />
  </svg>
  {label&&<span className="sr113-arena-tier-name">{name}</span>}
 </span>;
}
