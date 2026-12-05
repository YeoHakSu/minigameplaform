import React,{useState} from 'react';
import {PARTS,RELIC_TYPES,OPTION_RANGES,normalizeGrowth,drawParts,equipPart,partTotals} from './games/star-breaker/core/growthV31.js';
const label=Object.fromEntries(RELIC_TYPES.map(([k,,n])=>[k,n]));
const fmt=(k,v)=>'+'+Number((v/100).toFixed(2))+(k==='crit'?'%p':'%');
const box={padding:8,border:'1px solid #50647e',background:'#152439',borderRadius:7,display:'grid',gap:6};
export default function PartsV47({value,onChange,now}){
 const p=normalizeGrowth(value.growth,now),[slot,setSlot]=useState(0),[order,setOrder]=useState('quality'),[details,setDetails]=useState(false),[skip,setSkip]=useState(true),[reveal,setReveal]=useState(false);
 const total=partTotals(p),inventory=p.partInventory[slot],active=p.partEquipped[slot],last=p.lastPartDraw;
 const draw=n=>{const g=drawParts(p,n,Date.now());if(g.lastPartDraw.count){onChange({...value,growth:g});setReveal(!skip);}};
 const equip=k=>onChange({...value,growth:equipPart(p,slot,k,Date.now())});
 const entries=Object.entries(inventory).sort(([a,x],[b,y])=>order==='option'?label[a].localeCompare(label[b],'ko'):y/OPTION_RANGES[b][1]-x/OPTION_RANGES[a][1]);
 return <div style={{display:'grid',gap:8}}>
 <div className="sr35-relic-summary"><div><small>장비 뽑기권</small><strong>✧ {p.relicTickets.toLocaleString()}</strong></div><div><small>장착 부위</small><strong>{p.partEquipped.filter(Boolean).length}/8</strong></div></div>
 <small>매분 1장 생산 · 하루 1,440장 · 최대 24시간 보관</small>
 <div className="sr47-draws">{[1,10,100,1000].map(n=><button key={n} disabled={p.relicTickets<n} onClick={()=>draw(n)}>{n.toLocaleString()}회</button>)}</div>
 <label style={{fontSize:11}}><input type="checkbox" checked={skip} onChange={e=>{setSkip(e.target.checked);setReveal(false);}}/> 뽑기 연출 생략</label>
 {last?.count>0&&<div style={box} role="status"><strong>{last.count.toLocaleString()}회 뽑기 · 최고 기록 {last.improved}개 갱신</strong><small>자동 재활용 {last.recycled}개 · 골드 +{last.recycled}</small>{last.last&&(skip||reveal)&&<small>최근 획득 · {PARTS[last.last.slot][1]} / {label[last.last.key]} {fmt(last.last.key,last.last.value)}</small>}{!skip&&reveal&&<button onClick={()=>setReveal(false)}>결과 닫기</button>}</div>}
 <div className="sr47-parts">{PARTS.map(([id,name,sym],i)=>{const k=p.partEquipped[i],v=p.partInventory[i][k];return <button key={id} aria-pressed={slot===i} onClick={()=>setSlot(i)}><b>{sym}</b><strong>{name}</strong><small>{k?label[k]:'미장착'}</small>{k&&<small>{fmt(k,v)}</small>}</button>})}</div>
 <div style={box}><strong>{PARTS[slot][1]} · 보관 옵션 {entries.length}/10</strong><small>각 부위·옵션의 최고 수치만 보관합니다. 같은 옵션은 자동으로 상위 수치 적용, 다른 옵션은 선택 장착합니다.</small><select aria-label="옵션 정렬" value={order} onChange={e=>setOrder(e.target.value)}><option value="quality">최대 수치 대비 품질순</option><option value="option">옵션 이름순</option></select>
 <div className="sr47-equip">{entries.map(([k,v])=><div key={k} data-equipped={active===k}><div><strong>{label[k]} {fmt(k,v)}</strong><small>최대 {fmt(k,OPTION_RANGES[k][1])} · 품질 {Math.round(v/OPTION_RANGES[k][1]*100)}%</small></div><button disabled={active===k} onClick={()=>equip(k)}>{active===k?'장착 중':'장착'}</button></div>)}</div>{!entries.length&&<small>뽑기를 통해 이 부위의 장비를 획득하세요.</small>}{active&&<button onClick={()=>equip(null)}>장착 해제</button>}</div>
 <div style={box}><strong>장착 장비 총 효과</strong>{RELIC_TYPES.filter(([k])=>total[k]>0).map(([k,,name])=><small key={k}>{name} · {fmt(k,Math.round(total[k]*10000))}</small>)}{!p.partEquipped.some(Boolean)&&<small>장착한 장비가 없습니다.</small>}<small>누적 뽑기 {p.partDraws.toLocaleString()} · 자동 재활용 {p.partRecycled.toLocaleString()}</small>{p.partMigrationRefund>0&&<small>기존 유물 전환 보상: 뽑기권 {p.partMigrationRefund.toLocaleString()}장 지급 완료</small>}</div>
 <button onClick={()=>setDetails(v=>!v)}>{details?'확률·수치 범위 닫기':'확률·수치 범위 보기'}</button>{details&&<div style={box}><small>8부위 각각 12.5% · 10옵션 각각 10% · 부위와 옵션은 독립 추첨</small><small>수치는 범위 안에서 낮은 값이 더 자주 나오도록 추첨됩니다.</small>{RELIC_TYPES.map(([k,,name])=><small key={k}>{name} {fmt(k,OPTION_RANGES[k][0])} ~ {fmt(k,OPTION_RANGES[k][1])}</small>)}</div>}
 </div>;
}
