import React,{useState} from 'react';
import {localized,translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import {GACHA_COST,SLOT_LAYOUTS,getSlotLayout,layoutArcs,slotLayoutColor,slotGrade,slotCoverage,slotCopyKey,slotUpgradeCost} from './games/star-breaker/core/slotLayouts.js';
import './SlotLayoutsV56.css';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';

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
function SlotLayouts({locale,current,copies,levels,stock,outerLevels,outerStock,innerShards,outerShards,outerUnlocked,gold,result,onEquip,onUpgrade,onDraw,onExchange,onDismantle,disabled,drawCost=GACHA_COST,unlockTier=4}){
 const [layer,setLayer]=useState(0),[inventoryOpen,setInventoryOpen]=useState(false),[copiesPicked,setCopiesPicked]=useState({}),[exchangeOpen,setExchangeOpen]=useState(false),[exchangeCount,setExchangeCount]=useState(1);
 const inventory=(layer?outerStock:stock)||{}, itemLevels=(layer?outerLevels:levels)||{}, locked=layer===1&&!outerUnlocked;
 const owned=SLOT_LAYOUTS.filter(item=>inventory[item.id]>0).sort((a,b)=>slotCoverage(b)-slotCoverage(a));
 const drawn=result?.layer===layer&&getSlotLayout(result.id), balance=layer?outerShards:innerShards;
 const t=(key)=>translate(key,locale), quantity=Number(exchangeCount), valid=Number.isSafeInteger(quantity)&&quantity>=1;
 return <section className="sr56-slot-menu" aria-label={t('부하 슬롯')}>
  <div className="sr72-ring-picker"><small>{t('장착할 영역')}</small><div className="sr57-ring-options" role="group" aria-label={t('장착할 영역')}>
   {ringKeys.map((label,i)=><button key={label} type="button" data-ring-index={i} aria-pressed={i===layer} onClick={()=>{setLayer(i);setExchangeOpen(false);setInventoryOpen(false);}}><strong>{t(label)}</strong>{i&&!outerUnlocked?<small>▣ {t('2번 영역 잠김')}</small>:<small>{t(getSlotLayout(current[i])?.name||'빈 슬롯')} · Lv.{(i?outerLevels:levels)?.[slotCopyKey(current[i],copies[i])]||0}</small>}</button>)}
  </div></div>
  {layer!==null&&<>
  <div className="sr56-slot-intro sr65-draw-panel" data-shard-ring={layer}>
   <div><strong>{t(layer?'2번 슬롯 조각':'1번 슬롯 조각')}</strong><b>{balance.toLocaleString(locale)} / {drawCost}</b></div>
   {locked?<small>{t('부하 훈련소 {tier}단계 첫 클리어 시 기본 슬롯과 함께 해금').replace('{tier}',unlockTier)}</small>:<>
    <progress aria-label={t(layer?'2번 슬롯 조각':'1번 슬롯 조각')} max={drawCost} value={Math.min(drawCost,balance)}/>
    <small>{balance>=drawCost?t('지금 뽑을 수 있습니다.'):t('1회 뽑기까지 {count}개').replace('{count}',(drawCost-balance).toLocaleString(locale))} · {t('일일 던전 보상')}</small>
    <button type="button" data-slot-draw disabled={disabled||balance<drawCost} onClick={()=>onDraw(layer)}>{t('부하 슬롯 뽑기 · 조각 {count}개').replace('{count}',drawCost)}</button>
    {drawn&&<div role="status" className="sr57-slot-result"><strong>{t(drawn.name)}</strong><b style={{color:slotGrade(drawn).color}}>{t(slotGrade(drawn).name)}</b></div>}
   </>}
  </div>
  <div className="sr72-slot-actions">{outerUnlocked&&<button className="sr72-inventory-trigger" type="button" aria-haspopup="dialog" onClick={()=>setExchangeOpen(true)}>{t('영역 조각 교환')} ›</button>}{!locked&&<button className="sr72-inventory-trigger" type="button" aria-haspopup="dialog" onClick={()=>setInventoryOpen(true)}>{t('보유 슬롯')} <b>{owned.reduce((n,e)=>n+(inventory[e.id]||0),0).toLocaleString(locale)}</b> ›</button>}</div>
  {outerUnlocked&&<>
   <FacilityQuickDialog open={exchangeOpen} onClose={()=>setExchangeOpen(false)} title={t('영역 조각 교환')} locale={locale}><div className="sr65-slot-exchange"><label>{t('받을 조각 수')} <input type="number" min="1" step="1" inputMode="numeric" value={exchangeCount} onChange={e=>setExchangeCount(e.target.value)}/></label><div>
    <button type="button" data-slot-exchange="toOuter" disabled={disabled||!valid||Math.floor(innerShards/3)<quantity} onClick={()=>onExchange('toOuter',quantity)}>{t('1번 {from}개 → 2번 {to}개').replace('{from}',valid?(quantity*3).toLocaleString(locale):'–').replace('{to}',valid?quantity.toLocaleString(locale):'–')}</button>
    <button type="button" data-slot-exchange="toInner" disabled={disabled||!valid||outerShards<quantity} onClick={()=>onExchange('toInner',quantity)}>{t('2번 {count}개 → 1번 {count}개').replaceAll('{count}',valid?quantity.toLocaleString(locale):'–')}</button>
   </div></div></FacilityQuickDialog></>}
  {!locked&&<><FacilityQuickDialog open={inventoryOpen} onClose={()=>setInventoryOpen(false)} title={t('보유 슬롯')} locale={locale}><small>{t('12칸 · 구간당 최소 2칸 · 영역당 최대 3구간')}</small>
  <div className="sr56-layout-cards">
   {owned.map(item=>{
    const {id,name,cells}=item, quantity=inventory[id];
    const grade=slotGrade(item),selectedCopy=copiesPicked[layer+':'+id]??(current[layer]===id?copies[layer]:0);
    const copy=Math.max(0,Math.min(quantity-1,selectedCopy)),key=slotCopyKey(id,copy),level=itemLevels[key]||0,cost=slotUpgradeCost(item,level);
    const active=current[layer]===id&&copies[layer]===copy;
    const pick=n=>setCopiesPicked(value=>({...value,[layer+':'+id]:Math.max(0,Math.min(quantity-1,n))}));
    return <article key={id} className="sr56-layout-card sr58-layout-card" data-slot-layout={id} data-equipped={active} style={{'--layout-ink':grade.color}}>
     <span className="sr56-plate-id">{t(grade.name)}</span><div className="sr66-layout-compare" data-layout-comparison>
      <div><small>{followerText('currentLayout',locale)}</small><SlotLayoutMap ids={current} layer={layer}/></div>
      <div><small>{followerText('newLayout',locale)}</small><SlotLayoutMap ids={[id,id]} layer={layer}/></div>
     </div>
     <strong>{t(name)}</strong><small>{cells.map(([,length])=>length).join(' + ')} / 12</small>
     {quantity>1&&<div className="sr58-slot-copies">
      <button type="button" onClick={()=>pick(copy-1)} disabled={copy<=0} aria-label={t('이전 슬롯 아이템')}>‹</button>
      <small>{copy+1}/{quantity}</small>
      <button type="button" onClick={()=>pick(copy+1)} disabled={copy+1>=quantity} aria-label={t('다음 슬롯 아이템')}>›</button>
     </div>}
     <b>Lv.{level} · ×{(1+level/10).toFixed(1)}</b>
     <button type="button" className="sr58-slot-equip" data-slot-equip disabled={disabled||active} onClick={()=>{setInventoryOpen(false);onEquip(layer,id,copy);}}>
      {t(active?'장착 중':'장착')}
     </button>
     <button type="button" className="sr58-slot-upgrade" data-slot-upgrade disabled={disabled||level>=10||gold<cost}
      onClick={()=>onUpgrade(id,copy,level,layer)}>{level>=10?t('최대 레벨'):<>{t('강화')} <span>◇ {cost.toLocaleString(locale)}</span></>}</button>
     {!active&&<button type="button" className="sr65-dismantle" data-slot-dismantle disabled={disabled}
      onClick={()=>{setInventoryOpen(false);onDismantle(id,layer,copy,quantity,level);}}>{t('슬롯 분해')}</button>}
    </article>;
   })}
  </div></FacilityQuickDialog></>}
  </>}
 </section>;
}
export default localized(SlotLayouts);
