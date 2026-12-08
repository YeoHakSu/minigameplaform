import React from 'react';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import ShipPreview,{formationPreviewBands} from './ShipPreviewV34.jsx';
import {focusedFormationBands} from './followerFormationGeometryV94.js';
import {FOLLOWER_BY_ID} from './games/star-breaker/core/growthV31.js';
import {layoutArcs,slotLayoutColor} from './games/star-breaker/core/slotLayouts.js';

const point=(r,a)=>[150+r*Math.cos(a),150+r*Math.sin(a)].join(',');
function wedge(inner,outer,lo,hi){
 const large=hi-lo>Math.PI?1:0;
 return 'M'+point(outer,lo)+' A'+outer+','+outer+' 0 '+large+' 1 '+point(outer,hi)
  +' L'+point(inner,hi)+' A'+inner+','+inner+' 0 '+large+' 0 '+point(inner,lo)+' Z';
}

export default function FollowerFormation({campaign,growth,snapshot,locale,selected,viewedArea=null,onSelect,onOpenCodex}){
 const t=(key,args)=>followerText(key,locale,args),tr=key=>translate(key,locale);
 const bands=focusedFormationBands(formationPreviewBands(campaign,snapshot),viewedArea);
 const owned=new Map(growth.followers.map(unit=>[unit.id,unit]));
 const unitAt=slot=>FOLLOWER_BY_ID[owned.get(growth.formation[slot])?.type];
 function choose(event,slot,angle,mid){
  const anchor=event.currentTarget,rect=anchor.closest('svg').getBoundingClientRect();
  onSelect(slot,{anchor,x:rect.left+(150+mid*Math.cos(angle))*rect.width/300,y:rect.top+(150+mid*Math.sin(angle))*rect.height/300});
 }
 return <section className="sr40-formation sr66-formation sr93-formation sr94-formation sr95-formation" data-follower-formation data-focus-area={viewedArea??'none'}>
  <header><strong>{t('formationTitle')}</strong>{onOpenCodex&&<button className="sr66-slot-link" type="button" onClick={onOpenCodex}>{tr('부하 도감')} <span aria-hidden="true">›</span></button>}</header>
  <div className="sr67-formation-stage">
   <ShipPreview campaign={campaign} snapshot={snapshot} formation className="sr67-formation-ship"/>
   <svg viewBox="0 0 300 300" className="sr66-formation-map" role="group" aria-label={t('formationTitle')}>
    {bands.map(({inner,outer},area)=>{
     const mid=(inner+outer)/2,state=viewedArea===null?'neutral':area===viewedArea?'focus':'secondary';
     return <g key={area} data-formation-ring={area} data-ring-state={state} data-viewed-area={state==='focus'||undefined}>
      <circle cx="150" cy="150" r={mid} fill="none" stroke="#6685a1" strokeOpacity=".48" strokeWidth={state==='focus'?2.6:1.7} strokeDasharray="4 5" aria-hidden="true"/>
      {layoutArcs(growth.ringLayouts,area).map(({slot,lo,hi,angle,length})=>{
       const unit=unitAt(slot),color=slotLayoutColor(slot),number=slot%3+1;
       const name=tr(area?'바깥쪽 2번 영역':'안쪽 1번 영역')+' · '+t('slot',{slot:number,unit:unit?tr(unit.name):t('empty')});
       const current=selected===slot,opacity=current?.56:state==='focus'?.43:state==='secondary'?.19:.31;
       return <g key={slot} className="sr93-wedge" data-sector-slot={slot+1} data-sector-state={unit?'equipped':'empty'} data-selected={current||undefined} role="button" aria-label={name} aria-expanded={current} tabIndex={0} focusable="true"
        style={{'--follower-sector':color}} onClick={event=>choose(event,slot,angle,mid)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();choose(event,slot,angle,mid);}}}>
        {length===12?<circle cx="150" cy="150" r={mid} fill="none" stroke={color} strokeWidth={outer-inner} strokeOpacity={opacity}/>
        :<path d={wedge(inner,outer,lo+.018,hi-.018)} fill={color} fillOpacity={opacity} stroke={color} strokeWidth={current?2.8:state==='focus'?2:1.2}/>}
        <text data-formation-slot={slot+1} data-sector-color={color} pointerEvents="none" transform={'translate('+point(outer-6,angle)+')'} dy=".35em" textAnchor="middle" fill="#f2f7fc" className="sr66-map-number">{number}</text>
       </g>;
      })}
     </g>;
    })}
   </svg>
  </div>
 </section>;
}
