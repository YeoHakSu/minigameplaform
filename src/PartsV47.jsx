import {localized,translate} from './i18n.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {PARTS,PART_OPTIONS,normalizeGrowth,drawParts,equipPart,sellPart,partTotals,relicLabEffects} from './games/star-breaker/core/growthV31.js';
import {createEquipmentDrawLoop,EQUIPMENT_DRAW_INTERVAL,sortEquipmentEntries} from './equipmentDrawV50.js';
import './EquipmentStorageV50.css';

const options=Object.fromEntries(PART_OPTIONS.map(v=>[v[0],v]));
const effect=(item,locale)=>options[item.key][2] ? fmt(options[item.key][2]*item.quality/100,locale):'0%';
const fmt=(n,locale)=>new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:3}).format(n/100);

function PartsV47({locale='ko',value,onChange,now}){
 const p=normalizeGrowth(value.growth,now),lab=relicLabEffects(p.relicLab);
 const [slot,setSlot]=useState(0),[details,setDetails]=useState(false),[showMounted,setShowMounted]=useState(true),[sort,setSort]=useState('quality'),[due,setDue]=useState(null),[clock,setClock]=useState(Date.now());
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
 const batch=Math.min(lab.batch,p.relicTickets);
 return <div className="sr48-relic sr50-equipment">
  <div className="sr35-relic-summary sr50-equipment-summary">
   <div><small>장비 뽑기권</small><strong>✧ {format(p.relicTickets)}</strong></div>
  </div>
  <section className="sr48-box sr50-mounted" aria-label="장착 장비">
   <button className="sr50-mounted-toggle" type="button" aria-expanded={showMounted} aria-controls="sr50-mounted-list" onClick={()=>setShowMounted(v=>!v)}><strong>장착 부위</strong><span>{mounted.length}/8 {showMounted?'▴':'▾'}</span></button>
   {showMounted&&<div id="sr50-mounted-list">
    {mounted.length?mounted.map(({part,item,i})=><button className="sr50-mounted-row" type="button" key={part[0]} aria-pressed={slot===i} onClick={()=>setSlot(i)}><span aria-hidden="true">{part[2]}</span><strong>{part[1]}</strong><small>{options[item.key][1]}</small><b>{effect(item,locale)}</b></button>):<small>장착한 장비가 없습니다.</small>}
   </div>}
  </section>

  {result?.count>0&&<details className="sr48-box sr50-equipment-results">
   <summary><strong>최근 장비 뽑기 결과</strong><small>{'획득 '+format(result.received??result.count)+'개 · 판매 '+format(result.recycled)+'개'}</small></summary>
   <small>{'골드 +'+format(Number((result.gold??result.recycled).toFixed(2)))}</small>
   <div className="sr48-rolls">{result.items?.filter(it=>PARTS[it.slot]&&options[it.key]).map((it,i)=><small key={i}><span>{PARTS[it.slot][1]}</span><span> · </span><span>{options[it.key][1]}</span><span>{' · '+fmt(it.quality,locale)}</span></small>)}</div>
  </details>}

  <div className="sr50-equipment-controls">
   <button className={'sr50-draw-control'+(running?' is-running':'')} aria-pressed={running} disabled={!running&&!batch} onClick={()=>{if(loop.current.isRunning())loop.current.stop();else if(batch)loop.current.start();}}>{(running?'뽑기 정지 · ':'장비 뽑기 · ')+format(inventoryCount)+'개'}</button>
   <button className="sr50-equipment-details" ref={detailsButton} aria-haspopup="dialog" onClick={()=>setDetails(true)}>세부 설정</button>
  </div>
  <small className="sr50-equipment-info">{'한 번에 최대 '+format(batch)+'개'}</small>
  <small className="sr50-equipment-info">3초마다 한 번 뽑습니다. 정지하면 다음 뽑기권은 사용하지 않습니다.</small>
  {running&&<div className="sr50-equipment-progress" aria-hidden="true"><i style={{width:progress+'%'}}/></div>}

  <div className="sr47-parts" aria-label="장비 부위 선택">
   {PARTS.map(([id,name,sym],i)=>{const item=p.partInventory[i].find(v=>v.id===p.partEquipped[i]);return <button key={id} aria-pressed={slot===i} onClick={()=>setSlot(i)}><b>{sym}</b><strong>{name}</strong><small>{item?options[item.key][1]:'미장착'}</small>{item&&<small>{effect(item,locale)}</small>}</button>;})}
  </div>

  <div className="sr48-box">
   <div className="sr50-equipment-list-head"><strong><span>{PARTS[slot][1]}</span>{' · '+format(entries.length)+'/'+format(lab.capacity)}</strong><select aria-label="정렬" value={sort} onChange={e=>setSort(e.target.value)}><option value="quality">품질순</option><option value="name">능력 이름순</option></select></div>
   <div className="sr47-equip">{entries.map(item=><div key={item.id} data-equipped={active===item.id}><div><strong><span>{options[item.key][1]}</span>{' '+effect(item,locale)}</strong><small><span>{'품질 '+fmt(item.quality,locale)}</span>{' · '}<span>{options[item.key][3]}</span></small></div><div className="sr48-actions"><button onClick={()=>saveGrowth(equipPart(p,slot,active===item.id?null:item.id))}>{active===item.id?'해제':'장착'}</button><button disabled={active===item.id} onClick={()=>saveGrowth(sellPart(p,slot,item.id))}>판매</button></div></div>)}</div>
   {!entries.length&&<small>장비를 뽑아 이 부위를 채우세요.</small>}
  </div>

  <div className="sr48-box"><strong>장착 장비 총 효과</strong>{PART_OPTIONS.filter(([k])=>total[k]>0).map(([k,n])=><small key={k}><span>{n}</span>{' · '+fmt(total[k]*100,locale)}</small>)}<small>{'누적 뽑기 '+format(p.partDraws)+' · 판매 '+format(p.partRecycled)}</small>{p.partMigrationRefund>0&&<small>{'전환 보상: 뽑기권 '+format(p.partMigrationRefund)+'장 지급 완료'}</small>}</div>

  <dialog className="sr50-equipment-dialog" aria-labelledby="sr50-equipment-dialog-title" ref={dialog} data-open={details} onCancel={e=>{e.preventDefault();closeDetails();}} onClick={e=>{if(e.target===e.currentTarget)closeDetails();}}>
   <div className="sr50-equipment-dialog-body">
    <header><strong id="sr50-equipment-dialog-title">장비 세부 설정</strong><button type="button" className="sr50-equipment-details" aria-label="닫기" onClick={closeDetails}>×</button></header>
    <div className="sr48-box">
     <label><input type="checkbox" checked={p.partAutoSale} onChange={e=>saveGrowth({...p,partAutoSale:e.target.checked})}/><span>품질 미달 자동 판매</span></label>
     <label><span>기준 품질</span><strong>{'품질 '+fmt(p.partSaleQuality,locale)+' 미만'}</strong><input aria-label="기준 품질" type="range" min="1" max="100" value={p.partSaleQuality} onChange={e=>saveGrowth({...p,partSaleQuality:Number(e.target.value)})}/></label>
     <small>능력 종류 무관 · 보관 초과 시 미장착 최저 품질 판매</small>
    </div>
    <section className="sr48-box" aria-label="능력·확률 정보">
     <strong>능력·확률 정보</strong><small>장비 뽑기권은 분당 1장, 최대 24시간까지 쌓입니다.</small>
     <small>{'8부위 각각 12.5% · 10능력 각각 10% · 품질 '+lab.quality+'~100%'}</small>
     {PART_OPTIONS.map(([k,n,max,desc])=><div className="sr50-odds-row" key={k}><strong><span>{n}</span>{' · '+fmt(100/PART_OPTIONS.length,locale)}</strong><small><span>{'최대 '+fmt(max,locale)}</span>{' · '}<span>{desc}</span></small></div>)}
    </section>
   </div>
  </dialog>
 </div>;
}

export default localized(PartsV47);
