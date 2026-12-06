import React,{useId} from 'react';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import {FOLLOWER_BY_ID} from './games/star-breaker/core/growthV31.js';
import {getSlotLayout,layoutArcs,slotLayoutColor,slotCoverage} from './games/star-breaker/core/slotLayouts.js';

const STEP=Math.PI/6,START=-Math.PI/2;
const point=(r,a)=>[150+r*Math.cos(a),145+r*Math.sin(a)].join(',');
function wedge(inner,outer,lo,hi){
 return 'M'+point(outer,lo)+' A'+outer+','+outer+' 0 0 1 '+point(outer,hi)
  +' L'+point(inner,hi)+' A'+inner+','+inner+' 0 0 0 '+point(inner,lo)+' Z';
}
const clock=cell=>cell%12||12;

export default function FollowerFormation({growth,locale,selected,onSelect,onOpenSlots}){
 const id=useId();
 const t=(key,args)=>followerText(key,locale,args), tr=key=>translate(key,locale);
 const rings=[0,1].map(layer=>layoutArcs(growth.ringLayouts,layer));
 const owned=new Map(growth.followers.map(unit=>[unit.id,unit]));
 const unitAt=slot=>FOLLOWER_BY_ID[owned.get(growth.formation[slot])?.type];
 return <>
  <section className="sr40-formation sr66-formation" data-follower-formation>
   <header><strong>{t('formationTitle')}</strong>{onOpenSlots&&<button className="sr66-slot-link" type="button" onClick={onOpenSlots}>{t('openSlots')} <span aria-hidden="true">›</span></button>}</header>
   <svg viewBox="0 0 300 290" className="sr66-formation-map" aria-hidden="true">
    <defs>{rings.flat().map(({slot})=><pattern key={slot} id={id+'-empty-'+slot} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#1c2235"/><line x1="0" y1="0" x2="0" y2="6" stroke={slotLayoutColor(slot)} strokeOpacity=".72" strokeWidth="1.5"/></pattern>)}</defs>
    {rings.map((arcs,layer)=>{
     const inner=layer?81:45,outer=layer?114:76,mid=(inner+outer)/2;
     const byCell=new Map(arcs.flatMap(arc=>Array.from({length:arc.length},(_,n)=>[(arc.start+n)%12,arc])));
     return <g key={layer} data-formation-ring={layer}>
      {Array.from({length:12},(_,cell)=>{
       const arc=byCell.get(cell),slot=arc?.slot,unit=unitAt(slot),color=slotLayoutColor(slot),lo=START+cell*STEP+.008,hi=lo+STEP-.016;
       return <path key={cell} data-sector-state={!arc?'inactive':unit?'equipped':'empty'} data-sector-cell={cell} data-sector-slot={arc?slot+1:undefined}
        d={wedge(inner,outer,lo,hi)} fill={!arc?'#152537':unit?color:'url(#'+id+'-empty-'+slot+')'}
        stroke={!arc?'#263f57':color} strokeWidth={arc&&selected===slot?2.1:unit?.4:.8} onClick={arc?()=>onSelect(slot):undefined}/>;
      })}
      {arcs.map(({angle,slot})=><text key={slot} data-formation-slot={slot+1} data-sector-color={slotLayoutColor(slot)} pointerEvents="none" transform={'translate('+point(mid,angle)+')'} dy=".35em" textAnchor="middle" fill={unitAt(slot)?'#0d1c28':'#f6eafc'} className="sr66-map-number">{slot+1}</text>)}
     </g>;
    })}
    {[[0,145,19],[3,282,145],[6,145,274],[9,18,145]].map(([n,x,y])=><text key={n} x={x+(n%6===0?5:0)} y={y} dy=".35em" textAnchor="middle" className="sr66-clock">{t('clock',{n:clock(n)})}</text>)}
    <circle cx="150" cy="145" r="42" stroke="#2a465d" fill="#102033"/>
    <path d="M150 118l6 16 2 9 10 10v7l-12-5-2 8h-8l-2-8-12 5v-7l10-10 2-9z" fill="#9eb6c9" stroke="#e4f7ff" strokeWidth="1.1"/>
    <path d="M150 132l3 8v9h-6v-9z" fill="#4d8798"/><path d="M146 160h8l-4 8z" fill="#f4ba71"/>
   </svg>
   <div className="sr66-map-legend">{['equipped','empty','inactive'].map(state=><span key={state} data-legend={state}>{t(state==='empty'?'available':state)}</span>)}</div>
  </section>
  {rings.map((arcs,layer)=>{
   const layout=getSlotLayout(growth.ringLayouts[layer]);
   return <section className="sr66-ring-card" key={layer}>
    <header><strong>{tr(layer?'바깥쪽 2번 영역':'안쪽 1번 영역')}</strong><small>{layout?tr(layout.name)+' · '+t('cells',{n:slotCoverage(layout)}):tr('2번 영역 잠김')}</small></header>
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
 </>;
}
