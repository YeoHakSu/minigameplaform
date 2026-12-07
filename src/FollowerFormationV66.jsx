import React,{useId} from 'react';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import ShipPreview,{formationPreviewBands} from './ShipPreviewV34.jsx';
import {FOLLOWER_BY_ID} from './games/star-breaker/core/growthV31.js';
import {getSlotLayout,layoutArcs,slotLayoutColor,slotCoverage} from './games/star-breaker/core/slotLayouts.js';

const STEP=Math.PI/6,START=-Math.PI/2;
const point=(r,a)=>[150+r*Math.cos(a),150+r*Math.sin(a)].join(',');
function wedge(inner,outer,lo,hi){
 return 'M'+point(outer,lo)+' A'+outer+','+outer+' 0 0 1 '+point(outer,hi)
  +' L'+point(inner,hi)+' A'+inner+','+inner+' 0 0 0 '+point(inner,lo)+' Z';
}
const clock=cell=>cell%12||12;

export default function FollowerFormation({campaign,growth,snapshot,locale,selected,viewedArea=null,onSelect,onOpenCodex}){
 const id=useId();
 const t=(key,args)=>followerText(key,locale,args);
 const rings=[0,1].map(layer=>layoutArcs(growth.ringLayouts,layer));
 const bands=formationPreviewBands(campaign,snapshot);
 const owned=new Map(growth.followers.map(unit=>[unit.id,unit]));
 const unitAt=slot=>FOLLOWER_BY_ID[owned.get(growth.formation[slot])?.type];
 return <>
  <section className="sr40-formation sr66-formation" data-follower-formation>
   <header><strong>{t('formationTitle')}</strong>{onOpenCodex&&<button className="sr66-slot-link" type="button" onClick={onOpenCodex}>{translate('부하 도감',locale)} <span aria-hidden="true">›</span></button>}</header>
   <div className="sr67-formation-stage">
   <ShipPreview campaign={campaign} snapshot={snapshot} formation className="sr67-formation-ship"/>
   <svg viewBox="0 0 300 300" className="sr66-formation-map" aria-hidden="true">
    <defs>{rings.flat().map(({slot})=><pattern key={slot} id={id+'-empty-'+slot} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#1c2235" fillOpacity=".46"/><line x1="0" y1="0" x2="0" y2="6" stroke={slotLayoutColor(slot)} strokeOpacity=".72" strokeWidth="1.5"/></pattern>)}</defs>
    {rings.map((arcs,layer)=>{
     const {inner,outer}=bands[layer],mid=outer-6;
     const byCell=new Map(arcs.flatMap(arc=>Array.from({length:arc.length},(_,n)=>[(arc.start+n)%12,arc])));
     return <g key={layer} data-formation-ring={layer} data-viewed-area={viewedArea===layer||undefined}>
      {Array.from({length:12},(_,cell)=>{
       const arc=byCell.get(cell),slot=arc?.slot,unit=unitAt(slot),color=slotLayoutColor(slot),lo=START+cell*STEP+.008,hi=lo+STEP-.016;
       return <path key={cell} data-sector-state={!arc?'inactive':unit?'equipped':'empty'} data-sector-cell={cell} data-sector-slot={arc?slot+1:undefined}
        d={wedge(inner,outer,lo,hi)} fill={!arc?'#152537':unit?'transparent':'url(#'+id+'-empty-'+slot+')'} fillOpacity={!arc?.46:1}
        stroke={!arc?'#263f57':color} strokeWidth={arc&&selected===slot?2.1:unit?.4:.8} onClick={arc?()=>onSelect(slot):undefined}/>;
      })}
      {viewedArea===layer&&<g className="sr85-viewed-ring" aria-hidden="true">
       <circle cx="150" cy="150" r={Math.max(0,inner-2)}/>
       <circle cx="150" cy="150" r={outer+2}/>
      </g>}
      {arcs.map(({angle,slot})=><text key={slot} data-formation-slot={slot+1} data-sector-color={slotLayoutColor(slot)} pointerEvents="none" transform={'translate('+point(mid,angle)+')'} dy=".35em" textAnchor="middle" fill='#f2f7fc' className="sr66-map-number">{slot+1}</text>)}
     </g>;
    })}
   </svg>
   </div>
   <div className="sr66-map-legend">{['equipped','empty','inactive'].map(state=><span key={state} data-legend={state}>{t(state==='empty'?'available':state)}</span>)}</div>
  </section>
 </>;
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
