import LobbyReturnButton from './LobbyReturnButton.jsx';
import {backdropDismiss} from './backdropDismissV101.js';
import useAndroidBack from './useAndroidBack.js';
import {localized,translate} from './i18n.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {GACHA_COST,PARTS,PART_OPTIONS,normalizeGrowth,equipPart,sellPart,lowQualityEquipmentIds,sellLowQualityEquipment,relicLabEffects,equipmentOptions,equipmentDrawProgress,promoteEquipmentDraw,equipmentEquippedSummary} from './games/star-breaker/core/growthV31.js';
import {availableEquipmentDraws,sortEquipmentEntries} from './equipmentDrawV50.js';
import EquipmentPartArt,{equipmentPartColor} from './EquipmentPartArtV69.jsx';
import FacilityIconV51 from './FacilityIconV51.jsx';
import './EquipmentStorageV50.css';
import {equipmentEffectColor} from './equipmentPaletteV78.js';
import {equipmentV78Text} from './equipmentTextV78.js';
import {gearCompareText} from './equipmentCompareTextV80.js';
import {gearMetric,gearResultOptions,gearResultText} from './equipmentResultsV66.js';
import ShipPreview from './ShipPreviewV34.jsx';
import './EquipmentHangarV86.css';
import {equipmentAscensionText} from './equipmentAscensionTextV61.js';

const options=Object.fromEntries(PART_OPTIONS.map(v=>[v[0],v]));
const fmt=(n,locale)=>new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:1}).format(n/100);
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
const deckText={
 hangar:['기체 정비도','Ship refit'],
};
const deck=(key,locale)=>deckText[key][locale==='ko'?0:1];
const compareItemLabels=[
 ['현재 장착','Currently equipped','現在の装備','当前装备','Equipamiento actual','Équipement actuel','Aktuell ausgerüstet','Equipamento atual'],
 ['선택한 장비','Selected equipment','選択した装備','所选装备','Equipo seleccionado','Équipement sélectionné','Ausgewählte Ausrüstung','Equipamento selecionado'],
 ['빈칸','Empty slot','空きスロット','空栏','Ranura vacía','Emplacement vide','Freier Platz','Espaço vazio'],
];
const hardpoints=[[-11,-7],[-7,-18],[-14,10],[-10,19],[10,-19],[14,-9],[12,8],[8,19]];
const compactEffect={boss:'보스 피해',slayer:'잡몹 피해',execute:'즉사',first:'첫 타격',shield:'방어막',guard:'피해 감소',revive:'부활',slow:'감속',freeze:'빙결',luck:'골드 3배'};
const freezeLabels=['빙결','Freeze','凍結','冰冻','Congelar','Gel','Einfrieren','Gelo'];
const executeLabels=['즉사','Execute','即死','即杀','Ejecutar','Exécution','Exekution','Executar'];
const shortEffect=(opt,locale)=>locale==='ko'?compactEffect[opt.key]:
 opt.key==='freeze'?gearText(freezeLabels,locale):opt.key==='execute'?gearText(executeLabels,locale):gearMetric(opt,locale).label;
// A shape as well as a color: effect rows remain recognizable without relying on hue.
const effectGlyphPaths={
 boss:'M2 5l3 3 3-5 3 5 3-3-1 7H3zM4 14h8',
 slayer:'M3 13L13 3M8 3h5v5M8 13H3V8',
 execute:'M8 2l6 6-6 6-6-6zM6 6l4 4m0-4l-4 4',
 first:'M9 1L3 9h4l-1 6 7-9H9z',
 shield:'M8 2l5 2v4c0 2-2 4-5 6-3-2-5-4-5-6V4zM8 5v5',
 guard:'M3 4l5 3 5-3M3 8l5 3 5-3M5 12l3 2 3-2',
 revive:'M8 4v8M4 8h8M2 8a6 6 0 1 0 12 0 6 6 0 1 0-12 0',
 slow:'M8 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8 4v4h3',
 freeze:'M8 1v14M2 4l12 8M2 12l12-8M6 3l2 2 2-2M6 13l2-2 2 2',
 luck:'M8 1l2 4 4 .6-3 3 .7 4.4L8 11l-3.7 2 .7-4.4-3-3 4-.6z',
};
function EffectGlyph({kind}){
 return <svg className="sr102-effect-glyph" viewBox="0 0 16 16" aria-hidden="true" focusable="false"
  fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
  <path d={effectGlyphPaths[kind]||'M8 2l6 6-6 6-6-6z'}/>
 </svg>;
}
function EquipmentCard({compact=false,item,slot,locale,owned=false,equipped=false,sold=false,selected,onClick,soldLabel}){
 const opts=owned?equipmentOptions(item):gearResultOptions(item);
 const first=opts[0];
 const [partId,partName]=PARTS[slot];
 const option=opt=>translate(options[opt.key][1],locale);
 const quality=opt=>translate('품질',locale)+' '+fmt(opt.quality,locale);
 const title=opts.map(opt=>option(opt)+' '+gearMetric(opt,locale).number+' · '+quality(opt)).join(' / ');
 return <button type="button" className={'sr66-gear-result'+(compact?' sr86-recovery-card':'')+(owned?' sr77-gear-owned-card':'')}
  style={{...partHue(partId),'--effect-accent':equipmentEffectColor(first?.key)}} data-sold={sold} data-equipped={owned?equipped:undefined} data-option={item.key}
  aria-pressed={selected} aria-label={[translate(partName,locale),title,owned&&equipped?gearText(mountedLabel,locale):undefined,sold?soldLabel:undefined].filter(Boolean).join(' · ')}
  title={title} onClick={onClick} data-options={opts.length}>
  {!owned&&<span className="sr66-gear-result-part"><EquipmentPartArt part={partId}/>{translate(partName,locale)}</span>}
  {compact&&opts.map((opt,index)=><span className="sr103-reveal-effect" key={opt.key+':'+index} style={{'--row-accent':equipmentEffectColor(opt.key)}}>
    <span className="sr103-reveal-label"><EffectGlyph kind={opt.key}/><span>{shortEffect(opt,locale)}</span></span>
    <strong>{gearMetric(opt,locale).number}</strong>
  </span>)}
  {owned&&opts.map((opt,index)=><span className="sr102-gear-effect-row" key={opt.key+':'+index} style={{'--row-accent':equipmentEffectColor(opt.key)}}>
    <EffectGlyph kind={opt.key}/><span className="sr102-gear-effect-name">{option(opt)}</span>
    <strong className="sr102-gear-effect-value">{gearMetric(opt,locale).number}</strong>
    <small className="sr102-gear-effect-quality">{quality(opt)}</small>
  </span>)}
  {sold&&<small className="sr66-gear-result-quality">{soldLabel}</small>}
  {owned&&<span className="sr102-equipped-mark" aria-hidden="true">{equipped?'✓':''}</span>}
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
function PartsV47({locale='ko',value,onChange,now,equipmentDraw,returnToLobby}){
 const p=normalizeGrowth(value.growth,now),lab=relicLabEffects(p.relicLab);
 const [slot,setSlot]=useState(0),[details,setDetails]=useState(false),[resultDetails,setResultDetails]=useState(null),[detailsTab,setDetailsTab]=useState('sale'),[sort,setSort]=useState('quality'),[inventorySelected,setInventorySelected]=useState(null),[salePreview,setSalePreview]=useState(null),[previewChanged,setPreviewChanged]=useState(false),[gearDecision,setGearDecision]=useState(null),[summaryOpen,setSummaryOpen]=useState(false),[showResults,setShowResults]=useState(true),[promotionPreview,setPromotionPreview]=useState(null);
 const latest=useRef(null),summaryDialog=useRef(null),summaryButton=useRef(null),dialog=useRef(null),detailsButton=useRef(null),saleDialog=useRef(null),drawButton=useRef(null),pane=useRef(null),gearDialog=useRef(null),gearAction=useRef(null),resultDialog=useRef(null),resultTrigger=useRef(null),promotionDialog=useRef(null),promotionButton=useRef(null),releaseSelection=useRef(null);
 latest.current={value,onChange};
 function saveGrowth(growth){
  const current=latest.current,next={...current.value,growth};
  latest.current={...current,value:next};
  current.onChange(next);
 }
 const {running=false,due,reveal,liveResult,finalReveal,start,stop,status,acknowledge,pinSelection,equip}=equipmentDraw||{};
 const resultsVisible=showResults&&(running||Boolean(liveResult));
 useEffect(()=>{if(status==='complete')acknowledge?.();},[status]);
 useEffect(()=>()=>releaseSelection.current?.(),[]);
 useEffect(()=>{const node=summaryDialog.current;if(summaryOpen&&node&&!node.open)node.showModal();if(!summaryOpen&&node?.open)node.close();},[summaryOpen]);
 const closeSummary=()=>{summaryDialog.current?.close();setSummaryOpen(false);summaryButton.current?.focus();};
 useEffect(()=>{
  const node=dialog.current;
  if(details&&node&&!node.open)node.showModal?.();
  if(!details&&node?.open)node.close();
 },[details]);
 useEffect(()=>{const node=resultDialog.current;if(resultDetails&&node&&!node.open)node.showModal();if(!resultDetails&&node?.open)node.close();},[resultDetails]);
 const closeResult=()=>{
  releaseSelection.current?.();releaseSelection.current=null;
  resultDialog.current?.close();setResultDetails(null);
  if(resultTrigger.current?.isConnected)resultTrigger.current.focus({preventScroll:true});else drawButton.current?.focus({preventScroll:true});
 };
 const showResult=(event,item,sold=false)=>{
  releaseSelection.current?.();
  releaseSelection.current=sold?null:pinSelection?.(item.id)??null;
  resultTrigger.current=event.currentTarget;setResultDetails(item);
 };
 const closeDetails=()=>{dialog.current?.close();setDetails(false);detailsButton.current?.focus();};
 useEffect(()=>{const node=saleDialog.current;if(salePreview&&node&&!node.open)node.showModal();if(!salePreview&&node?.open)node.close();},[salePreview]);
 useEffect(()=>{if(pane.current)pane.current.scrollTop=0;},[slot,sort,resultsVisible]);
 useEffect(()=>{const node=gearDialog.current;if(gearDecision&&node&&!node.open)node.showModal();if(!gearDecision&&node?.open)node.close();},[gearDecision]);
 const closeGear=()=>{gearDialog.current?.close();setGearDecision(null);if(gearAction.current?.isConnected&&!gearAction.current.disabled)gearAction.current.focus();else pane.current?.focus();};
 useEffect(()=>{const node=promotionDialog.current;if(promotionPreview&&node&&!node.open)node.showModal();if(!promotionPreview&&node?.open)node.close();},[promotionPreview]);
 const closePromotion=()=>{promotionDialog.current?.close();setPromotionPreview(null);promotionButton.current?.focus();};
 useAndroidBack(40,()=>{
  if(promotionPreview){closePromotion();return true;}
  if(summaryOpen){closeSummary();return true;}
  if(gearDecision){closeGear();return true;}
  if(salePreview){setSalePreview(null);return true;}
  if(resultDetails){closeResult();return true;}
  if(details){closeDetails();return true;}
  return false;
 });
 const gearItem=gearDecision?p.partInventory[gearDecision.slot].find(it=>it.id===gearDecision.id):null;
 const confirmGear=()=>{
  const current=normalizeGrowth(latest.current.value.growth);
  if(!gearDecision)return;
  const {id,slot:target}=gearDecision;
  const growth=sellPart(current,target,id);
  if(growth.coins!==current.coins||growth.partRecycled!==current.partRecycled)saveGrowth(growth);
  closeGear();
 };

 const closeSale=()=>{saleDialog.current?.close();setSalePreview(null);setPreviewChanged(false);drawButton.current?.focus();};
 const requestDraw=()=>{
  if(running){stop?.();return;}
  const current=normalizeGrowth(latest.current.value.growth);
  if(current.relicTickets<GACHA_COST)return;
  const ids=lowQualityEquipmentIds(current);
  setShowResults(true);
  if(ids.length){setPreviewChanged(false);setSalePreview(ids);}else start?.();
 };
 const confirmSale=()=>{
  const current=normalizeGrowth(latest.current.value.growth),ids=lowQualityEquipmentIds(current);
  if(current.relicTickets<GACHA_COST){closeSale();return;}
  const preview=new Set(salePreview);
  if(ids.length!==preview.size||ids.some(id=>!preview.has(id))){setPreviewChanged(true);setSalePreview(ids);return;}
  const result=sellLowQualityEquipment(current,ids);
  if(result.sold)saveGrowth(result.growth);
  closeSale();start?.();
 };
 const amount=new Intl.NumberFormat(locale);
 const format=n=>amount.format(n);
 const formatEffectAmount=n=>new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(n);
 const copy=key=>equipmentV78Text(key,locale);
 const resultText=(key,n='')=>gearResultText(key,locale).replace('{n}',n);
 const ascText=(key,n)=>equipmentAscensionText(key,locale,n);
 const optionLabels=items=>items.map(opt=>translate(options[opt.key][1],locale)+' '+gearMetric(opt,locale).number).join(' · ');
 const result=liveResult,active=p.partEquipped[slot],inventoryCount=p.partInventory.reduce((n,items)=>n+items.length,0);
 const entries=sortEquipmentEntries(p.partInventory[slot],active,sort,(a,b)=>translate(options[a.key][1],locale).localeCompare(translate(options[b.key][1],locale),locale));
 const installed=entries.find(it=>it.id===active);
 const candidates=entries.filter(it=>it.id!==active);
 const selected=inventorySelected?.slot===slot?candidates.find(it=>it.id===inventorySelected.id):null;
 const selectedId=selected?.id;
 // Pin the selected inventory item through automated draws; stale IDs never act on a replacement.
 useEffect(()=>!resultsVisible&&selectedId?pinSelection?.(selectedId):undefined,[resultsVisible,selectedId]);
 const mounted=PARTS.flatMap((part,i)=>{const item=p.partInventory[i].find(x=>x.id===p.partEquipped[i]);return item?[{part,item,i}]:[];});
 const mountedParts=new Map(mounted.map(({i,item})=>[i,item]));
 const batch=availableEquipmentDraws(p.relicTickets,lab.batch),drawProgress=equipmentDrawProgress(p);
 const equippedEffects=equipmentEquippedSummary(p);
 const promotionState=growth=>{
  const progress=equipmentDrawProgress(growth);
  if(!progress.canPromote)return null;
  return {rank:progress.rank+1,owned:growth.partInventory.flat().map(it=>it.id).sort(),equipped:growth.partEquipped.filter(Boolean).sort()};
 };
 const promote=()=>{if(!running)setPromotionPreview(promotionState(normalizeGrowth(latest.current.value.growth)));};
 const confirmPromotion=()=>{
  if(running||!promotionPreview)return;
  const current=normalizeGrowth(latest.current.value.growth),state=promotionState(current);
  if(!state||state.rank!==promotionPreview.rank){closePromotion();return;}
  if(JSON.stringify(state)!==JSON.stringify(promotionPreview)){setPromotionPreview(state);return;}
  const next=promoteEquipmentDraw(current,promotionPreview.rank);
  if(next.partDrawPromotion===promotionPreview.rank)saveGrowth(next);
  closePromotion();
 };
 const latestItems=result?.count?result.items?.filter(it=>PARTS[it.slot]&&options[it.key])||[]:[];
 const rollSold=item=>item.sold===true||!!item.id&&!p.partInventory[item.slot].some(gear=>gear.id===item.id);
 const detailCurrent=resultDetails?p.partInventory[resultDetails.slot].find(item=>item.id===p.partEquipped[resultDetails.slot]):null;
 const detailOwned=resultDetails?p.partInventory[resultDetails.slot].find(it=>it.id===resultDetails.id):null;
 const hasEquipCandidate=Boolean(detailOwned&&detailCurrent?.id!==detailOwned.id);
 const equipDrawHint=running&&hasEquipCandidate?(equip?gearCompareText('tryAfterDraw',locale):gearCompareText('stopToEquip',locale)):null;
 const changeEquipped=(target,id,unequip=false)=>{
  if(equip)return equip(target,id,unequip);

  // Standalone idle fallback for views not supplying the shared live draw controller.
  if(running)return;
  const at=Date.now(),current=normalizeGrowth(latest.current.value.growth,at);
  const next=equipPart(current,target,unequip?null:id,at);
  if(next.partEquipped[target]===current.partEquipped[target])return false;
  saveGrowth(next);return true;
 };
 const activateDetail=()=>{
  if(detailOwned&&changeEquipped(resultDetails.slot,detailOwned.id,detailCurrent?.id===detailOwned.id))closeResult();
 };
 const confirmInventorySale=event=>{
  if(!selected||running)return;
  gearAction.current=pane.current?.querySelector('[aria-pressed="true"]')||event.currentTarget;
  setGearDecision({id:selected.id,slot});
 };
 const requestSell=()=>{
  if(!detailOwned||running||detailCurrent?.id===detailOwned.id)return;
  if(!detailOwned.stars){saveGrowth(sellPart(normalizeGrowth(latest.current.value.growth),resultDetails.slot,detailOwned.id));closeResult();return;}
  const {slot:target}=resultDetails;
  closeResult();gearAction.current=resultTrigger.current;
  setGearDecision({id:detailOwned.id,slot:target});
 };
 const compText=key=>gearCompareText(key,locale);
 const effectName=key=>translate(options[key][1],locale);
 const compareItem=(items,index)=><section className="sr100-gear-compare-item" data-gear-compare-item={index===0?'equipped':'selected'} data-current-equipped={index===0&&items.length>0||undefined}>
  <h3>{index===0&&items.length>0&&<svg className="sr111-gear-equipped-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="7"/><path d="m4.5 8 2.4 2.4 4.5-5" strokeLinecap="round" strokeLinejoin="round"/></svg>}{gearText(compareItemLabels[index],locale)}</h3>
  {items.length?<ul>{items.map((opt,i)=>{
   const metric=gearMetric(opt,locale);
   return <li key={opt.key+':'+i}>
    <div className="sr100-gear-compare-option"><strong>{effectName(opt.key)}</strong><b>{metric.number}</b></div>
    <small>{[metric.full||metric.extra,translate('품질',locale)+' '+fmt(opt.quality,locale)].filter(Boolean).join(' · ')}</small>
   </li>;
  })}</ul>:<p className="sr100-gear-compare-empty">{gearText(compareItemLabels[2],locale)}</p>}
 </section>;
 const selectSlot=i=>{if(i!==slot)setInventorySelected(null);setSlot(i);setShowResults(false);};
 const renderInventoryValues=(item,withQuality=false)=>equipmentOptions(item).map((opt,i)=>(
  <li key={opt.key+':'+i} style={{'--item-ink':equipmentEffectColor(opt.key)}}>
   <span className="sr110-ability-name"><EffectGlyph kind={opt.key}/>{effectName(opt.key)}</span><b>{gearMetric(opt,locale).number}</b>
   {withQuality&&<small>{translate('품질',locale)} {fmt(opt.quality,locale)}</small>}
  </li>
 ));
 return <div className="sr50-equipment sr51-equipment">
  <section className="sr51-gear-mounted" aria-label="장착 장비">
   <div className="sr54-gear-mounted-head"><strong>{deck('hangar',locale)} <span>{mounted.length}/8</span></strong><button type="button" className="sr78-gear-summary-toggle" ref={summaryButton} aria-haspopup="dialog" onClick={()=>setSummaryOpen(true)}>{copy('summary')}</button></div>
   <div className="sr51-gear-slots sr86-hangar" aria-label="장비 부위 선택">
    <div className="sr86-ship" aria-hidden="true" style={partHue(PARTS[slot][0])}>
     <ShipPreview campaign={value} formation/>
     <svg viewBox="0 0 100 100" className="sr86-hardpoints" aria-hidden="true">
      {hardpoints.map(([x,y],i)=><g key={i} data-active={slot===i}>
       <path d={`M ${50+x} ${50+y} L ${50+x*1.55} ${50+y*1.35} H ${i<4?1:99}`}/>
       <circle cx={50+x} cy={50+y} r={slot===i?2.6:1.2}/>
      </g>)}
     </svg>
    </div>
    {PARTS.map(([id,name],i)=>{
     const stats=equipmentOptions(mountedParts.get(i));
     return <button key={id} style={{...partHue(id),gridColumn:i<4?1:3,gridRow:i%4+1}} className="sr51-gear-slot" type="button" data-mounted={mountedParts.has(i)} aria-pressed={slot===i&&!resultsVisible} data-point={i} onClick={()=>selectSlot(i)}>
      <EquipmentPartArt part={id}/><span>{name}</span>
      {stats.length?<small className="sr59-slot-stat sr78-slot-options">
       {stats.map(opt=><span className="sr103-mounted-effect" key={opt.key} title={effectName(opt.key)+' '+gearMetric(opt,locale).number}>
        <span>{shortEffect(opt,locale)}</span><b style={{color:equipmentEffectColor(opt.key)}}>{gearMetric(opt,locale).number}</b>
       </span>)}
      </small>:<small className="sr59-slot-stat">{gearText(emptyMountedLabel,locale)}</small>}
     </button>;
    })}
   </div>
  </section>
  <section className={'sr51-gear-pane'+(resultsVisible?' sr66-gear-results':' sr110-inventory-pane')} id="sr51-gear-pane" aria-label={resultsVisible?resultText('result'):'부위 보유 장비'}>
   {resultsVisible?<>
    <div className="sr51-gear-pane-head sr66-gear-result-head"><strong>{resultText('result')}</strong><small>{format(latestItems.length)}{result?.recycled>0?' · ◇ +'+formatEffectAmount(result.gold??result.recycled):''}</small><button type="button" className="sr79-gear-view" onClick={()=>setShowResults(false)}>{copy('hideRolls')}</button></div>
    {latestItems.length>0?<>
    <div className="sr66-gear-result-grid sr86-tray">
     {latestItems.map((it,index)=><EquipmentCard compact key={it.id||index} item={it} slot={it.slot} locale={locale} sold={rollSold(it)} soldLabel={resultText('sold')}
       onClick={event=>showResult(event,{...it},rollSold(it))}/>)}
    </div>
    <small className="sr66-gear-result-hint">{resultText('pick')}</small>
   </>:<p className="sr51-gear-empty">{resultText('loading')}</p>}</>:<>
    <div className="sr51-gear-pane-head"><strong><span>{PARTS[slot][1]}</span>{' · '+format(entries.length)+'/'+format(lab.capacity)}</strong><button type="button" className="sr72-gear-sort" onClick={()=>{setSort(sort==='quality'?'name':'quality');if(pane.current)pane.current.scrollTop=0;}}>{sort==='quality'?copy('qualitySort'):'능력 이름순'} ↕</button>{(running||liveResult)&&<button type="button" className="sr79-gear-view" onClick={()=>setShowResults(true)}>{copy('showRolls')}</button>}</div>
    <article className="sr110-equipped-card" style={partHue(PARTS[slot][0])} aria-label={gearText(compareItemLabels[0],locale)}>
     <header><EquipmentPartArt part={PARTS[slot][0]}/><strong>{PARTS[slot][1]}</strong><small>{gearText(installed?mountedLabel:emptyMountedLabel,locale)}</small></header>
     {installed&&<ul>{renderInventoryValues(installed)}</ul>}
     {installed&&entries.length>1&&<button type="button" className="sr110-unequip" disabled={running&&!equip} onClick={()=>changeEquipped(slot,installed.id,true)}>{translate('해제',locale)}</button>}
    </article>
    <div className="sr110-inventory-split">
     <section className="sr110-inventory-left">
      <h3>{translate('보유 장비',locale)} <small>{format(candidates.length)}</small></h3>
      <div className="sr110-inventory-list" ref={pane} tabIndex={0}>
       {candidates.map(it=><button type="button" className="sr110-inventory-entry" aria-pressed={selectedId===it.id} key={it.id} onClick={()=>setInventorySelected({slot,id:it.id})}>
        {equipmentOptions(it).map((opt,i)=><span className="sr110-ability-name" style={{'--item-ink':equipmentEffectColor(opt.key)}} key={opt.key+':'+i}><EffectGlyph kind={opt.key}/>{effectName(opt.key)}</span>)}
       </button>)}
       {!candidates.length&&<p className="sr51-gear-empty">{translate('보유 장비 없음',locale)}</p>}
      </div>
     </section>
     <section className="sr110-inventory-right" aria-label={gearText(compareItemLabels[1],locale)}>
      <h3>{gearText(compareItemLabels[1],locale)}</h3>
      {selected?<><ul className="sr110-inline-values" aria-live="polite">{renderInventoryValues(selected,true)}</ul>
      <div className="sr110-inline-actions">
       {running&&<small className="sr109-live-equip-hint">{compText(equip?'tryAfterDraw':'stopToEquip')}</small>}
       <button type="button" disabled={running&&!equip} onClick={()=>{if(changeEquipped(slot,selected.id))setInventorySelected(null);}}>{translate('장착',locale)}</button>
       <button type="button" disabled={running} onClick={confirmInventorySale}>{translate('판매',locale)}</button>
      </div></>:<p className="sr51-gear-empty">{translate('왼쪽에서 장비를 선택하세요.',locale)}</p>}
     </section>
    </div>
   </>}
  </section>

  <div className="sr51-gear-bottom">
   <div className="sr74-draw-rank">
    <strong>{resultText('drawRank',drawProgress.level)} · {ascText('ascension',format(drawProgress.rank))}</strong>
    <small>{drawProgress.next===null?resultText('rankMax'):drawProgress.canPromote
      ?copy('ready'):resultText('drawRank',drawProgress.nextLevel)+' '+copy('unlock')+' · '+format(drawProgress.total)+'/'+format(drawProgress.next)}</small>
    {drawProgress.canPromote&&<button type="button" className="sr78-draw-promote" disabled={running} ref={promotionButton} onClick={promote}>{copy('promote')}</button>}
   </div>
   <small className="sr54-gear-tickets"><FacilityIconV51 kind="ticket" size={17}/><span>장비 열쇠 조각</span><b>{format(p.relicTickets)}</b><span className="sr65-gear-fragment-cost">{translate('1회 '+format(GACHA_COST)+'개',locale)}</span></small>
   <div className={'sr51-gear-controls sr55-gear-controls'+(returnToLobby?' sr108-facility-dock sr106-lobby-return-row':'')}>
    {returnToLobby&&<LobbyReturnButton locale={locale} onClick={returnToLobby}/>}
    <button className={'sr50-draw-control'+(running?' is-running':'')} aria-pressed={running} disabled={!running&&!batch} ref={drawButton} onClick={requestDraw} data-draw-phase={reveal?'opened':due?.phase==='drawing'&&!finalReveal?'charging':'idle'} data-new-ability={!!reveal?.novel}><DrawCrate reveal={reveal} lap={due}/><span>{running?'뽑기 정지':'장비 뽑기'}</span><b>{gearText(ownedLabel,locale).replace('{n}',format(inventoryCount))}</b></button>
    <button className="sr50-equipment-details" ref={detailsButton} aria-label="세부 설정" aria-haspopup="dialog" onClick={()=>{setDetailsTab('sale');setDetails(true);}}><SettingsPic/></button>
   </div>
  </div>

  <dialog ref={summaryDialog} className="sr50-equipment-dialog sr51-equipment-dialog sr78-gear-summary" aria-labelledby="sr78-gear-summary-title" onCancel={e=>{e.preventDefault();closeSummary();}} {...backdropDismiss(closeSummary,true)}>
   <div className="sr51-gear-modal">
    <header><strong id="sr78-gear-summary-title">{copy('summary')} · {mounted.length}/8</strong><button type="button" className="sr50-equipment-details" onClick={closeSummary} aria-label="닫기">×</button></header>
    {equippedEffects.length?<ul className="sr78-gear-summary-rows">
     {equippedEffects.map(opt=>{
      const metric=gearMetric(opt,locale);
      return <li key={opt.key} style={{'--effect-accent':equipmentEffectColor(opt.key)}}>
       <b>{effectName(opt.key)}</b><strong>{metric.number}</strong>
      </li>;
     })}
    </ul>:<p className="sr51-gear-empty">{copy('empty')}</p>}
   </div>
  </dialog>
  <dialog ref={resultDialog} className="sr50-equipment-dialog sr51-equipment-dialog sr66-gear-detail" aria-labelledby="sr66-gear-detail-title"
   onCancel={e=>{e.preventDefault();closeResult();}} {...backdropDismiss(closeResult,true)}>
   {resultDetails&&<div className="sr51-gear-modal sr80-gear-compare-modal">
    <header><strong id="sr66-gear-detail-title">{PARTS[resultDetails.slot][1]} · {compText('title')}</strong>
     <button type="button" className="sr50-equipment-details" aria-label="닫기" onClick={closeResult}>×</button></header>
    <div className="sr80-gear-compare-scroll">
     {compareItem(equipmentOptions(detailCurrent),0)}
     {compareItem(gearResultOptions(detailOwned||resultDetails),1)}
     {!detailOwned&&<small className="sr80-gear-unavailable">{resultText(rollSold(resultDetails)?'sold':'unavailable')}</small>}
    </div>
    <div className="sr80-gear-compare-actions">
     {equipDrawHint&&<small className="sr109-live-equip-hint">{equipDrawHint}</small>}
     <button type="button" disabled={running||!detailOwned||detailCurrent?.id===detailOwned.id} onClick={requestSell}>판매</button>
     <button type="button" disabled={!detailOwned||(running&&!equip)||(detailCurrent?.id===detailOwned.id&&p.partInventory[resultDetails.slot].length===1)} onClick={activateDetail}>
      {detailOwned&&detailCurrent?.id===detailOwned.id?(p.partInventory[resultDetails.slot].length===1?gearText(mountedLabel,locale):'해제'):'장착'}
     </button>
    </div>
   </div>}
  </dialog>
  <dialog ref={promotionDialog} className="sr50-equipment-dialog sr51-equipment-dialog sr54-equipment-confirm sr79-promotion"
   aria-labelledby="sr79-promotion-title" onCancel={e=>{e.preventDefault();closePromotion();}} {...backdropDismiss(closePromotion,true)}>
   {promotionPreview&&<div className="sr51-gear-modal">
    <strong id="sr79-promotion-title">{copy('promote')}</strong>
    <p className="sr54-equipment-confirm-note">{copy('promotionLoss').replace('{total}',format(promotionPreview.owned.length)).replace('{equipped}',format(promotionPreview.equipped.length))}</p>
    <small>{copy('promotionTerms').replace('{rank}',format(promotionPreview.rank))}</small>
    <div className="sr54-equipment-confirm-actions"><button type="button" autoFocus onClick={closePromotion}>{translate('취소',locale)}</button><button type="button" onClick={confirmPromotion}>{copy('confirmPromotion')}</button></div>
   </div>}
  </dialog>
  <dialog className="sr50-equipment-dialog sr51-equipment-dialog sr54-equipment-confirm" aria-labelledby="sr54-equipment-confirm-title" ref={saleDialog} onCancel={e=>{e.preventDefault();closeSale();}} {...backdropDismiss(closeSale,true)}>
   <div className="sr51-gear-modal">
    <strong id="sr54-equipment-confirm-title">{saleText(0,locale)}</strong>
    {salePreview&&<p className="sr54-equipment-confirm-note" role="status">{ascText('sellTarget',format(salePreview.length))}</p>}
    {previewChanged&&<small>{saleText(2,locale)}</small>}
    <div className="sr54-equipment-confirm-actions"><button type="button" autoFocus onClick={closeSale}>취소</button><button type="button" onClick={confirmSale}>{saleText(1,locale)}</button></div>
   </div>
  </dialog>
  <dialog className="sr50-equipment-dialog sr51-equipment-dialog sr54-equipment-confirm" aria-labelledby="sr61-gear-decision-title" ref={gearDialog} onCancel={e=>{e.preventDefault();closeGear();}} {...backdropDismiss(closeGear,true)}>
   {gearDecision&&<div className="sr51-gear-modal">
    <strong id="sr61-gear-decision-title">{ascText('confirmSell')}</strong>
    {gearItem&&<small>{ascText('current')}{': '}{optionLabels(equipmentOptions(gearItem))}</small>}
    <div className="sr54-equipment-confirm-actions"><button type="button" autoFocus onClick={closeGear}>취소</button><button type="button" disabled={!gearItem} onClick={confirmGear}>판매</button></div>
   </div>}
  </dialog>
  <dialog className="sr50-equipment-dialog sr51-equipment-dialog sr54-gear-details" aria-labelledby="sr50-equipment-dialog-title" ref={dialog} data-open={details} onCancel={e=>{e.preventDefault();closeDetails();}} {...backdropDismiss(closeDetails,true)}>
   <div className="sr51-gear-modal">
    <header><strong id="sr50-equipment-dialog-title">장비 세부 설정</strong><button type="button" className="sr50-equipment-details" aria-label="닫기" onClick={closeDetails}>×</button></header>
    <nav className="sr51-gear-modal-tabs" aria-label="장비 세부 설정">
     <button type="button" aria-pressed={detailsTab==='sale'} onClick={()=>setDetailsTab('sale')}>자동 판매</button>
     <button type="button" aria-pressed={detailsTab==='odds'} onClick={()=>setDetailsTab('odds')}>능력·확률 정보</button>
    </nav>
    {detailsTab==='sale'?<div className="sr51-gear-modal-pane">
     <label><input type="checkbox" checked={p.partAutoSale} onChange={e=>saveGrowth({...p,partAutoSale:e.target.checked})}/><span>품질 미달 자동 판매</span></label>
     <label><span>기준 품질</span><strong>{'품질 '+fmt(p.partSaleQuality,locale)+' 미만'}</strong><input aria-label="기준 품질" type="range" min="0" max="100" value={p.partSaleQuality} onChange={e=>saveGrowth({...p,partSaleQuality:Number(e.target.value)})}/></label>
     <small>능력 종류 무관 · 보관 초과 시 미장착 최저 품질 판매</small><small>{copy('protect')}</small>
    </div>:<section className="sr51-gear-modal-pane" aria-label="능력·확률 정보">
     <small>장비 열쇠 조각은 일일 던전과 기지 생산에서 얻습니다.</small>
     <small>{'8부위 각각 12.5% · 10능력 각각 10% · 품질 '+lab.quality+'~100%'}</small>
     {PART_OPTIONS.map(([id,name,max,desc])=><div key={id} className="sr51-gear-record sr54-gear-odds-row"><strong><span>{name}</span>{' · '+fmt(100/PART_OPTIONS.length,locale)}</strong><small><span>{'최대 '+fmt(max*(drawProgress.rank>0?1.5:1),locale)}</span>{' · '}<span>{desc}</span></small></div>)}
    </section>}
   </div>
  </dialog>
 </div>;
}

export default localized(PartsV47);
