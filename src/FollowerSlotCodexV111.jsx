import React,{useState} from 'react';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import {translate} from './i18n.jsx';
import {SlotDiscArt} from './SlotLayoutsV56.jsx';
import {SLOT_DRAW_LAYOUTS,SLOT_GRADES,slotCoverage,slotCodexDiscoveries} from './games/star-breaker/core/slotLayouts.js';
import './FollowerSlotCodexV111.css';

const patternTranslations=[
 'Basic arc','Lower arc','Left–right','Top–bottom',
 'Half circle','Offset pair','Diagonal pair','Three-way',
 'Wide pair','Offset wide pair','Supported half circle','Wide three-way',
 'Concentrated pair','Dual wide arc','Flanking arcs','Triple mix',
 'Balanced coverage','Balanced halves','Focused axis','Cross support',
];
const grades=Object.keys(SLOT_GRADES);
const strings={
 ko:['발견','미발견','발견한 슬롯 도안'],en:['Discovered','Undiscovered','Slot designs discovered'],
 ja:['発見済み','未発見','発見したスロット図案'],'zh-CN':['已发现','未发现','已发现的槽位图案'],
 es:['Descubierto','Sin descubrir','Diseños descubiertos'],fr:['Découvert','Inconnu','Plans découverts'],
 de:['Entdeckt','Unentdeckt','Entdeckte Slot-Muster'],pt:['Descoberto','Não descoberto','Modelos descobertos'],
};
export default function FollowerSlotCodex({growth,locale,detailBackPriority}){
 const [selected,setSelected]=useState(null);
 const ko=locale==='ko',name=item=>ko?item.name:patternTranslations[SLOT_DRAW_LAYOUTS.indexOf(item)];
 const known=new Set(slotCodexDiscoveries(growth));
 const [discovered,undiscovered,progress]=strings[locale]??strings.en;
 return <div className="sr111-slot-codex" data-slot-codex aria-label={translate('부하 슬롯',locale)}>
  <div className="sr111-codex-progress"><strong>{progress}</strong><b>{known.size} / {SLOT_DRAW_LAYOUTS.length}</b></div>
  {grades.map(n=>{
   const grade=SLOT_GRADES[n],patterns=SLOT_DRAW_LAYOUTS.filter(item=>slotCoverage(item)===Number(n));
   return <section key={n} style={{'--grade-ink':grade.color}}>
    <h3>{translate(grade.name,locale)} <span>{patterns.filter(item=>known.has(item.id)).length} / {patterns.length}</span></h3>
    <ul>{patterns.map(item=>{
     const isKnown=known.has(item.id);
     return <li key={item.id} data-slot-design={item.id} data-discovered={isKnown}>
      <button type="button" aria-haspopup="dialog" onClick={()=>setSelected(item)}>
       <SlotDiscArt item={item} muted={!isKnown}/>
       <span><strong>{name(item)}</strong><small>{isKnown?discovered:undiscovered}</small></span>
      </button>
     </li>;
    })}</ul>
   </section>;
  })}
  <FacilityQuickDialog backPriority={detailBackPriority} open={Boolean(selected)} onClose={()=>setSelected(null)} title={selected?name(selected):''} locale={locale}>
   {selected&&<section className="sr-codex-detail" data-slot-codex-detail={selected.id} style={{'--grade-ink':SLOT_GRADES[slotCoverage(selected)].color}}>
    <div className="sr-codex-enlarged-disc"><SlotDiscArt item={selected} muted={!known.has(selected.id)}/></div>
    <div className="sr-codex-detail-rank"><strong>{translate(SLOT_GRADES[slotCoverage(selected)].name,locale)}</strong><small>{known.has(selected.id)?discovered:undiscovered}</small></div>
    <dl>
     <div><dt>{ko?'장착 구역':'Follower positions'}</dt><dd>{selected.cells.length}{ko?'개':''}</dd></div>
     <div><dt>{ko?'채워진 칸':'Coverage'}</dt><dd>{slotCoverage(selected)} / 12</dd></div>
     <div><dt>{ko?'구역별 크기':'Cells per position'}</dt><dd>{selected.cells.map(([,n])=>n).join(' · ')}</dd></div>
    </dl>
    <p>{ko?'색이 있는 구역마다 부하 한 기를 장착할 수 있습니다.':'Each colored section can hold one follower.'}</p>
   </section>}
  </FacilityQuickDialog>
 </div>;
}
