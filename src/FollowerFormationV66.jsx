import React from 'react';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import ShipPreview,{formationPreviewBands} from './ShipPreviewV34.jsx';
import {FOLLOWER_BY_ID} from './games/star-breaker/core/growthV31.js';
import {getSlotLayout,layoutArcs,slotLayoutColor,slotCoverage} from './games/star-breaker/core/slotLayouts.js';

const point=(r,a)=>[150+r*Math.cos(a),150+r*Math.sin(a)].join(',');
function wedge(inner,outer,lo,hi){
 const large=hi-lo>Math.PI?1:0;
 return 'M'+point(outer,lo)+' A'+outer+','+outer+' 0 '+large+' 1 '+point(outer,hi)
  +' L'+point(inner,hi)+' A'+inner+','+inner+' 0 '+large+' 0 '+point(inner,lo)+' Z';
}
const clock=cell=>cell%12||12;

export default function FollowerFormation({campaign,growth,snapshot,locale,selected,viewedArea=0,onSelect,onOpenCodex}){
 const t=(key,args)=>followerText(key,locale,args),tr=key=>translate(key,locale);
 const arcs=layoutArcs(growth.ringLayouts,viewedArea);
 const band=formationPreviewBands(campaign,snapshot,viewedArea)[viewedArea];
 const {inner,outer}=band,mid=(inner+outer)/2;
 const owned=new Map(growth.followers.map(unit=>[unit.id,unit]));
 const unitAt=slot=>FOLLOWER_BY_ID[owned.get(growth.formation[slot])?.type];
 function choose(event,slot,angle){
  const anchor=event.currentTarget,rect=anchor.closest('svg').getBoundingClientRect();
  onSelect(slot,{anchor,x:rect.left+(150+mid*Math.cos(angle))*rect.width/300,y:rect.top+(150+mid*Math.sin(angle))*rect.height/300});
 }
 return <section className="sr40-formation sr66-formation sr93-formation" data-follower-formation>
  <header><strong>{t('formationTitle')}</strong>{onOpenCodex&&<button className="sr66-slot-link" type="button" onClick={onOpenCodex}>{tr('부하 도감')} <span aria-hidden="true">›</span></button>}</header>
  <div className="sr67-formation-stage">
   <ShipPreview campaign={campaign} snapshot={snapshot} formation formationLayer={viewedArea} className="sr67-formation-ship"/>
   <svg viewBox="0 0 300 300" className="sr66-formation-map" role="group" aria-label={t('formationTitle')}>
    <circle cx="150" cy="150" r={mid} fill="none" stroke="#516a87" strokeOpacity=".5" strokeWidth="2" strokeDasharray="4 5" aria-hidden="true"/>
    <g data-formation-ring={viewedArea} data-viewed-area="true">
     {arcs.map(({slot,lo,hi,angle,length})=>{
      const unit=unitAt(slot),color=slotLayoutColor(slot),number=slot%3+1,name=t('slot',{slot:number,unit:unit?tr(unit.name):t('empty')});
      const current=selected===slot;
      return <g key={slot} className="sr93-wedge" data-sector-slot={slot+1} data-sector-state={unit?'equipped':'empty'} data-selected={current||undefined} role="button" aria-label={name} aria-expanded={current} tabIndex={0}
       style={{'--follower-sector':color}} onClick={event=>choose(event,slot,angle)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();choose(event,slot,angle);}}}>
       {length===12?<circle cx="150" cy="150" r={mid} fill="none" stroke={color} strokeWidth={outer-inner} strokeOpacity={current?.62:.35}/>
       :<path d={wedge(inner,outer,lo+.018,hi-.018)} fill={color} fillOpacity={current?.52:.27} stroke={color} strokeWidth={current?3:1.4}/>}
       <text data-formation-slot={slot+1} data-sector-color={color} pointerEvents="none" transform={'translate('+point(outer-7,angle)+')'} dy=".35em" textAnchor="middle" fill="#f2f7fc" className="sr66-map-number">{number}</text>
      </g>;
     })}
    </g>
   </svg>
  </div>
 </section>;
}

export function FollowerSlotRows({growth,locale,selected,onSelect}){
 const t=(key,args)=>followerText(key,locale,args),tr=key=>translate(key,locale);
 const rings=[0,1].map(layer=>layoutArcs(growth.ringLayouts,layer));
 const owned=new Map(growth.followers.map(unit=>[unit.id,unit]));
 const unitAt=slot=>FOLLOWER_BY_ID[owned.get(growth.formation[slot])?.type];
 return <div className="sr68-slot-rows">
  {rings.map((arcs,layer)=>{
   const layout=getSlotLayout(growth.ringLayouts[layer]);
   return <section className="sr66-ring-card" key={layer}>
    <header><strong>{tr(layer?'바깥쪽 2번 영역':'안쪽 1번 영역')}</strong><small>{layout?tr(layout.name)+' · '+t('cells',{n:slotCoverage(layout)}):tr('빈 슬롯')}</small></header>
    {arcs.length>0&&<div className="sr66-ring-units">{arcs.map(({slot,start,length})=>{
     const unit=unitAt(slot);return <button type="button" key={slot} aria-pressed={selected===slot} data-layout-slot-button={slot+1}
      data-sector-state={unit?'equipped':'empty'} style={{'--sector':slotLayoutColor(slot)}} onClick={()=>onSelect(slot)}>
       <strong><i>{slot+1}</i>{unit?tr(unit.name):t('empty')}</strong>
       <small>{length===12?t('fullArc'):t('arc',{from:clock(start),to:clock(start+length)})} · {length*30}°</small>
       {unit&&<small className="sr66-sector-role">{tr(unit.role)}</small>}
     </button>;
    })}</div>}
   </section>;
  })}
 </div>;
}
