import {FollowerBulkControls,FollowerBulkResult} from './FollowerBulkDrawV79.jsx';
import React,{useLayoutEffect,useRef,useState} from 'react';
import {localized,translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import {SLOT_GRADES,GACHA_COST,getSlotLayout,layoutArcs,slotLayoutColor,slotGrade,slotCopyKey,slotUpgradeCost} from './games/star-breaker/core/slotLayouts.js';
import './SlotLayoutsV56.css';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import useAndroidBack from './useAndroidBack.js';
import {slotInventoryPage} from './slotInventoryUiV85.js';

const TAU=2*Math.PI;
export function SlotLayoutMap({ids,layer=null,selected=null,numbered=false,faceOnly=false}){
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
      {!faceOnly&&<text x={120+r*Math.cos(angle)} y={114+r*Math.sin(angle)} textAnchor="middle" fill={numbered?'#fff':'#0a172b'} fontSize={numbered?'13':'14'} fontWeight="bold">{numbered?slot+1:length}</text>}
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
const areaNames={
 ko:['1번 슬롯','2번 슬롯'],en:['Area 1','Area 2'],ja:['エリア 1','エリア 2'],'zh-CN':['区域 1','区域 2'],
 es:['Área 1','Área 2'],fr:['Zone 1','Zone 2'],de:['Bereich 1','Bereich 2'],pt:['Área 1','Área 2'],
};
export function SlotAreaSelector({locale='ko',layer,onLayerChange,current=[],copies=[],levels,outerLevels,hideLevels=false}){
 const labels=hideLevels&&locale==='ko'?['1번 영역','2번 영역']:areaNames[locale]??areaNames.en;
 return <div className="sr57-ring-options sr85-ring-options" role="group" aria-label={translate('장착할 영역',locale)}>
  {labels.map((label,i)=><button key={i} type="button" data-ring-index={i} aria-pressed={i===layer} onClick={()=>onLayerChange(i)}>
   <strong>{label}</strong>
   {!hideLevels&&current[i]&&<small>Lv.{(i?outerLevels:levels)?.[slotCopyKey(current[i],copies[i])]||0}</small>}
  </button>)}
 </div>;
}
function SlotLayouts({locale,layer:controlledLayer,onLayerChange,current,copies,levels,stock,outerLevels,outerStock,innerShards,outerShards,gold,result,onEquip,onUpgrade,onDraw,onExchange,onDismantle,disabled,drawCost=GACHA_COST}){
 const [localLayer,setLayer]=useState(0),[ringBatches,setRingBatches]=useState([1,1]),[inventoryOpen,setInventoryOpen]=useState(false),[detail,setDetail]=useState(null),[page,setPage]=useState(0),[exchangeOpen,setExchangeOpen]=useState(false),[exchangeCount,setExchangeCount]=useState(1),[grade,setGrade]=useState(null);
 const layer=controlledLayer??localLayer;
 const pane=useRef(null),positions=useRef(new Map());
 const inventory=(layer?outerStock:stock)||{}, itemLevels=(layer?outerLevels:levels)||{};
 const sheet=slotInventoryPage(inventory,page,grade),inventoryTotal=slotInventoryPage(inventory).total;
 const drawn=result?.[layer], balance=layer?outerShards:innerShards,batch=ringBatches[layer],totalCost=batch*drawCost;
 const t=key=>translate(key,locale), count=n=>n.toLocaleString(locale), quantity=Number(exchangeCount), valid=Number.isSafeInteger(quantity)&&quantity>=1;
 const detailItem=detail?.layer===layer&&detail.copy<inventory[detail.id]?getSlotLayout(detail.id):null;
 const closeInventory=()=>{
  if(pane.current)positions.current.set(layer+':'+grade+':'+sheet.index,pane.current.closest('.sr72-quick-pane').scrollTop);
  setDetail(null);setInventoryOpen(false);
 };
 useAndroidBack(49,()=>{
  if(!detailItem||!inventoryOpen)return false;
  setDetail(null);return true;
 });
 useLayoutEffect(()=>{
  if(inventoryOpen&&pane.current)pane.current.closest('.sr72-quick-pane').scrollTop=positions.current.get(layer+':'+grade+':'+sheet.index)??0;
 },[inventoryOpen,layer,grade,sheet.index]);
 const chooseLayer=i=>{closeInventory();setExchangeOpen(false);setPage(0);setLayer(i);onLayerChange?.(i);};
 const flipPage=delta=>{
  if(pane.current)positions.current.set(layer+':'+grade+':'+sheet.index,pane.current.closest('.sr72-quick-pane').scrollTop);
  setPage(sheet.index+delta);
 };
 const activeCopy=(id,copy)=>current[layer]===id&&copies[layer]===copy;
 const openDetail=({item,copy})=>setDetail({layer,id:item.id,copy});
 return <section className="sr56-slot-menu sr85-slot-menu" aria-label={t('부하 슬롯')}>
  {controlledLayer==null&&<SlotAreaSelector {...{locale,layer,current,copies,levels,outerLevels}} onLayerChange={chooseLayer}/>}
  <div className="sr72-slot-actions"><button className="sr72-inventory-trigger" type="button" aria-haspopup="dialog" onClick={()=>setExchangeOpen(true)}>{t('영역 조각 교환')} ›</button><button className="sr72-inventory-trigger" type="button" aria-haspopup="dialog" onClick={()=>setInventoryOpen(true)}>{t('보유 슬롯')} <b>{count(sheet.total)}</b> ›</button></div>
  <FollowerBulkResult ids={drawn} locale={locale} renderItem={id=>{const item=getSlotLayout(id),grade=slotGrade(item);return <><strong style={{color:grade.color}}>{t(item.name)}</strong><small>{t(grade.name)}</small></>;}}/>
  <div className="sr56-slot-intro sr85-slot-draw" data-shard-ring={layer}>
   <div><strong>{t(layer?'2번 슬롯 조각':'1번 슬롯 조각')}</strong><b>{count(balance)} / {count(totalCost)}</b></div>
   <div className="sr85-slot-draw-controls">
    <FollowerBulkControls locale={locale} balance={balance} price={drawCost} count={batch} onCount={n=>setRingBatches(values=>values.map((v,i)=>i===layer?n:v))} disabled={disabled}/>
    <button type="button" data-slot-draw disabled={disabled||balance<totalCost} onClick={()=>onDraw(layer,batch)}>{t('부하 슬롯 뽑기 · 조각 {count}개').replace('{count}',count(totalCost))}</button>
   </div>
  </div>
  <FacilityQuickDialog open={exchangeOpen} onClose={()=>setExchangeOpen(false)} title={t('영역 조각 교환')} locale={locale}><div className="sr65-slot-exchange"><label>{t('받을 조각 수')} <input type="number" min="1" step="1" inputMode="numeric" value={exchangeCount} onChange={e=>setExchangeCount(e.target.value)}/></label><div>
    <button type="button" data-slot-exchange="toOuter" disabled={disabled||!valid||Math.floor(innerShards/3)<quantity} onClick={()=>onExchange('toOuter',quantity)}>{t('1번 {from}개 → 2번 {to}개').replace('{from}',valid?count(quantity*3):'–').replace('{to}',valid?count(quantity):'–')}</button>
    <button type="button" data-slot-exchange="toInner" disabled={disabled||!valid||outerShards<quantity} onClick={()=>onExchange('toInner',quantity)}>{t('2번 {count}개 → 1번 {count}개').replaceAll('{count}',valid?count(quantity):'–')}</button>
   </div></div></FacilityQuickDialog>
  <FacilityQuickDialog open={inventoryOpen} onClose={closeInventory} title={t('보유 슬롯')+' · '+count(inventoryTotal)} locale={locale}>
   <div ref={pane}>
    <div className="sr93-grade-filters" role="group" aria-label={t('등급')}>
     {[[null,'전체'],...Object.entries(SLOT_GRADES).map(([id,v])=>[Number(id),v.name])].map(([id,name])=><button key={name} type="button" aria-pressed={grade===id} onClick={()=>{setGrade(id);setPage(0);}}>{t(name)}</button>)}
    </div>
    {!sheet.total&&<p className="sr93-slot-empty">{t('보유 슬롯')} · 0</p>}
    {sheet.pages>1&&<div className="sr72-pager"><button type="button" disabled={sheet.index===0} onClick={()=>flipPage(-1)} aria-label={t('이전')}>‹</button><span>{sheet.index+1} / {sheet.pages}</span><button type="button" disabled={sheet.index+1===sheet.pages} onClick={()=>flipPage(1)} aria-label={t('다음')}>›</button></div>}
    <div className="sr85-slot-copy-grid">
    {sheet.copies.map(entry=>{
     const {item,copy,key}=entry,{id,name}=item,grade=slotGrade(item),active=activeCopy(id,copy),level=itemLevels[key]||0;
     return <button type="button" key={key} className="sr85-slot-copy" data-slot-layout={id} data-slot-copy={copy} data-equipped={active||undefined}
      style={{'--layout-ink':grade.color}} aria-label={t(grade.name)+' · '+t(name)+' · #'+(copy+1)+' · Lv.'+level+(active?' · '+t('장착 중'):'')}
      aria-haspopup="dialog" onClick={()=>openDetail(entry)}><SlotLayoutMap ids={[id,id]} layer={layer} faceOnly/><small>{t(grade.name)}</small></button>;
    })}
    </div>
   </div>
  </FacilityQuickDialog>
  {detailItem&&(()=>{
   const {id,name,cells}=detailItem,{copy}=detail,grade=slotGrade(detailItem),level=itemLevels[slotCopyKey(id,copy)]||0,cost=slotUpgradeCost(detailItem,level),active=activeCopy(id,copy);
   return <FacilityQuickDialog open={inventoryOpen} onClose={()=>setDetail(null)} title={t(name)+' · #'+(copy+1)} locale={locale}>
    <article className="sr56-layout-card sr58-layout-card sr85-slot-detail" data-slot-detail={slotCopyKey(id,copy)} data-equipped={active} style={{'--layout-ink':grade.color}}>
     <span className="sr56-plate-id">{t(grade.name)}</span><div className="sr66-layout-compare" data-layout-comparison>
      <div><small>{followerText('currentLayout',locale)}</small><SlotLayoutMap ids={current} layer={layer}/></div>
      <div><small>{followerText('newLayout',locale)}</small><SlotLayoutMap ids={[id,id]} layer={layer}/></div>
     </div>
     <small>{cells.map(([,length])=>length).join(' + ')} / 12</small><b>Lv.{level} · ×{(1+level/10).toFixed(1)}</b>
     <button type="button" className="sr58-slot-equip" data-slot-equip disabled={disabled||active}
      onClick={()=>{closeInventory();onEquip(layer,id,copy);}}>{t(active?'장착 중':'장착')}</button>
     <button type="button" className="sr58-slot-upgrade" data-slot-upgrade disabled={disabled||level>=10||gold<cost}
      onClick={()=>onUpgrade(id,copy,level,layer)}>{level>=10?t('최대 레벨'):<>{t('강화')} <span>◇ {count(cost)}</span></>}</button>
     {!active&&<button type="button" className="sr65-dismantle" data-slot-dismantle disabled={disabled}
      onClick={()=>{closeInventory();onDismantle(id,layer,copy,inventory[id],level);}}>{t('슬롯 분해')}</button>}
    </article>
   </FacilityQuickDialog>;
  })()}
 </section>;
}
export default localized(SlotLayouts);
