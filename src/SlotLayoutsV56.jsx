import React from 'react';
import {localized} from './i18n.jsx';
import {SLOT_LAYOUTS,getSlotLayout,layoutArcs} from './games/star-breaker/core/slotLayouts.js';
import {formationSlotColors} from './FormationSlotColorsV55.js';
import './SlotLayoutsV56.css';

export function SlotLayoutMap({id,selected=null,numbered=false}){
 const layout=getSlotLayout(id);
 const point=(r,a)=>[120+r*Math.cos(a),110+r*Math.sin(a)].join(',');
 return <svg className={numbered?'sr41-orbit-map':'sr56-preview-map'} viewBox="0 0 240 220" aria-hidden="true">
  {[0,1].map(layer=>{
   const inner=layer?62:30,outer=layer?96:55,r=(inner+outer)/2;
   return <g key={layer}>
    <circle cx="120" cy="110" r={r} fill="none" stroke="#8796ac" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="5 5"/>
    {layoutArcs(id,layer).map(({slot,lo,hi,angle,width})=>{
     const large=width>.5?1:0,c=numbered?formationSlotColors[slot]:layout.ink;
     const d='M'+point(outer,lo)+' A'+outer+','+outer+' 0 '+large+' 1 '+point(outer,hi)
     +' L'+point(inner,hi)+' A'+inner+','+inner+' 0 '+large+' 0 '+point(inner,lo)+' Z';
     return <g key={slot} data-formation-slot={numbered?slot+1:undefined}>
      <path d={d} fill={c} fillOpacity={numbered?(selected===slot?.76:.48):.90} stroke={c} strokeWidth={selected===slot?3:1}/>
      {numbered&&<text x={120+r*Math.cos(angle)} y={114+r*Math.sin(angle)} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">{slot+1}</text>}
     </g>;
    })}
   </g>;
  })}
  <path d="M120 8v9" stroke="#edd6a4" strokeWidth="2.5"/>
  <circle cx="120" cy="110" r={numbered?18:5} fill={numbered?'#18537b':'#e4cc97'} stroke={numbered?'#75dcff':'none'} strokeWidth="2"/>
  {numbered&&<circle cx="120" cy="110" r="8" fill="#78e2ff"/>}
 </svg>;
}
function SlotLayouts({current,onEquip,disabled}){
 return <section className="sr56-slot-menu" aria-label="부하 슬롯">
  <div className="sr56-slot-intro"><strong>부하 슬롯</strong><small>안쪽 1번 영역 · 바깥쪽 2번 영역</small><small>색칠된 구간만 배치 가능 · 층당 최대 3개</small></div>
  <div className="sr56-layout-cards">
   {SLOT_LAYOUTS.map(({id,name,ink,rings})=><button key={id} type="button" className="sr56-layout-card" data-slot-layout={id} aria-pressed={id===current} disabled={disabled} style={{'--layout-ink':ink}} onClick={()=>onEquip(id)}>
    <span className="sr56-plate-id">{id}</span><SlotLayoutMap id={id}/><strong>{name}</strong>
    <small>{rings[0].length} + {rings[1].length}</small><span className="sr56-plate-state">{id===current?'장착 중':'장착'}</span>
   </button>)}
  </div>
 </section>;
}
export default localized(SlotLayouts);
