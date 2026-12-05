import React,{useState} from 'react';
import {localized} from './i18n.jsx';
import {SLOT_LAYOUTS,getSlotLayout,layoutArcs,slotLayoutColor,slotGrade,slotCoverage,slotCopyKey,slotUpgradeCost} from './games/star-breaker/core/slotLayouts.js';
import './SlotLayoutsV56.css';

const TAU=2*Math.PI;
const ringKeys=['안쪽 1번 영역','바깥쪽 2번 영역'];
export function SlotLayoutMap({ids,layer=null,selected=null,numbered=false}){
 const point=(r,a)=>[120+r*Math.cos(a),110+r*Math.sin(a)].join(',');
 return <svg className={numbered?'sr41-orbit-map':'sr56-preview-map'} viewBox="0 0 240 220" aria-hidden="true">
  {(layer===null?[0,1]:[layer]).map(i=>{
   const outer=layer!==null?96:i?96:55,inner=layer!==null?69:i?62:30,r=(inner+outer)/2;
   return <g key={i}>
    <circle cx="120" cy="110" r={r} fill="none" stroke="#8997ad" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="5 5"/>
    {layoutArcs(ids,i).map(({slot,lo,hi,angle,length})=>{
     const start=lo+.014,end=hi-.014,large=length>6?1:0,c=slotLayoutColor(slot);
     const d='M'+point(outer,start)+' A'+outer+','+outer+' 0 '+large+' 1 '+point(outer,end)
      +' L'+point(inner,end)+' A'+inner+','+inner+' 0 '+large+' 0 '+point(inner,start)+' Z';
     return <g key={slot} data-formation-slot={numbered?slot+1:undefined} data-sector-color={c}>
      {length===12
       ?<circle cx="120" cy="110" r={r} fill="none" stroke={c} strokeOpacity={numbered?(selected===slot?.86:.58):.9} strokeWidth={outer-inner}/>
       :<path d={d} fill={c} fillOpacity={numbered?(selected===slot?.86:.58):.9} stroke={c} strokeWidth={selected===slot?2.5:1}/>}
      <text x={120+r*Math.cos(angle)} y={114+r*Math.sin(angle)} textAnchor="middle" fill={numbered?'#fff':'#0a172b'} fontSize={numbered?'13':'14'} fontWeight="bold">{numbered?slot+1:length}</text>
     </g>;
    })}
    {layer!==null&&Array.from({length:12},(_,k)=>{const a=k*TAU/12-Math.PI/2,[x1,y1]=point(outer+3,a).split(','),[x2,y2]=point(outer+(k===0?9:6),a).split(',');return <line key={k} x1={x1} x2={x2} y1={y1} y2={y2} stroke={k===0?'#edd6a4':'#8796ac'} strokeWidth={k===0?2.5:1.2}/>;})}
   </g>;
  })}
  {layer===null&&<path d="M120 8v9" stroke="#edd6a4" strokeWidth="2.5"/>}
  <circle cx="120" cy="110" r={numbered?18:5} fill={numbered?'#18537b':'#e4cc97'} stroke={numbered?'#75dcff':'none'} strokeWidth="2"/>
  {numbered&&<circle cx="120" cy="110" r="8" fill="#78e2ff"/>}
 </svg>;
}
function SlotLayouts({locale,current,copies,levels,stock,tickets,gold,result,onEquip,onUpgrade,onDraw,disabled}){
 const [layer,setLayer]=useState(0),[copiesPicked,setCopiesPicked]=useState({});
 const owned=SLOT_LAYOUTS.filter(item=>stock[item.id]>0).sort((a,b)=>slotCoverage(b)-slotCoverage(a));
 const drawn=result&&getSlotLayout(result);
 return <section className="sr56-slot-menu" aria-label="부하 슬롯">
  <div className="sr56-slot-intro">
   <div><strong>부하 슬롯 뽑기권</strong><b>{tickets.toLocaleString(locale)}</b></div>
   <small>부하 훈련소 클리어·소탕 시 1장 획득</small>
   <button type="button" data-slot-draw disabled={disabled||!tickets} onClick={onDraw}>부하 슬롯 뽑기 · 1장</button>
   {drawn&&<div role="status" className="sr57-slot-result"><strong>{drawn.name}</strong><b style={{color:slotGrade(drawn).color}}>{slotGrade(drawn).name}</b></div>}
  </div>
  <div className="sr57-ring-options" role="group" aria-label="장착할 영역">
   {ringKeys.map((label,i)=><button key={label} type="button" data-ring-index={i} aria-pressed={i===layer} onClick={()=>setLayer(i)}><strong>{label}</strong><small>{getSlotLayout(current[i]).name}</small><small>Lv.{levels[slotCopyKey(current[i],copies[i])]||0}</small></button>)}
  </div>
  <small>12칸 · 구간당 최소 2칸 · 영역당 최대 3구간</small>
  <div className="sr56-layout-cards">
   {owned.map(item=>{
    const {id,name,cells}=item, grade=slotGrade(item), other=current[1-layer]===id?copies[1-layer]:-1;
    const available=other===0&&stock[id]>1?1:0;
    const copy=copiesPicked[id]??(current[layer]===id?copies[layer]:available);
    const key=slotCopyKey(id,copy),level=levels[key]||0,cost=slotUpgradeCost(item,level);
    const active=current[layer]===id&&copies[layer]===copy,occupied=other===copy;
    const pick=n=>setCopiesPicked(value=>({...value,[id]:Math.max(0,Math.min(stock[id]-1,n))}));
    return <article key={id} className="sr56-layout-card sr58-layout-card" data-slot-layout={id} data-equipped={active} style={{'--layout-ink':grade.color}}>
     <span className="sr56-plate-id">{grade.name}</span><SlotLayoutMap ids={[id,id]} layer={layer}/>
     <strong>{name}</strong><small>{cells.map(([,length])=>length).join(' + ')} / 12</small>
     {stock[id]>1&&<div className="sr58-slot-copies">
      <button type="button" onClick={()=>pick(copy-1)} disabled={copy<=0} aria-label="이전 슬롯 아이템">‹</button>
      <small>{copy+1}/{stock[id]}</small>
      <button type="button" onClick={()=>pick(copy+1)} disabled={copy+1>=stock[id]} aria-label="다음 슬롯 아이템">›</button>
     </div>}
     <b>Lv.{level} · ×{(1+level/10).toFixed(1)}</b>
     <button type="button" className="sr58-slot-equip" data-slot-equip disabled={disabled||active||occupied} onClick={()=>onEquip(layer,id,copy)}>
      {active?'장착 중':occupied?'다른 영역에 장착 중':'장착'}
     </button>
     <button type="button" className="sr58-slot-upgrade" data-slot-upgrade disabled={disabled||level>=10||gold<cost}
      onClick={()=>onUpgrade(id,copy,level)}>{level>=10?'최대 레벨':<>강화 <span>◇ {cost.toLocaleString(locale)}</span></>}</button>
    </article>;
   })}
  </div>
 </section>;
}
export default localized(SlotLayouts);
