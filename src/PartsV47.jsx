import {localized} from './i18n.jsx';
import React,{useState,useRef,useEffect} from 'react';
import {PARTS,PART_OPTIONS,normalizeGrowth,drawParts,equipPart,sellPart,partTotals,relicLabEffects} from './games/star-breaker/core/growthV31.js';
const options=Object.fromEntries(PART_OPTIONS.map(v=>[v[0],v])),fmt=n=>Number(n.toFixed(3))+'%',effect=item=>fmt(options[item.key][2]*item.quality/100);
function PartsV47({locale="ko",value,onChange,now}){
 const p=normalizeGrowth(value.growth,now),lab=relicLabEffects(p.relicLab),[slot,setSlot]=useState(0),[details,setDetails]=useState(false),[sort,setSort]=useState('quality'),[clock,setClock]=useState(Date.now()),lock=useRef(0);
 useEffect(()=>{const t=setInterval(()=>setClock(Date.now()),100);return()=>clearInterval(t)},[]);
 const remaining=Math.max(0,Math.max(lock.current,p.partDrawUntil)-Math.max(now,clock)),busy=remaining>0,last=p.lastPartDraw,total=partTotals(p),active=p.partEquipped[slot],entries=[...p.partInventory[slot]].sort((a,b)=>sort==='quality'?b.quality-a.quality:options[a.key][1].localeCompare(options[b.key][1],'ko')||b.quality-a.quality);
 const update=g=>onChange({...value,growth:g});
 const draw=()=>{const t=Date.now();if(t<Math.max(lock.current,p.partDrawUntil))return;const g=drawParts(p,lab.batch,t);if(g.lastPartDraw.count){lock.current=g.partDrawUntil;setClock(t);update(g);}};
 return <div className="sr48-relic">
 <div className="sr35-relic-summary"><div><small>유물 뽑기권</small><strong>✧ {p.relicTickets.toLocaleString(locale)}</strong></div><div><small>장착 부위</small><strong>{p.partEquipped.filter(Boolean).length}/8</strong></div></div>
 <small>매분 1장 · 24시간 보관 · 최소 품질 {lab.quality}%</small>
 <button className="sr48-draw" disabled={busy||!p.relicTickets} onClick={draw}>{busy?'유물 탐색 중 · '+(remaining/1000).toFixed(1)+'초':'✧ 유물 '+Math.min(lab.batch,p.relicTickets)+'개 뽑기'}</button>
 {busy?<div className="sr48-reveal" role="status"><span>◈ ◇ ◈</span><strong>유물 탐색 중</strong><div className="sr48-progress"><i style={{width:100*Math.max(0,1-remaining/lab.duration)+'%'}}/></div></div>:last?.count>0&&<div className="sr48-box"><strong>획득 {last.received??last.count}개 · 판매 {last.recycled}개</strong><small>골드 +{Number((last.gold??last.recycled).toFixed(2))}</small><div className="sr48-rolls">{last.items?.map((it,i)=><small key={i}>{PARTS[it.slot][1]} · {options[it.key]?.[1]} · {it.quality}%</small>)}</div></div>}
 <div className="sr48-box"><label><input disabled={busy} type="checkbox" checked={p.partAutoSale} onChange={e=>update({...p,partAutoSale:e.target.checked})}/> 품질 미달 자동 판매</label><label>기준 품질 <strong>{p.partSaleQuality}% 미만</strong><input disabled={busy} type="range" min="1" max="100" value={p.partSaleQuality} onChange={e=>update({...p,partSaleQuality:Number(e.target.value)})}/></label><small>능력 종류 무관 · 보관 초과 시 미장착 최저 품질 판매</small></div>
 <div className="sr47-parts">{PARTS.map(([id,name,sym],i)=>{const item=p.partInventory[i].find(v=>v.id===p.partEquipped[i]);return <button key={id} aria-pressed={slot===i} onClick={()=>setSlot(i)}><b>{sym}</b><strong>{name}</strong><small>{busy?'탐색 중':item?options[item.key][1]:'미장착'}</small>{item&&!busy&&<small>{effect(item)}</small>}</button>})}</div>
 {!busy&&<><div className="sr48-box"><strong>{PARTS[slot][1]} · {entries.length}/{lab.capacity}</strong><select value={sort} onChange={e=>setSort(e.target.value)}><option value="quality">품질순</option><option value="name">능력 이름순</option></select>
 <div className="sr47-equip">{entries.map(item=><div key={item.id} data-equipped={active===item.id}><div><strong>{options[item.key][1]} {effect(item)}</strong><small>품질 {item.quality}% · {options[item.key][3]}</small></div><div className="sr48-actions"><button onClick={()=>update(equipPart(p,slot,active===item.id?null:item.id))}>{active===item.id?'해제':'장착'}</button><button disabled={active===item.id} onClick={()=>update(sellPart(p,slot,item.id))}>판매</button></div></div>)}</div>{!entries.length&&<small>유물을 뽑아 이 부위를 채우세요.</small>}</div>
 <div className="sr48-box"><strong>장착 유물 총 효과</strong>{PART_OPTIONS.filter(([k])=>total[k]>0).map(([k,n])=><small key={k}>{n} · {fmt(total[k]*100)}</small>)}<small>누적 뽑기 {p.partDraws.toLocaleString(locale)} · 판매 {p.partRecycled.toLocaleString(locale)}</small>{p.partMigrationRefund>0&&<small>전환 보상: 뽑기권 {p.partMigrationRefund.toLocaleString(locale)}장 지급 완료</small>}</div></>}
 <button onClick={()=>setDetails(v=>!v)}>{details?'능력 범위 닫기':'능력·확률 보기'}</button>{details&&<div className="sr48-box"><small>8부위 각각 12.5% · 10능력 각각 10% · 품질 {lab.quality}~100%</small>{PART_OPTIONS.map(([k,n,max,desc])=><small key={k}>{n} · 최대 {max}% · {desc}</small>)}</div>}
 </div>;
}

export default localized(PartsV47);
