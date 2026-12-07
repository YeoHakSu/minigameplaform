import useAndroidBack from './useAndroidBack.js';
import {localized,translate} from './i18n.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {GACHA_COST,PARTS,PART_OPTIONS,normalizeGrowth,drawParts,equipPart,sellPart,lowQualityEquipmentIds,sellLowQualityEquipment,relicLabEffects,equipmentOptions,equipmentAscensionPreview,ascendEquipment,equipmentDrawProgress} from './games/star-breaker/core/growthV31.js';
import {availableEquipmentDraws,createEquipmentDrawLoop,sortEquipmentEntries} from './equipmentDrawV50.js';
import EquipmentPartArt,{equipmentPartColor} from './EquipmentPartArtV69.jsx';
import FacilityIconV51 from './FacilityIconV51.jsx';
import './EquipmentStorageV50.css';
import {GEAR_RESULT_PAGE_SIZE,gearMetric,gearOptionChanges,gearResultOptions,gearResultText} from './equipmentResultsV66.js';
import {equipmentAscensionText} from './equipmentAscensionTextV61.js';

const options=Object.fromEntries(PART_OPTIONS.map(v=>[v[0],v]));
const fmt=(n,locale)=>new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:3}).format(n/100);
const partHue=id=>({'--part-accent':equipmentPartColor(id)});
const SettingsPic=()=><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-6 1v4"/></svg>;
const langs=['ko','en','ja','zh-CN','es','fr','de','pt'];
const saleLabels=[
 ['기존 장비 자동 판매','Auto-sell existing equipment','所持装備の自動売却','自动出售已有装备','Venta automática de equipo','Vente automatique','Vorhandene Ausrüstung verkaufen','Venda automática de equipamentos'],
 ['판매하고 뽑기','Sell and draw','売却して抽選','出售并抽取','Vender y extraer','Vendre et tirer','Verkaufen und ziehen','Vender e sortear'],
 ['판매 대상이 바뀌었습니다. 수량을 다시 확인하세요.','Items to sell have changed. Review the new count.','売却対象が変わりました。件数を確認してください。','待出售物品已变化，请确认新数量。','La lista de venta cambió. Revisa la cantidad.','La liste a changé. Vérifiez la quantité.','Die Verkaufsliste hat sich geändert. Prüfe die Anzahl.','A lista de venda mudou. Confira a quantidade.'],
];
const saleText=(key,locale,n='')=>saleLabels[key][Math.max(0,langs.indexOf(locale))].replace('{n}',n);
const ownedLabel=['보유 {n}개','{n} owned','所持 {n}個','持有 {n} 件','{n} en posesión','{n} en stock','Bestand: {n}','{n} em estoque'];
const emptyMountedLabel=['미장착','Empty','未装着','未装备','Sin equipar','Vide','Nicht ausgerüstet','Não equipado'];
const mountedLabel=['장착 중','Equipped','装着中','已装备','Equipado','Équipé','Ausgerüstet','Equipado'];
const gearText=(words,locale)=>words[Math.max(0,langs.indexOf(locale))];
function EquipmentCard({item,slot,locale,owned=false,equipped=false,sold=false,selected,onClick,soldLabel}){
 const opts=owned?equipmentOptions(item):gearResultOptions(item);
 const first=opts[0];
 const metric=first?gearMetric(first,locale):null;
 const [partId,partName]=PARTS[slot];
 const [second]=opts.slice(1);
 const option=opt=>translate(options[opt.key][1],locale);
 const title=opts.map(opt=>option(opt)+' '+gearMetric(opt,locale).number).join(' · ');
 return <button type="button" className={'sr66-gear-result'+(owned?' sr77-gear-owned-card':'')}
  style={partHue(partId)} data-sold={sold} data-equipped={owned?equipped:undefined} data-option={item.key}
  aria-pressed={selected} title={title} onClick={onClick}>
  <span className="sr66-gear-result-part"><EquipmentPartArt part={partId}/>{translate(partName,locale)}</span>
  {first&&<><span className="sr66-gear-result-name">{option(first)}</span>
   <strong className="sr66-gear-result-number">{metric.number}{first.key==='freeze'&&<small>{metric.label}</small>}</strong>
   <small className="sr66-gear-result-context">{metric.extra||metric.label}</small></>}
  {second&&<small className="sr77-gear-secondary" title={option(second)+' '+gearMetric(second,locale).number}>{option(second)} <strong>{gearMetric(second,locale).number}</strong></small>}
  <small className="sr66-gear-result-quality">{sold?soldLabel+' · ':''}{translate('품질',locale)} {fmt(item.quality,locale)}</small>
  {owned&&equipped&&<small className="sr77-gear-equipped">{gearText(mountedLabel,locale)}</small>}
 </button>;
}
function DrawCrate({reveal,lap}){
 return <span className="sr59-draw-crate" aria-hidden="true">
   <svg viewBox="0 0 32 32" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path className="sr59-crate-charge" d="M16 2v5M8 4l3 4M24 4l-3 4"/>
    <path className="sr59-crate-body" d="M5 16h22v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM13 19h6v4h-6z"/>
    <path key={reveal?.at??'idle'} className="sr59-crate-lid" d="M4 16v-3l3-3h18l3 3v3z"/>
   </svg>
   {lap?.phase==='drawing'&&<svg className="sr74-draw-ring" viewBox="0 0 40 40" key={lap.due} style={{'--draw-lap':lap.delay+'ms'}}><rect className="sr74-draw-ring-track" x="2" y="2" width="36" height="36" rx="8" pathLength="100"/><rect className="sr74-draw-ring-progress" x="2" y="2" width="36" height="36" rx="8" pathLength="100"/><rect className="sr74-draw-ring-light" x="2" y="2" width="36" height="36" rx="8" pathLength="100"/></svg>}
   {reveal?.icon&&<span className="sr59-equipment-pop" key={reveal.at}><EquipmentPartArt part={reveal.icon}/></span>}
 </span>;
}
function PartsV47({locale='ko',value,onChange,now}){
 const p=normalizeGrowth(value.growth,now),lab=relicLabEffects(p.relicLab);
 const [slot,setSlot]=useState(0),[details,setDetails]=useState(false),[liveResult,setLiveResult]=useState(null),[finalReveal,setFinalReveal]=useState(false),[resultPage,setResultPage]=useState(0),[resultSelected,setResultSelected]=useState(null),[resultDetails,setResultDetails]=useState(null),[detailsTab,setDetailsTab]=useState('sale'),[sort,setSort]=useState('quality'),[inventoryPage,setInventoryPage]=useState(0),[due,setDue]=useState(null),[reveal,setReveal]=useState(null),[salePreview,setSalePreview]=useState(null),[previewChanged,setPreviewChanged]=useState(false),[gearDecision,setGearDecision]=useState(null);
 const latest=useRef(null),loop=useRef(null),dialog=useRef(null),detailsButton=useRef(null),saleDialog=useRef(null),drawButton=useRef(null),pane=useRef(null),gearDialog=useRef(null),gearAction=useRef(null),resultDialog=useRef(null),resultTrigger=useRef(null);
 latest.current={value,onChange};
 function saveGrowth(growth){
  const current=latest.current,next={...current.value,growth};
  latest.current={...current,value:next};
  current.onChange(next);
 }
 if(!loop.current)loop.current=createEquipmentDrawLoop({
  batchDelay(){const at=Date.now(),current=normalizeGrowth(latest.current.value.growth,at);return Math.max(relicLabEffects(current.relicLab).duration,current.partDrawUntil-at);},
  finishDelay:3000,
  onDue(next,cycle){setDue(next===null?null:{due:next,...cycle});if(next===null){setLiveResult(null);setFinalReveal(false);setResultDetails(null);setResultSelected(null);setResultPage(0);}},
  onBatch(at){
   const current=normalizeGrowth(latest.current.value.growth,at);
   if(current.relicTickets<GACHA_COST)return false;
   const next=drawParts(current,relicLabEffects(current.relicLab).batch,at);
   if(!next.lastPartDraw?.count)return false;
   const oldIds=new Set(current.partInventory.flatMap(items=>items.map(item=>item.id)));
   const retained=next.partInventory.flatMap((items,slot)=>items.filter(item=>!oldIds.has(item.id)).map(item=>({item,slot})));
   const novel=retained.find(({item})=>!current.partDiscoveries.includes(item.key)),shown=novel||retained[0];
   setReveal({at,icon:shown?PARTS[shown.slot][0]:null,novel:!!novel});
   setFinalReveal(next.relicTickets<GACHA_COST);setLiveResult(next.lastPartDraw);setResultPage(0);setResultSelected(null);
   saveGrowth(next);
   return next.relicTickets>=GACHA_COST;
  }
 });
 useEffect(()=>()=>loop.current.stop(false),[]);
 const running=due!==null;
 useEffect(()=>{
  if(!reveal)return;
  const timer=setTimeout(()=>setReveal(null),620);
  return ()=>clearTimeout(timer);
 },[reveal]);
 useEffect(()=>{
  const node=dialog.current;
  if(details&&node&&!node.open)node.showModal?.();
  if(!details&&node?.open)node.close();
 },[details]);
 useEffect(()=>{const node=resultDialog.current;if(resultDetails&&node&&!node.open)node.showModal();if(!resultDetails&&node?.open)node.close();},[resultDetails]);
 const closeResult=()=>{resultDialog.current?.close();setResultDetails(null);if(resultTrigger.current?.isConnected)resultTrigger.current.focus();else drawButton.current?.focus();};
 const closeDetails=()=>{dialog.current?.close();setDetails(false);detailsButton.current?.focus();};
 useEffect(()=>{const node=saleDialog.current;if(salePreview&&node&&!node.open)node.showModal();if(!salePreview&&node?.open)node.close();},[salePreview]);
 useEffect(()=>{if(pane.current)pane.current.scrollTop=0;},[slot,sort,running]);
 useEffect(()=>{const node=gearDialog.current;if(gearDecision&&node&&!node.open)node.showModal();if(!gearDecision&&node?.open)node.close();},[gearDecision]);
 const closeGear=()=>{gearDialog.current?.close();setGearDecision(null);if(gearAction.current?.isConnected&&!gearAction.current.disabled)gearAction.current.focus();else pane.current?.focus();};
 useAndroidBack(40,()=>{
  if(gearDecision){closeGear();return true;}
  if(salePreview){setSalePreview(null);return true;}
  if(resultDetails){closeResult();return true;}
  if(details){closeDetails();return true;}
  return false;
 });
 const gearItem=gearDecision?p.partInventory[gearDecision.slot].find(it=>it.id===gearDecision.id):null;
 const gearPreview=gearDecision?.action==='ascend'?equipmentAscensionPreview(gearItem):null;
 const confirmGear=()=>{
  const current=normalizeGrowth(latest.current.value.growth);
  if(!gearDecision)return;
  const {id,slot:target,stars,action}=gearDecision;
  const growth=action==='ascend'?ascendEquipment(current,target,id,stars):sellPart(current,target,id);
  if(growth.coins!==current.coins||growth.partRecycled!==current.partRecycled)saveGrowth(growth);
  closeGear();
 };

 const closeSale=()=>{saleDialog.current?.close();setSalePreview(null);setPreviewChanged(false);drawButton.current?.focus();};
 const requestDraw=()=>{
  if(loop.current.isRunning()){loop.current.stop();setReveal(null);return;}
  const current=normalizeGrowth(latest.current.value.growth);
  if(current.relicTickets<GACHA_COST)return;
  const ids=lowQualityEquipmentIds(current);
  if(ids.length){setPreviewChanged(false);setSalePreview(ids);}else loop.current.start();
 };
 const confirmSale=()=>{
  const current=normalizeGrowth(latest.current.value.growth),ids=lowQualityEquipmentIds(current);
  if(current.relicTickets<GACHA_COST){closeSale();return;}
  const preview=new Set(salePreview);
  if(ids.length!==preview.size||ids.some(id=>!preview.has(id))){setPreviewChanged(true);setSalePreview(ids);return;}
  const result=sellLowQualityEquipment(current,ids);
  if(result.sold)saveGrowth(result.growth);
  closeSale();loop.current.start();
 };
 const amount=new Intl.NumberFormat(locale);
 const format=n=>amount.format(n);
 const resultText=(key,n='')=>gearResultText(key,locale).replace('{n}',n);
 const ascText=(key,n)=>equipmentAscensionText(key,locale,n);
 const optionLabels=items=>items.map(opt=>translate(options[opt.key][1],locale)+' '+gearMetric(opt,locale).number).join(' · ');
 const optionChangeRows=(before,after)=>gearOptionChanges(before,after).map(({before:previous,after:next})=>{
  const metric=gearMetric(next,locale);
  return <span className="sr69-gear-change" key={next.key}>
   <span>{translate(options[next.key][1],locale)}</span>
   {previous?<span>{previous.value===next.value?<>{metric.number} <i>{ascText('kept')}</i></>:<>{gearMetric(previous,locale).number} → <b>{metric.number}</b></>}</span>:<span><i>{ascText('added')}</i> <b>{metric.number}</b></span>}
  </span>;
 });

 const result=liveResult,active=p.partEquipped[slot],inventoryCount=p.partInventory.reduce((n,items)=>n+items.length,0);
 const entries=sortEquipmentEntries(p.partInventory[slot],active,sort,(a,b)=>translate(options[a.key][1],locale).localeCompare(translate(options[b.key][1],locale),locale));
 const entryPageSize=GEAR_RESULT_PAGE_SIZE,entryPages=Math.max(1,Math.ceil(entries.length/entryPageSize)),shownEntryPage=Math.min(inventoryPage,entryPages-1);
 const mounted=PARTS.flatMap((part,i)=>{const item=p.partInventory[i].find(x=>x.id===p.partEquipped[i]);return item?[{part,item,i}]:[];});
 const mountedParts=new Map(mounted.map(({i,item})=>[i,item]));
 const batch=availableEquipmentDraws(p.relicTickets,lab.batch),drawProgress=equipmentDrawProgress(p);
 const latestItems=result?.count?result.items?.filter(it=>PARTS[it.slot]&&options[it.key])||[]:[];
 const totalPages=Math.max(1,Math.ceil(latestItems.length/GEAR_RESULT_PAGE_SIZE)),shownPage=Math.min(resultPage,totalPages-1);
 const rollSold=item=>item.sold===true||!!item.id&&!p.partInventory[item.slot].some(gear=>gear.id===item.id);
 const selectedLatest=resultSelected==null?null:latestItems[resultSelected];
 const detailCurrent=resultDetails?p.partInventory[resultDetails.slot].find(item=>item.id===p.partEquipped[resultDetails.slot]):null;
 const detailOwned=resultDetails?.owned?p.partInventory[resultDetails.slot].find(it=>it.id===resultDetails.id):null;
 const detailNext=equipmentAscensionPreview(detailOwned);
 const activateDetail=()=>{if(!detailOwned)return;const target=resultDetails.slot,at=Date.now(),current=normalizeGrowth(latest.current.value.growth,at);saveGrowth(equipPart(current,target,current.partEquipped[target]===detailOwned.id?null:detailOwned.id,at,{drawing:loop.current.isRunning()}));};
 const detailAction=action=>{
  if(!detailOwned)return;
  if(action==='sell'&&!detailOwned.stars){saveGrowth(sellPart(normalizeGrowth(latest.current.value.growth),resultDetails.slot,detailOwned.id));closeResult();return;}
  const {slot:target}=resultDetails;
  closeResult();gearAction.current=resultTrigger.current;
  setGearDecision({id:detailOwned.id,slot:target,action,stars:detailOwned.stars+1});
 };
 const resultOptions=(item,legacy=false)=>{
  const opts=legacy?gearResultOptions(item):equipmentOptions(item);
  return opts.map(opt=>{const metric=gearMetric(opt,locale);return <div key={opt.key} className="sr66-gear-effect"><b>{translate(options[opt.key][1],locale)} · {metric.label} {metric.number}</b><small>{metric.full||translate(options[opt.key][3],locale)}</small></div>;});
 };
 const selectSlot=i=>{setSlot(i);setInventoryPage(0);};
 return <div className="sr50-equipment sr51-equipment">
  <section className="sr51-gear-mounted" aria-label="장착 장비">
   <div className="sr54-gear-mounted-head"><strong>장착 부위</strong><span>{mounted.length}/8</span></div>
   <div className="sr51-gear-slots" aria-label="장비 부위 선택">
    {PARTS.map(([id,name],i)=><button key={id} style={partHue(id)} className="sr51-gear-slot" type="button" data-mounted={mountedParts.has(i)} aria-pressed={slot===i&&!running} onClick={()=>selectSlot(i)}><EquipmentPartArt part={id}/><span>{name}</span><small className="sr59-slot-stat">{equipmentOptions(mountedParts.get(i)).map(opt=>translate(options[opt.key][1],locale)).join(' / ')||gearText(emptyMountedLabel,locale)}</small></button>)}
   </div>
  </section>
  <section className={'sr51-gear-pane'+(running?' sr66-gear-results':'')} id="sr51-gear-pane" aria-label={running?resultText('result'):'부위 보유 장비'}>
   {running?<>{latestItems.length>0?<>
    <div className="sr51-gear-pane-head sr66-gear-result-head"><strong>{resultText('result')}</strong><small>{format(latestItems.length)}{result.recycled>0?' · ◇ +'+format(Number((result.gold??result.recycled).toFixed(2))):''}</small></div>
    <div className="sr66-gear-result-grid">
     {latestItems.slice(shownPage*GEAR_RESULT_PAGE_SIZE,(shownPage+1)*GEAR_RESULT_PAGE_SIZE).map((it,i)=>{
      const index=shownPage*GEAR_RESULT_PAGE_SIZE+i;
      return <EquipmentCard key={it.id||index} item={it} slot={it.slot} locale={locale} sold={rollSold(it)} soldLabel={resultText('sold')}
       selected={resultSelected===index} onClick={()=>setResultSelected(index)}/>;
     })}
    </div>
    {totalPages>1&&<div className="sr51-gear-pager sr66-gear-pagination"><button type="button" aria-label={resultText('prev')} disabled={!shownPage} onClick={()=>{setResultPage(shownPage-1);setResultSelected(null);}}>‹</button><small>{shownPage+1}/{totalPages}</small><button type="button" aria-label={resultText('next')} disabled={shownPage+1>=totalPages} onClick={()=>{setResultPage(shownPage+1);setResultSelected(null);}}>›</button></div>}
    {selectedLatest?<div className="sr66-gear-selection">
     <div><strong>{PARTS[selectedLatest.slot][1]} · {options[selectedLatest.key][1]}</strong><small>{resultText('current')}: {optionLabels(equipmentOptions(mountedParts.get(selectedLatest.slot)))||gearText(emptyMountedLabel,locale)}</small></div>
     <button type="button" onClick={event=>{resultTrigger.current=event.currentTarget;setResultDetails(selectedLatest);}}>{resultText('inspect')}</button>
    </div>:<small className="sr66-gear-result-hint">{resultText('pick')}</small>}
   </>:<p className="sr51-gear-empty">{resultText('loading')}</p>}</>:<>
    <div className="sr51-gear-pane-head"><strong><span>{PARTS[slot][1]}</span>{' · '+format(entries.length)+'/'+format(lab.capacity)}</strong><button type="button" className="sr72-gear-sort" onClick={()=>{setSort(sort==='quality'?'name':'quality');setInventoryPage(0);}}>{sort==='quality'?'품질순':'능력 이름순'} ↕</button></div>
    <div className="sr66-gear-result-grid sr77-gear-inventory" ref={pane} tabIndex={0}>
     {entries.length?entries.slice(shownEntryPage*entryPageSize,(shownEntryPage+1)*entryPageSize).map(it=><EquipmentCard
      key={it.id} item={it} slot={slot} locale={locale} owned equipped={active===it.id}
      onClick={event=>{resultTrigger.current=event.currentTarget;setResultDetails({...it,slot,owned:true});}}/>)
     :<p className="sr51-gear-empty">장비를 뽑아 이 부위를 채우세요.</p>}
    </div>{entryPages>1&&<div className="sr72-pager"><button type="button" aria-label={resultText('prev')} disabled={!shownEntryPage} onClick={()=>setInventoryPage(shownEntryPage-1)}>‹</button><span>{shownEntryPage+1} / {entryPages}</span><button type="button" aria-label={resultText('next')} disabled={shownEntryPage+1>=entryPages} onClick={()=>setInventoryPage(shownEntryPage+1)}>›</button></div>}
   </>}
  </section>

  <div className="sr51-gear-bottom">
   <div className="sr74-draw-rank" aria-label={resultText('drawTotal',format(drawProgress.total))}><strong>{resultText('drawRank',drawProgress.rank+1)}</strong><small>{drawProgress.next!==null?resultText('nextRank',drawProgress.rank+1)+' · '+format(drawProgress.total)+'/'+format(drawProgress.next):resultText('rankMax')}</small></div>
   <small className="sr54-gear-tickets"><FacilityIconV51 kind="ticket" size={17}/><span>장비 열쇠 조각</span><b>{format(p.relicTickets)}</b><span className="sr65-gear-fragment-cost">{translate('1회 '+format(GACHA_COST)+'개',locale)}</span></small>
   <div className="sr51-gear-controls sr55-gear-controls">
    <button className={'sr50-draw-control'+(running?' is-running':'')} aria-pressed={running} disabled={!running&&!batch} ref={drawButton} onClick={requestDraw} data-draw-phase={reveal?'opened':due?.phase==='drawing'&&!finalReveal?'charging':'idle'} data-new-ability={!!reveal?.novel}><DrawCrate reveal={reveal} lap={due}/><span>{running?'뽑기 정지':'장비 뽑기'}</span><b>{gearText(ownedLabel,locale).replace('{n}',format(inventoryCount))}</b></button>
    <button className="sr50-equipment-details" ref={detailsButton} aria-label="세부 설정" aria-haspopup="dialog" onClick={()=>{setDetailsTab('sale');setDetails(true);}}><SettingsPic/></button>
   </div>
  </div>

  <dialog ref={resultDialog} className="sr50-equipment-dialog sr51-equipment-dialog sr66-gear-detail" aria-labelledby="sr66-gear-detail-title"
   onCancel={e=>{e.preventDefault();closeResult();}} onClick={e=>{if(e.target===e.currentTarget)closeResult();}}>
   {resultDetails&&<div className="sr51-gear-modal">
    <header><strong id="sr66-gear-detail-title">{PARTS[resultDetails.slot][1]} · {resultText('inspect')}</strong><button type="button" className="sr50-equipment-details" aria-label="닫기" onClick={closeResult}>×</button></header>
    <div className="sr66-gear-comparison" style={partHue(PARTS[resultDetails.slot][0])}>
     <section><strong><EquipmentPartArt part={PARTS[resultDetails.slot][0]}/>{resultText('current')}</strong>{detailCurrent?<>{resultOptions(detailCurrent)}<small>{ascText('ascension',format(detailCurrent.stars))} · {translate('품질',locale)} {fmt(detailCurrent.quality,locale)}</small></>:<small>{gearText(emptyMountedLabel,locale)}</small>}</section>
     <section><strong><EquipmentPartArt part={PARTS[resultDetails.slot][0]}/>{resultText(resultDetails.owned?'owned':'rolled')}</strong>{resultOptions(detailOwned||resultDetails,true)}<small>{ascText('ascension',format((detailOwned||resultDetails).stars??0))} · {translate('품질',locale)} {fmt(resultDetails.quality,locale)}{rollSold(resultDetails)?' · '+resultText('sold'):''}</small></section>
    </div>
    {detailOwned&&<>
     {detailNext&&<div className="sr61-gear-next"><small>{ascText('next')} · {ascText('cost',format(detailNext.cost))}</small><div className="sr69-gear-changes">{optionChangeRows(equipmentOptions(detailOwned),detailNext.options)}</div></div>}
     <div className="sr51-gear-item-actions sr74-gear-detail-actions">
      <button type="button" disabled={detailCurrent?.id===detailOwned.id&&p.partInventory[resultDetails.slot].length===1} onClick={activateDetail}>{detailCurrent?.id===detailOwned.id?(p.partInventory[resultDetails.slot].length===1?gearText(mountedLabel,locale):'해제'):'장착'}</button>
      {detailNext&&<button className="sr61-gear-ascend" type="button" onClick={()=>detailAction('ascend')}>{ascText('ascend')}</button>}
      <button type="button" disabled={detailCurrent?.id===detailOwned.id} onClick={()=>detailAction('sell')}>판매</button>
     </div>
    </>}
   </div>}
  </dialog>
  <dialog className="sr50-equipment-dialog sr51-equipment-dialog sr54-equipment-confirm" aria-labelledby="sr54-equipment-confirm-title" ref={saleDialog} onCancel={e=>{e.preventDefault();closeSale();}} onClick={e=>{if(e.target===e.currentTarget)closeSale();}}>
   <div className="sr51-gear-modal">
    <strong id="sr54-equipment-confirm-title">{saleText(0,locale)}</strong>
    {salePreview&&<p className="sr54-equipment-confirm-note" role="status">{ascText('sellTarget',format(salePreview.length))}</p>}
    {previewChanged&&<small>{saleText(2,locale)}</small>}
    <div className="sr54-equipment-confirm-actions"><button type="button" autoFocus onClick={closeSale}>취소</button><button type="button" onClick={confirmSale}>{saleText(1,locale)}</button></div>
   </div>
  </dialog>
  <dialog className="sr50-equipment-dialog sr51-equipment-dialog sr54-equipment-confirm" aria-labelledby="sr61-gear-decision-title" ref={gearDialog} onCancel={e=>{e.preventDefault();closeGear();}} onClick={e=>{if(e.target===e.currentTarget)closeGear();}}>
   {gearDecision&&<div className="sr51-gear-modal">
    <strong id="sr61-gear-decision-title">{gearDecision.action==='ascend'?ascText('confirmAscend'):ascText('confirmSell')}</strong>
    {gearItem&&<small>{ascText('current')}{': '}{optionLabels(equipmentOptions(gearItem))}</small>}
    {gearPreview&&<><strong>{ascText('ascension',format(gearPreview.stars))}</strong><div className="sr69-gear-changes">{optionChangeRows(equipmentOptions(gearItem),gearPreview.options)}</div><small>{ascText('cost',format(gearPreview.cost))}</small>{p.coins<gearPreview.cost&&<small role="status">{ascText('noGold')}</small>}</>}
    <div className="sr54-equipment-confirm-actions"><button type="button" autoFocus onClick={closeGear}>취소</button><button type="button" disabled={!gearItem||(gearDecision.action==='ascend'&&(!gearPreview||p.coins<gearPreview.cost))} onClick={confirmGear}>{gearDecision.action==='ascend'?ascText('ascend'):'판매'}</button></div>
   </div>}
  </dialog>
  <dialog className="sr50-equipment-dialog sr51-equipment-dialog sr54-gear-details" aria-labelledby="sr50-equipment-dialog-title" ref={dialog} data-open={details} onCancel={e=>{e.preventDefault();closeDetails();}} onClick={e=>{if(e.target===e.currentTarget)closeDetails();}}>
   <div className="sr51-gear-modal">
    <header><strong id="sr50-equipment-dialog-title">장비 세부 설정</strong><button type="button" className="sr50-equipment-details" aria-label="닫기" onClick={closeDetails}>×</button></header>
    <nav className="sr51-gear-modal-tabs" aria-label="장비 세부 설정">
     <button type="button" aria-pressed={detailsTab==='sale'} onClick={()=>setDetailsTab('sale')}>자동 판매</button>
     <button type="button" aria-pressed={detailsTab==='odds'} onClick={()=>setDetailsTab('odds')}>능력·확률 정보</button>
    </nav>
    {detailsTab==='sale'?<div className="sr51-gear-modal-pane">
     <label><input type="checkbox" checked={p.partAutoSale} onChange={e=>saveGrowth({...p,partAutoSale:e.target.checked})}/><span>품질 미달 자동 판매</span></label>
     <label><span>기준 품질</span><strong>{'품질 '+fmt(p.partSaleQuality,locale)+' 미만'}</strong><input aria-label="기준 품질" type="range" min="0" max="100" value={p.partSaleQuality} onChange={e=>saveGrowth({...p,partSaleQuality:Number(e.target.value)})}/></label>
     <small>능력 종류 무관 · 보관 초과 시 미장착 최저 품질 판매</small><small>{ascText('protect')}</small>
    </div>:<section className="sr51-gear-modal-pane" aria-label="능력·확률 정보">
     <small>장비 열쇠 조각은 일일 던전, 상점, 기지 생산으로 얻습니다.</small>
     <small>{'8부위 각각 12.5% · 10능력 각각 10% · 품질 '+lab.quality+'~100%'}</small>
     {PART_OPTIONS.map(([id,name,max,desc])=><div key={id} className="sr51-gear-record sr54-gear-odds-row"><strong><span>{name}</span>{' · '+fmt(100/PART_OPTIONS.length,locale)}</strong><small><span>{'최대 '+fmt(max*(drawProgress.rank>0?1.5:1),locale)}</span>{' · '}<span>{desc}</span></small></div>)}
    </section>}
   </div>
  </dialog>
 </div>;
}

export default localized(PartsV47);
