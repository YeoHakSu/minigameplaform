import {FollowerBulkControls,FollowerBulkResult} from './FollowerBulkDrawV79.jsx';
import React,{useLayoutEffect,useRef,useState} from 'react';
import {localized,translate} from './i18n.jsx';
import {SLOT_GRADES,GACHA_COST,getSlotLayout,layoutArcs,slotLayoutColor,slotGrade,slotCopyKey,slotCoverage} from './games/star-breaker/core/slotLayouts.js';
import './SlotLayoutsV56.css';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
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
const extraCopy = {
 ko:['장착 슬롯','잠금','잠금 해제','빈칸','사용 {used}/12칸 · 빈칸 {free}칸','부하 구역 {count}개 · {parts}칸'],
 en:['Equipped slots','Lock','Unlock','Empty','{used}/12 cells used · {free} free','{count} follower sectors · {parts} cells'],
 ja:['装着中のスロット','ロック','ロック解除','空き','使用 {used}/12 マス · 空き {free}','部下エリア {count} 個 · {parts} マス'],
 'zh-CN':['已装备栏位','锁定','解锁','空位','已用 {used}/12 格 · 空 {free} 格','部下区域 {count} 个 · {parts} 格'],
 es:['Ranuras equipadas','Bloquear','Desbloquear','Vacío','{used}/12 celdas · {free} libres','{count} sectores · {parts} celdas'],
 fr:['Emplacements équipés','Verrouiller','Déverrouiller','Vide','{used}/12 cases · {free} libres','{count} secteurs · {parts} cases'],
 de:['Ausgerüstete Slots','Sperren','Entsperren','Leer','{used}/12 Zellen · {free} frei','{count} Sektoren · {parts} Zellen'],
 pt:['Espaços equipados','Bloquear','Desbloquear','Vazio','{used}/12 células · {free} livres','{count} setores · {parts} células'],
};
function LockGlyph(){return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6"/><path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.6"/></svg>;}
function SlotLayouts({open=false,onClose,locale='ko',layer:controlledLayer,onLayerChange,current=[],copies=[],levels,stock,outerLevels,outerStock,locks,outerLocks,innerShards=0,outerShards=0,result,onEquip,equipDisplaces,onToggleLock,onDraw,onExchange,disabled,drawCost=GACHA_COST}){
 const [localLayer,setLayer]=useState(0),[ringBatches,setRingBatches]=useState([1,1]),[detail,setDetail]=useState(null),[page,setPage]=useState(0),[exchangeOpen,setExchangeOpen]=useState(false),[exchangeCount,setExchangeCount]=useState(1),[grade,setGrade]=useState(null),[confirmEquip,setConfirmEquip]=useState(false);
 const layer=controlledLayer??localLayer,inventory=(layer?outerStock:stock)||{};
 const listRef=useRef(null),headingRef=useRef(null),rememberFocus=useRef(null),returnToList=useRef(false);
 const t=key=>translate(key,locale),count=n=>(Number(n)||0).toLocaleString(locale);
 const area=locale==='ko'?['1번 영역','2번 영역']:areaNames[locale]??areaNames.en;
 const [equippedText,lockText,unlockText,emptyText,coverageText,sectorsText]=extraCopy[locale]??extraCopy.en;
 const pinned=[0,1].map(i=>({item:current[i]?getSlotLayout(current[i]):null,copy:copies[i]??0}));
 const active=pinned[layer]??{};
 const omit=active.item?{id:active.item.id,copy:active.copy}:null;
 const sheet=slotInventoryPage(inventory,page,grade,omit);
 const drawn=result?.[layer], balance=layer?outerShards:innerShards,batch=ringBatches[layer],totalCost=batch*drawCost;
 const quantity=Number(exchangeCount),valid=Number.isSafeInteger(quantity)&&quantity>=1;
 const isLocked=(i,id,copy)=>Boolean((i?outerLocks:locks)?.[slotCopyKey(id,copy)]);
 const detailStock=detail?.layer?outerStock:stock;
 const detailItem=detail&&detail.copy<(detailStock?.[detail.id]??0)?getSlotLayout(detail.id):null;
 const detailKey=detailItem?slotCopyKey(detail.id,detail.copy):null;
 const detailGrade=detailItem&&slotGrade(detailItem);
 const detailLevel=detailKey?((detail.layer?outerLevels:levels)?.[detailKey]||0):0;
 const detailEquipped=detailItem&&pinned[detail.layer].item?.id===detail.id&&pinned[detail.layer].copy===detail.copy;
 const detailLocked=detailItem&&isLocked(detail.layer,detail.id,detail.copy);
 const listOpen=!(detailItem||exchangeOpen);
 const viewDetail=(event,layer,item,copy)=>{rememberFocus.current=event.currentTarget;setDetail({layer,id:item.id,copy});};
 const back=()=>{setConfirmEquip(false);if(detail||exchangeOpen)returnToList.current=true;setDetail(null);setExchangeOpen(false);};
 const close=()=>{setConfirmEquip(false);setDetail(null);setExchangeOpen(false);onClose?.();};
 const goBack=()=>{if(confirmEquip)setConfirmEquip(false);else if(!listOpen)back();else close();};
 const equip=()=>{onEquip(detail.layer,detail.id,detail.copy);back();};
 useLayoutEffect(()=>{if(open&&!listOpen)headingRef.current?.focus({preventScroll:true});
  if(open&&listOpen&&returnToList.current){returnToList.current=false;
   const focus=rememberFocus.current;
   if(focus?.isConnected)focus.focus({preventScroll:true});else listRef.current?.focus({preventScroll:true});
  }
 },[open,listOpen]);
 const chooseLayer=i=>{if(i===layer)return;setLayer(i);onLayerChange?.(i);setPage(0);if(listRef.current)listRef.current.scrollTop=0;};
 const selectGrade=key=>{setGrade(key);setPage(0);if(listRef.current)listRef.current.scrollTop=0;};
 const flipPage=delta=>{setPage(sheet.index+delta);if(listRef.current)listRef.current.scrollTop=0;};
 const title=detailItem?t(detailItem.name):exchangeOpen?t('영역 조각 교환'):t('부하 슬롯');
 return <FacilityQuickDialog open={open} onClose={goBack} title={title} locale={locale}>
  <section className="sr94-slot-window sr85-slot-menu" data-slot-window hidden={!listOpen} aria-label={t('보유 슬롯')}>
   <div className="sr94-slot-equipped" role="group" aria-label={equippedText}>
    {pinned.map(({item,copy},i)=><button type="button" key={i} data-slot-pinned={i+1}
     aria-haspopup={item?'dialog':undefined} data-slot-locked={item&&isLocked(i,item.id,copy)||undefined} data-empty={!item||undefined} onClick={e=>item?viewDetail(e,i,item,copy):chooseLayer(i)}>
      {item&&<SlotLayoutMap ids={[item.id,item.id]} layer={i} faceOnly/>}
      <span><b>{area[i]}</b><small>{item?t(item.name):emptyText}</small></span>
      {item&&isLocked(i,item.id,copy)&&<LockGlyph/>}
    </button>)}
   </div>
   <div className="sr94-slot-tools">
    <SlotAreaSelector hideLevels {...{locale,layer,current,copies,levels,outerLevels}} onLayerChange={chooseLayer}/>
    {onExchange&&<button type="button" className="sr72-inventory-trigger" onClick={e=>{rememberFocus.current=e.currentTarget;setExchangeOpen(true);}}>{t('영역 조각 교환')}</button>}
   </div>
   <div className="sr94-slot-list" ref={listRef} tabIndex={-1} aria-label={t('보유 슬롯')}>
    <div className="sr93-grade-filters" role="group" aria-label={t('등급')}>
     {[[null,'전체'],...Object.entries(SLOT_GRADES).map(([id,v])=>[Number(id),v.name])].map(([id,name])=><button key={name} type="button" aria-pressed={grade===id} onClick={()=>selectGrade(id)}>{t(name)}</button>)}
    </div>
    <FollowerBulkResult ids={drawn} locale={locale} renderItem={id=>{const item=getSlotLayout(id),g=slotGrade(item);return g?<><strong style={{color:g.color}}>{t(item.name)}</strong><small>{t(g.name)}</small></>:null;}}/>
    <small className="sr94-slot-count">{t('보유 슬롯')} · {count(sheet.total)}</small>
    {sheet.pages>1&&<div className="sr72-pager"><button type="button" disabled={sheet.index===0} onClick={()=>flipPage(-1)} aria-label={t('이전')}>‹</button><span>{sheet.index+1} / {sheet.pages}</span><button type="button" disabled={sheet.index+1===sheet.pages} onClick={()=>flipPage(1)} aria-label={t('다음')}>›</button></div>}
    <div className="sr85-slot-copy-grid">
     {sheet.copies.map(({item,copy,key})=>{
      const {id,name}=item,g=slotGrade(item),locked=isLocked(layer,id,copy);
      return <button type="button" key={key} className="sr85-slot-copy" data-slot-layout={id} data-slot-copy={copy} data-slot-locked={locked||undefined}
       style={{'--layout-ink':g.color}} aria-label={t(g.name)+' · '+t(name)+' · #'+(copy+1)+(locked?' · '+lockText:'')}
       aria-haspopup="dialog" onClick={e=>viewDetail(e,layer,item,copy)}>
        <SlotLayoutMap ids={[id,id]} layer={layer} faceOnly/><small>{t(g.name)}</small>{locked&&<LockGlyph/>}
      </button>;
     })}
    </div>
   </div>
   <div className="sr56-slot-intro sr85-slot-draw sr94-slot-draw" data-shard-ring={layer}>
    <div><strong>{t(layer?'2번 슬롯 조각':'1번 슬롯 조각')}</strong><b>{count(balance)} / {count(totalCost)}</b></div>
    <div className="sr85-slot-draw-controls">
     <FollowerBulkControls locale={locale} balance={balance} price={drawCost} count={batch} onCount={n=>setRingBatches(values=>values.map((v,i)=>i===layer?n:v))} disabled={disabled}/>
     <button type="button" data-slot-draw disabled={disabled||balance<totalCost} onClick={()=>onDraw(layer,batch)}>{t('부하 슬롯 뽑기 · 조각 {count}개').replace('{count}',count(totalCost))}</button>
    </div>
   </div>
  </section>
  {exchangeOpen&&<div className="sr65-slot-exchange" data-slot-exchange-view ref={headingRef} tabIndex={-1}><label>{t('받을 조각 수')} <input type="number" min="1" step="1" inputMode="numeric" value={exchangeCount} onChange={e=>setExchangeCount(e.target.value)}/></label><div>
   <button type="button" data-slot-exchange="toOuter" disabled={disabled||!valid||Math.floor(innerShards/3)<quantity} onClick={()=>onExchange('toOuter',quantity)}>{t('1번 {from}개 → 2번 {to}개').replace('{from}',valid?count(quantity*3):'–').replace('{to}',valid?count(quantity):'–')}</button>
   <button type="button" data-slot-exchange="toInner" disabled={disabled||!valid||outerShards<quantity} onClick={()=>onExchange('toInner',quantity)}>{t('2번 {count}개 → 1번 {count}개').replaceAll('{count}',valid?count(quantity):'–')}</button>
  </div></div>}
  {detailItem&&<article className="sr56-layout-card sr58-layout-card sr94-slot-detail" data-slot-detail={detailKey} data-equipped={Boolean(detailEquipped)} style={{'--layout-ink':detailGrade.color}}>
   <div className="sr94-slot-diagram">
    <SlotLayoutMap ids={[detail.id,detail.id]} layer={detail.layer}/>
    <div ref={headingRef} tabIndex={-1} className="sr94-slot-description">
     <span className="sr56-plate-id">{t(detailGrade.name)}</span>
     <b>{area[detail.layer]}{detailEquipped?' · '+t('장착 중'):''}</b>
     <small>{coverageText.replace('{used}',slotCoverage(detailItem)).replace('{free}',12-slotCoverage(detailItem))}</small>
     <small>{sectorsText.replace('{count}',detailItem.cells.length).replace('{parts}',detailItem.cells.map(([,n])=>n).join(' / '))}</small>
     {detailLevel>0&&<small>Lv.{detailLevel} · ×{(1+detailLevel/10).toFixed(1)}</small>}
    </div>
   </div>
   {confirmEquip?<div className="sr94-slot-confirm" role="group" aria-label={t('부하 슬롯 교체')}>
    <p role="status">{t('이 슬롯에 들어가지 않는 부하는 보유 목록으로 돌아갑니다.')}</p>
    <button type="button" onClick={()=>setConfirmEquip(false)}>{t('취소')}</button>
    <button type="button" data-slot-equip-confirm disabled={disabled} onClick={equip}>{t('교체')}</button>
   </div>:<div className="sr94-slot-detail-actions">
    <button type="button" className="sr58-slot-equip" data-slot-equip disabled={disabled||detailEquipped}
     onClick={()=>{if(equipDisplaces?.(detail.layer,detail.id,detail.copy))setConfirmEquip(true);else equip();}}>{t(detailEquipped?'장착 중':'장착')}</button>
    <button type="button" data-slot-lock aria-pressed={detailLocked} disabled={disabled||!onToggleLock} onClick={()=>onToggleLock?.(detail.id,detail.copy,detail.layer,!detailLocked)}><LockGlyph/>{detailLocked?unlockText:lockText}</button>
    <button type="button" data-slot-detail-close onClick={back}>{t('닫기')}</button>
   </div>}
  </article>}
 </FacilityQuickDialog>;
}
export default localized(SlotLayouts);
