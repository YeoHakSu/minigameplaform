import {localized,translate} from './i18n.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {PARTS,PART_OPTIONS,normalizeGrowth,drawParts,equipPart,sellPart,partTotals,relicLabEffects} from './games/star-breaker/core/growthV31.js';
import {createEquipmentDrawLoop,EQUIPMENT_DRAW_INTERVAL,sortEquipmentEntries} from './equipmentDrawV50.js';
import FacilityIconV51 from './FacilityIconV51.jsx';
import './EquipmentStorageV50.css';

const options=Object.fromEntries(PART_OPTIONS.map(v=>[v[0],v]));
const effect=(item,locale)=>options[item.key][2] ? fmt(options[item.key][2]*item.quality/100,locale):'0%';
const fmt=(n,locale)=>new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:3}).format(n/100);
const drawings={
 reactor:'M12 3c4 0 8 4 8 9s-4 9-8 9-8-4-8-9 4-9 8-9Zm-2 5 5-1-2 4h3l-6 6 2-5H9Z',
 barrel:'M3 11 13 7l5 2 1 4-9 6-3-3-3 1-2-3 1-3Zm14-2 4-2 2 4-4 2M7 12l4 4',
 drive:'M12 3 5 9l2 8 5-2 5 2 2-8-7-6ZM9 19l-2 3m5-3v3m3-3 2 3M9 9h6',
 armor:'M12 3c3 2 6 3 8 4l-1 8-7 6-7-6-1-8c2-1 5-2 8-4Zm0 3v11m-5-7 5-2 5 2',
 sensor:'M3 13a9 9 0 0 1 18 0m-14 0a5 5 0 0 1 10 0m-7 0a2 2 0 0 1 4 0m-2 1v6m-4 1h8',
 circuit:'M4 4h16v16H4Zm3 8h3v-4h4v8h3m-5-9V4m0 16v-3M4 7H2m20 0h-2',
 battery:'M5 7 19 6l1 14-15 1ZM9 7V4h6v2m-5 6h4m-2-2v4m-2 3h4',
 module:'M12 3 21 12 12 21 3 12Zm0 5 4 4-4 4-4-4Z',
 draw:'M12 2v5m0 10v5M2 12h5m10 0h5M12 6l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z',
 stop:'M6 6 18 5l1 13-13 1Z',
 settings:'M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-6 1v4'
};
const Pic=({name})=><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={drawings[name]}/></svg>;
const pageAt=(wanted,list)=>Math.min(wanted,Math.max(0,list.length-1));
function Pager({index,length,onChange,format}){
 if(length<2)return null;
 return <nav className="sr51-gear-pager" aria-label="장비 페이지"><button type="button" disabled={!index} onClick={()=>onChange(index-1)} aria-label="이전">‹</button><small>{format(index+1)} / {format(length)}</small><button type="button" disabled={index>=length-1} onClick={()=>onChange(index+1)} aria-label="다음">›</button></nav>;
}
const GearPager=localized(Pager);

function PartsV47({locale='ko',value,onChange,now}){
 const p=normalizeGrowth(value.growth,now),lab=relicLabEffects(p.relicLab);
 const [slot,setSlot]=useState(0),[details,setDetails]=useState(false),[showMounted,setShowMounted]=useState(true),[showRecent,setShowRecent]=useState(false),[itemPage,setItemPage]=useState(0),[recentPage,setRecentPage]=useState(0),[detailsTab,setDetailsTab]=useState('sale'),[oddsPage,setOddsPage]=useState(0),[effectsPage,setEffectsPage]=useState(0),[sort,setSort]=useState('quality'),[due,setDue]=useState(null),[clock,setClock]=useState(Date.now());
 const latest=useRef(null),loop=useRef(null),dialog=useRef(null),detailsButton=useRef(null);
 latest.current={value,onChange};
 function saveGrowth(growth){
  const current=latest.current,next={...current.value,growth};
  latest.current={...current,value:next};
  current.onChange(next);
 }
 if(!loop.current)loop.current=createEquipmentDrawLoop({
  onDue(next){setClock(Date.now());setDue(next);},
  onBatch(at){
   const current=normalizeGrowth(latest.current.value.growth,at);
   if(!current.relicTickets)return false;
   const next=drawParts(current,relicLabEffects(current.relicLab).batch,at);
   if(!next.lastPartDraw?.count)return false;
   saveGrowth(next);
   return next.relicTickets>0;
  }
 });
 useEffect(()=>()=>loop.current.stop(false),[]);
 const running=due!==null;
 useEffect(()=>{
  if(!running)return;
  const timer=setInterval(()=>setClock(Date.now()),100);
  return ()=>clearInterval(timer);
 },[running]);
 useEffect(()=>{
  const node=dialog.current;
  if(details&&node&&!node.open)node.showModal?.();
  if(!details&&node?.open)node.close();
 },[details]);
 const closeDetails=()=>{dialog.current?.close();setDetails(false);detailsButton.current?.focus();};
 const amount=new Intl.NumberFormat(locale);
 const format=n=>amount.format(n);
 const remaining=Math.max(0,due-Math.max(now,clock));
 const progress=Math.min(100,Math.max(0,100*(1-remaining/EQUIPMENT_DRAW_INTERVAL)));
 const result=p.lastPartDraw,active=p.partEquipped[slot],total=partTotals(p),inventoryCount=p.partInventory.reduce((n,items)=>n+items.length,0);
 const entries=sortEquipmentEntries(p.partInventory[slot],active,sort,(a,b)=>translate(options[a.key][1],locale).localeCompare(translate(options[b.key][1],locale),locale));
 const mounted=PARTS.flatMap((part,i)=>{const item=p.partInventory[i].find(x=>x.id===p.partEquipped[i]);return item?[{part,item,i}]:[];});
 const mountedParts=new Map(mounted.map(({i,item})=>[i,item]));
 const batch=Math.min(lab.batch,p.relicTickets);
 const latestItems=result?.count?result.items?.filter(it=>PARTS[it.slot]&&options[it.key])||[]:[];
 const recentIndex=pageAt(recentPage,latestItems),recent=latestItems[recentIndex];
 const itemIndex=pageAt(itemPage,entries),item=entries[itemIndex];
 const totalRows=PART_OPTIONS.filter(([k])=>total[k]>0);
 const effectIndex=pageAt(effectsPage,totalRows),currentEffect=totalRows[effectIndex];
 const odds=PART_OPTIONS[oddsPage];
 const selectSlot=i=>{setSlot(i);setItemPage(0);setShowRecent(false);};
 return <div className="sr50-equipment sr51-equipment">
  <div className="sr51-gear-wallet"><span><FacilityIconV51 kind="ticket" size={20}/>장비 뽑기권</span><b>{format(p.relicTickets)}</b></div>
  <section className="sr51-gear-mounted" aria-label="장착 장비">
   <button className="sr51-gear-disclosure" type="button" aria-expanded={showMounted} aria-controls="sr51-mounted-parts" onClick={()=>setShowMounted(v=>!v)}><strong>장착 부위</strong><span>{mounted.length}/8 {showMounted?'▴':'▾'}</span></button>
   <div className="sr51-gear-slots" id="sr51-mounted-parts" hidden={!showMounted} aria-label="장비 부위 선택">
    {PARTS.map(([id,name],i)=><button key={id} className="sr51-gear-slot" type="button" data-mounted={mountedParts.has(i)} aria-pressed={slot===i&&!showRecent} onClick={()=>selectSlot(i)}><Pic name={id}/><span>{name}</span></button>)}
   </div>
  </section>

  <button className="sr51-gear-disclosure sr51-gear-recent" type="button" onClick={()=>{setShowRecent(v=>!v);setRecentPage(0);}} aria-expanded={showRecent} aria-controls="sr51-gear-pane"><strong>최근 장비 뽑기 결과</strong><span>{result?.count>0?'+'+format(result.received??result.count)+' ':''}{showRecent?'▴':'▾'}</span></button>

  <section className="sr51-gear-pane" id="sr51-gear-pane" aria-label={showRecent?'최근 장비 뽑기 결과':'부위 보유 장비'}>
   {showRecent?(result?.count>0?<>
    <div className="sr51-gear-record"><strong>{'획득 '+format(result.received??result.count)+'개 · 판매 '+format(result.recycled)+'개'}</strong><small>{'골드 +'+format(Number((result.gold??result.recycled).toFixed(2)))}</small></div>
    {recent&&<div className="sr51-gear-record"><strong><span>{PARTS[recent.slot][1]}</span>{' · '}<span>{options[recent.key][1]}</span></strong><small>{'품질 '+fmt(recent.quality,locale)}</small></div>}
    <GearPager index={recentIndex} length={latestItems.length} onChange={setRecentPage} format={format}/>
   </>:<p className="sr51-gear-empty">최근 뽑기 결과가 없습니다.</p>):<>
    <div className="sr51-gear-pane-head"><strong><span>{PARTS[slot][1]}</span>{' · '+format(entries.length)+'/'+format(lab.capacity)}</strong><select aria-label="정렬" value={sort} onChange={e=>{setSort(e.target.value);setItemPage(0);}}><option value="quality">품질순</option><option value="name">능력 이름순</option></select></div>
    {!showMounted&&<select aria-label="장비 부위 선택" value={slot} onChange={e=>selectSlot(Number(e.target.value))}>{PARTS.map(([id,name],i)=><option key={id} value={i}>{name}</option>)}</select>}
    {item?<div className="sr51-gear-record sr51-gear-item" data-equipped={active===item.id} key={item.id}><strong><span>{options[item.key][1]}</span>{' '+effect(item,locale)}</strong><small>{'품질 '+fmt(item.quality,locale)}</small>
     <div className="sr51-gear-item-actions"><button type="button" onClick={()=>{saveGrowth(equipPart(p,slot,active===item.id?null:item.id));setItemPage(0);}}>{active===item.id?'해제':'장착'}</button><button type="button" disabled={active===item.id} onClick={()=>saveGrowth(sellPart(p,slot,item.id))}>판매</button></div>
    </div>:<p className="sr51-gear-empty">장비를 뽑아 이 부위를 채우세요.</p>}
    <GearPager index={itemIndex} length={entries.length} onChange={setItemPage} format={format}/>
   </>}
  </section>

  <div className="sr51-gear-bottom">
   <div className="sr51-gear-progress" aria-hidden="true"><i style={{width:(running?progress:0)+'%'}}/></div>
   <div className="sr51-gear-controls">
    <button className={'sr50-draw-control'+(running?' is-running':'')} aria-label={(running?'뽑기 정지 · ':'장비 뽑기 · ')+format(inventoryCount)+'개'} aria-pressed={running} disabled={!running&&!batch} onClick={()=>{if(loop.current.isRunning())loop.current.stop();else if(batch)loop.current.start();}}>{running?<Pic name="stop"/>:<FacilityIconV51 kind="crate" size={22} color="#c0d4ca"/>}<span>{running?'뽑기 정지':'장비 뽑기'}</span><b>{format(inventoryCount)}</b></button>
    <button className="sr50-equipment-details" ref={detailsButton} aria-haspopup="dialog" onClick={()=>{setDetailsTab('sale');setDetails(true);}}><Pic name="settings"/><span>세부 설정</span></button>
   </div>
  </div>

  <dialog className="sr50-equipment-dialog sr51-equipment-dialog" aria-labelledby="sr50-equipment-dialog-title" ref={dialog} data-open={details} onCancel={e=>{e.preventDefault();closeDetails();}} onClick={e=>{if(e.target===e.currentTarget)closeDetails();}}>
   <div className="sr51-gear-modal">
    <header><strong id="sr50-equipment-dialog-title">장비 세부 설정</strong><button type="button" className="sr50-equipment-details" aria-label="닫기" onClick={closeDetails}>×</button></header>
    <nav className="sr51-gear-modal-tabs" aria-label="장비 세부 설정">
     <button type="button" aria-pressed={detailsTab==='sale'} onClick={()=>setDetailsTab('sale')}>자동 판매</button>
     <button type="button" aria-pressed={detailsTab==='odds'} onClick={()=>setDetailsTab('odds')}>능력·확률 정보</button>
     <button type="button" aria-pressed={detailsTab==='effects'} onClick={()=>setDetailsTab('effects')}>총 효과</button>
    </nav>
    {detailsTab==='sale'?<div className="sr51-gear-modal-pane">
     <label><input type="checkbox" checked={p.partAutoSale} onChange={e=>saveGrowth({...p,partAutoSale:e.target.checked})}/><span>품질 미달 자동 판매</span></label>
     <label><span>기준 품질</span><strong>{'품질 '+fmt(p.partSaleQuality,locale)+' 미만'}</strong><input aria-label="기준 품질" type="range" min="1" max="100" value={p.partSaleQuality} onChange={e=>saveGrowth({...p,partSaleQuality:Number(e.target.value)})}/></label>
     <small>능력 종류 무관 · 보관 초과 시 미장착 최저 품질 판매</small>
    </div>:detailsTab==='odds'?<section className="sr51-gear-modal-pane" aria-label="능력·확률 정보">
     <small>장비 뽑기권은 분당 1장, 최대 24시간까지 쌓입니다.</small>
     <small>{'8부위 각각 12.5% · 10능력 각각 10% · 품질 '+lab.quality+'~100%'}</small>
     <div className="sr51-gear-record"><strong><span>{odds[1]}</span>{' · '+fmt(100/PART_OPTIONS.length,locale)}</strong><small><span>{'최대 '+fmt(odds[2],locale)}</span>{' · '}<span>{odds[3]}</span></small></div>
     <GearPager index={oddsPage} length={PART_OPTIONS.length} onChange={setOddsPage} format={format}/>
    </section>:<section className="sr51-gear-modal-pane" aria-label="장착 장비 총 효과">
     <small>{'누적 뽑기 '+format(p.partDraws)+' · 판매 '+format(p.partRecycled)}</small>
     {p.partMigrationRefund>0&&<small>{'전환 보상: 뽑기권 '+format(p.partMigrationRefund)+'장 지급 완료'}</small>}
     <small>{'한 번에 최대 '+format(batch)+'개'}</small>
     <small>3초마다 한 번 뽑습니다. 정지하면 다음 뽑기권은 사용하지 않습니다.</small>
     {currentEffect?<div className="sr51-gear-record"><strong><span>{currentEffect[1]}</span>{' · '+fmt(total[currentEffect[0]]*100,locale)}</strong><GearPager index={effectIndex} length={totalRows.length} onChange={setEffectsPage} format={format}/></div>:<small>장착한 장비가 없습니다.</small>}
    </section>}
   </div>
  </dialog>
 </div>;
}

export default localized(PartsV47);
