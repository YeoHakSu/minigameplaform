import SlotLayouts,{SlotLayoutMap} from './SlotLayoutsV56.jsx';
import {activeLayoutSlots} from './games/star-breaker/core/slotLayouts.js';
import DailyDungeonsV50 from './DailyDungeonsV50.jsx';
import './FollowersV50.css';
import {followerText} from './FollowerStringsV54.js';
import {localized,translate} from './i18n.jsx';
import PartsV47 from './PartsV47.jsx';
import ShopV36 from './ShopV36.jsx';
import FollowerXpTickets from './FollowerXpTicketsV51.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {formationSlotColors} from './FormationSlotColorsV55.js';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {BASIC,FOLLOWERS,FOLLOWER_BY_ID,RELIC_TYPES,FUSION_COST,CAPTURE_LEVELS,SHAPE_LABELS,normalizeGrowth,equipSlotLayout,drawFollowerSlot,collectTime,shapeRates,colorRates,acquireFollower,buyFollower,equipFollower,setFollowerSlot,fusionPreview,fuseFollowers,ascendFollower,drawRelic,followerLevel,followerShape,xpAt,ASCEND_XP,XP_TICKETS,spendFollowerXpTicket,ascensionCost,SHOP_PRICE,TIME_INTERVAL,TIME_REWARD,relicEffects,abilityValues} from './games/star-breaker/core/growthV31.js';
const box={padding:9,border:'1px solid #405570',borderRadius:8,background:'#132239',display:'grid',gap:6,textAlign:'left'};
const button={padding:'8px 10px',borderRadius:7,border:'1px solid #647d9c',background:'#20496c',color:'#e4f5ff'};
export function FollowerIcon({type,stars=0}){
 const glyph=followerGlyphPath(type),ink=followerVisualInk(type);
 return <svg width="44" height="48" viewBox="0 0 50 54" aria-hidden="true" data-follower-glyph={type}>
  <path transform="translate(25 29) scale(1.12)" d={glyph} fill="none" stroke={ink} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
  {stars>0&&<text x="25" y="9" textAnchor="middle" fill="#ffd966" fontSize="10">★{stars}</text>}
 </svg>;
}
const FusionLine=localized(function FusionLine({type,result=false}){
 const m=FOLLOWER_BY_ID[type];
 if(!m?.a)return null;
 const ids=result?[m.a,m.b,m.id]:[m.a,m.b];
 return <div className="sr50-fusion-recipe"><small>{result?'합성 완료':'합성 재료'}</small>
 <div>{ids.map((key,i)=><React.Fragment key={key}>{i>0&&<span aria-hidden="true">{i===1?'＋':'→'}</span>}<span className="sr50-fusion-unit"><FollowerIcon type={key}/><b>{FOLLOWER_BY_ID[key].name}</b></span></React.Fragment>)}</div></div>;
});
function StageCaptureInfo({stage,growth}){const p=normalizeGrowth(growth),rates=shapeRates(stage,relicEffects(p).capture),colors=colorRates(stage);return <div style={box}><strong>스테이지 {stage} · 포획 정보</strong>{rates.map((n,i)=><small key={i}>{SHAPE_LABELS[i]} · {n?n.toFixed(3)+'%':'출현 불가'} · Lv.{CAPTURE_LEVELS[i]} 부하</small>)}<small>포획 대상 색상 확률 (조건부)</small><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{BASIC.map((m,i)=><small key={m.id} style={{color:m.hex}}>{m.name} {colors[i].toFixed(2)}%</small>)}</div></div>}
function GrowthV31Panel({locale="ko",tab,value,onChange,onTrial,now,btn,askConfirm,disabled=false}){
 const p=normalizeGrowth(value.growth,now),[first,setFirst]=useState(''),[second,setSecond]=useState(''),[message,setMessage]=useState(''),[newDraw,setNewDraw]=useState(null),[selected,setSelected]=useState(''),[catalog,setCatalog]=useState(''),[filter,setFilter]=useState('all'),[catalogFilter,setCatalogFilter]=useState('all'),[picking,setPicking]=useState(1),[targetSlot,setTargetSlot]=useState(null),[popover,setPopover]=useState(''),[sort,setSort]=useState('level'),[relicSelected,setRelicSelected]=useState('');
 const change=fn=>onChange({...value,growth:fn(p)}),available=collectTime(p,now),ticks=Math.floor((now-p.timeMark)/TIME_INTERVAL),timeLeft=Math.ceil((TIME_INTERVAL-(now-p.timeMark)%TIME_INTERVAL)/1000);
 const nextLabel=u=>FOLLOWER_BY_ID[u.type].name+' Lv.'+followerLevel(u.xp)+(u.stars?' ★'+u.stars:'');
 const pick=fn=>e=>fn(e.target.value);
 const [completedFusion,setCompletedFusion]=useState('');
 const f=fusionPreview(p,first,second),u=p.followers.find(v=>v.id===selected),cm=FOLLOWER_BY_ID[catalog],ordered=[...p.followers].filter(v=>filter==='all'||!!FOLLOWER_BY_ID[v.type].a).sort((a,b)=>sort==='type'?a.type.localeCompare(b.type):b.stars-a.stars||b.xp-a.xp),fusionPool=p.followers.filter(v=>BASIC.some(m=>m.id===v.type)),aUnit=p.followers.find(v=>v.id===first),bUnit=p.followers.find(v=>v.id===second),other=picking===1?bUnit:aUnit,eligible=v=>!other||v.id!==other.id&&v.type!==other.type&&v.stars===other.stars;
 const tile=(v,active,onClick,extra,locked=false)=><button key={v.id} type="button" className="sr40-tile" data-active={active} data-locked={locked} disabled={locked} style={{'--unit-color':FOLLOWER_BY_ID[v.type]?.hex||'#8197ae'}} onClick={onClick}><FollowerIcon type={v.type} xp={v.xp} stars={v.stars}/><strong>{FOLLOWER_BY_ID[v.type]?.name}</strong><small>Lv.{followerLevel(v.xp)}</small>{extra&&<em>{extra}</em>}</button>;
 const activeSlots=activeLayoutSlots(p.ringLayouts),[drawnSlot,setDrawnSlot]=useState(null);
 const anchor=useRef(null),latest=useRef(null);
 latest.current={value,onChange,disabled};
 useEffect(()=>{
  if(!popover)return;
  const outside=event=>{if(!anchor.current?.contains(event.target))setPopover('');};
  const escape=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();anchor.current?.querySelector('button')?.focus();setPopover('');}};
  document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',escape,true);
  return ()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape,true);};
 },[popover]);
 const t=(key,args={})=>followerText(key,locale,args);
 const label=id=>{const unit=p.followers.find(unit=>unit.id===id);return unit?translate(FOLLOWER_BY_ID[unit.type].name,locale)+' · Lv.'+followerLevel(unit.xp)+(unit.stars?' ★'+unit.stars:''):t('empty');};
 const formationChange=(slot,expected,mutate)=>{
  const state=latest.current;if(state.disabled)return;
  const current=normalizeGrowth(state.value.growth,Date.now());
  if(current.formation[slot]!==expected)return;
  const growth=mutate(current);if(growth!==current)state.onChange({...state.value,growth});
 };
 const removeFromSlot=(slot,id)=>askConfirm(t('unequip'),t('remove',{unit:label(id),slot:slot+1}),()=>formationChange(slot,id,g=>equipFollower(g,id,Date.now())),t('unequip'));
 const chooseSlot=i=>{const id=p.formation[i];setPopover('');if(!id){setTargetSlot(null);setSelected('');return;}if(targetSlot===i&&selected===id&&!disabled){removeFromSlot(i,id);return;}setTargetSlot(i);setSelected(id);};
 const chooseOwned=id=>{if(!disabled&&targetSlot===null&&selected===id&&!p.equipped.includes(id)){setPopover(id);return;}setTargetSlot(null);setSelected(id);setPopover('');};
 const assign=(slot,id)=>{
  if(disabled||!activeSlots.includes(slot)||!p.followers.some(unit=>unit.id===id)||p.equipped.includes(id))return;
  const old=p.formation[slot];setPopover('');
  const apply=()=>formationChange(slot,old,g=>g.followers.some(unit=>unit.id===id)&&!g.equipped.includes(id)?setFollowerSlot(g,id,slot,Date.now()):g);
  if(old)askConfirm(t('replace'),t('swap',{slot:slot+1,old:label(old),unit:label(id)}),apply,t('replace'));else apply();
 };

 return <>
 {tab==='followers'&&<><div className="sr40-summary"><strong>장착 {p.equipped.length}/{activeSlots.length} · 보유 {p.followers.length}</strong><span>◇ {p.coins.toLocaleString(locale)}</span></div><section className="sr40-formation"><div className="sr40-section-title"><strong>이중 부하 영역</strong><small>{t('hint')}</small></div><div className="sr41-formation"><SlotLayoutMap ids={p.ringLayouts} selected={targetSlot} numbered/><div className="sr41-layers">{[0,1].map(layer=><section key={layer}><small>{layer?'외부층 · 2차 변환':'내부층 · 1차 변환'}</small><div className="sr41-slot-row">{activeSlots.filter(i=>Math.floor(i/3)===layer).map(i=>{const id=p.formation[i],v=p.followers.find(x=>x.id===id);return <button type="button" className="sr41-slot" data-active={targetSlot===i} key={i} style={{'--unit-color':FOLLOWER_BY_ID[v?.type]?.hex||'#718da7'}} onClick={()=>chooseSlot(i)}><small className="sr55-slot-number" style={{color:formationSlotColors[i]}}>{i+1}번</small>{v?<FollowerIcon type={v.type} xp={v.xp} stars={v.stars}/>:<b>＋</b>}<span>{v?FOLLOWER_BY_ID[v.type].name:'빈 슬롯'}</span></button>})}</div></section>)}</div></div><small>{t('formation')}</small></section>{u&&(()=>{const lv=followerLevel(u.xp),m=FOLLOWER_BY_ID[u.type],start=xpAt(lv),end=xpAt(Math.min(100,lv+1)),v=abilityValues({...u,level:lv});return <div className="sr40-detail" style={{'--unit-color':m.hex}}><div className="sr40-detail-head"><FollowerIcon type={u.type} xp={u.xp} stars={u.stars}/><div><strong>{nextLabel(u)}</strong><small>{m.role}</small></div><button aria-label="상세 닫기" onClick={()=>{setSelected('');setTargetSlot(null);setPopover('');}}>×</button></div><FusionLine type={u.type}/><progress value={lv===100?1:Math.max(0,u.xp-start)} max={lv===100?1:Math.max(1,end-start)}/><small>EXP {u.xp.toLocaleString(locale)} · 다음까지 {Math.max(0,end-u.xp).toLocaleString(locale)}</small><FollowerXpTickets locale={locale} follower={u} name={m.name} stock={p.xpTickets} askConfirm={askConfirm} disabled={disabled} onSpend={(id,ticket,shown)=>{const current=p.followers.find(item=>item.id===id);if(!current||Math.min(XP_TICKETS[ticket],ASCEND_XP-current.xp)!==shown||!p.xpTickets[ticket])return;change(g=>spendFollowerXpTicket(g,id,ticket,Date.now()));}}/><div className="sr40-metrics"><span>위력 <b>{Math.round(v.strength*100)}%</b></span><span>영역 변환 <b>100%</b></span>{(m.id==='homing'||m.a==='homing'||m.b==='homing')&&<span>유도 <b>{v.homingTurnRate.toFixed(2)} rad/s</b></span>}</div><div className="sr40-actions">{btn(u.xp>=ASCEND_XP?'★ 승천 · '+ascensionCost(u.stars).toLocaleString(locale)+' + 코어 1':'Lv.100 승천',()=>askConfirm('부하 승천','골드 '+ascensionCost(u.stars).toLocaleString(locale)+'와 승천 코어 1개를 소모하고 Lv.1로 돌아갑니다.',()=>change(g=>ascendFollower(g,u.id,now)),'승천'),u.xp<ASCEND_XP||p.coins<ascensionCost(u.stars)||!p.ascensionStones||u.stars>=1000)}</div></div>})()}<div className="sr40-section-title"><strong>보유 부하</strong><select aria-label="정렬" value={sort} onChange={e=>setSort(e.target.value)}><option value="level">레벨순</option><option value="type">능력순</option></select></div><nav className="sr40-filters">{[['all','전체'],['fusion','합성형']].map(([id,n])=><button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{n}</button>)}</nav><div className="sr40-grid">{ordered.map(v=><div key={v.id} className="sr54-owned" ref={popover===v.id?anchor:null}>{tile(v,selected===v.id,()=>chooseOwned(v.id),null)}{popover===v.id&&!p.equipped.includes(v.id)&&<div className="sr54-slots" role="group" aria-label={t('pick')}><strong>{t('pick')}</strong><div>{activeSlots.map(i=><button key={i} type="button" data-occupied={!!p.formation[i]} aria-label={t('slot',{slot:i+1,unit:label(p.formation[i])})} title={label(p.formation[i])} onClick={()=>assign(i,v.id)}>{i+1}</button>)}</div></div>}</div>)}</div>{!ordered.length&&<p>표시할 부하가 없습니다.</p>}</>}
 {tab==='slots'&&<SlotLayouts current={p.ringLayouts} stock={p.slotInventory} tickets={p.slotTickets} result={drawnSlot} disabled={disabled} onDraw={()=>{
   const current=latest.current;if(current.disabled)return;
   const result=drawFollowerSlot(current.value.growth,Date.now());
   if(result.id){current.onChange({...current.value,growth:result.growth});setDrawnSlot(result.id);}
 }} onEquip={(layer,id)=>{
   if(disabled||id===p.ringLayouts[layer])return;
   const apply=()=>{const current=latest.current;if(!current.disabled)current.onChange({...current.value,growth:equipSlotLayout(current.value.growth,layer,id,Date.now())});};
   if(equipSlotLayout(p,layer,id,now).equipped.length<p.equipped.length)
    askConfirm('부하 슬롯 교체','이 슬롯에 들어가지 않는 부하는 보유 목록으로 돌아갑니다.',apply,'교체');
   else apply();
 }}/>}
 {tab==='fusion'&&<><section className="sr40-workbench"><div className="sr40-lab-label">FUSION CHAMBER</div><h3>부하 합성 작업대</h3><div className="sr40-rules"><span>성공 100%</span><span>평균 EXP</span><span>동일 승천</span><span>합성 코어 {p.fusionCores}개</span></div><div className="sr40-inputs">{[aUnit,bUnit].map((v,i)=><React.Fragment key={i}>{i===1&&<b className="sr40-plus">＋</b>}<button className="sr40-input" data-active={picking===i+1} onClick={()=>setPicking(i+1)} style={{'--unit-color':FOLLOWER_BY_ID[v?.type]?.hex||'#6bc6ee'}}><small>재료 0{i+1}</small>{v?<><FollowerIcon type={v.type} xp={v.xp} stars={v.stars}/><strong>{nextLabel(v)}</strong></>:<><b>＋</b><span>부하 선택</span></>}</button></React.Fragment>)}</div><div className="sr40-fusion-link">▼</div><div className="sr40-result" style={{'--unit-color':FOLLOWER_BY_ID[f?.type]?.hex||'#668aab'}}><small>예상 합성 결과 {f?'· 코어 '+FUSION_COST(f.stars)+'개 필요':''}</small>{f?<><FollowerIcon type={f.type} xp={f.xp} stars={f.stars}/><strong>{FOLLOWER_BY_ID[f.type].name} · Lv.{followerLevel(f.xp)}{f.stars?' ★'+f.stars:''}</strong><small>{FOLLOWER_BY_ID[f.type].role} · EXP {f.xp.toLocaleString(locale)}</small></>:<><b>◇</b><span>서로 다른 기본 부하 두 개를 선택하세요.</span></>}</div><div className="sr40-actions">{btn('자동 추천',()=>{for(const x of fusionPool){const y=fusionPool.find(v=>v.id!==x.id&&v.type!==x.type&&v.stars===x.stars);if(y){setFirst(x.id);setSecond(y.id);setPicking(1);return;}}},!fusionPool.some(x=>fusionPool.some(y=>x.type!==y.type&&x.stars===y.stars)))}{btn('선택 초기화',()=>{setFirst('');setSecond('');setPicking(1);},!first&&!second)}{btn('합성 실행',()=>{if(f)askConfirm('부하 합성','선택한 부하 2개와 합성 코어 '+FUSION_COST(f.stars)+'개가 소모됩니다.',()=>{const next=fuseFollowers(p,first,second,now);if(next.fusionsDone>p.fusionsDone){onChange({...value,growth:next});setCompletedFusion(f.type);}setFirst('');setSecond('');setPicking(1);},'합성');},!f||p.fusionCores<FUSION_COST(f.stars))}</div>{completedFusion&&<div role="status"><FusionLine type={completedFusion} result/></div>}</section><div className="sr40-section-title"><strong>재료 {picking} 선택</strong><small>기본 부하 · {fusionPool.length}기</small></div><div className="sr40-grid">{fusionPool.map(v=>tile(v,(picking===1?first:second)===v.id,()=>{if(picking===1){setFirst(v.id);setPicking(2);}else{setSecond(v.id);setPicking(1);}},null,!eligible(v)))}</div>{!fusionPool.length&&<p>기본 부하를 먼저 획득하세요.</p>}</>}
 {tab==='shop'&&<ShopV36 p={value} now={now} onChange={onChange} askConfirm={askConfirm}/>} 
 {tab==='relics'&&<PartsV47 value={value} onChange={onChange} now={now}/>} 
 {tab==='trial'&&<DailyDungeonsV50 value={value} onChange={onChange} onTrial={onTrial} now={now} btn={btn} disabled={disabled}/>}
 {tab==='collection'&&<><div className="sr40-summary"><strong>부하 도감</strong><span>{p.discoveries.length}/{FOLLOWERS.length} 획득</span></div><progress className="sr40-collection-progress" value={p.discoveries.length} max={FOLLOWERS.length}/><nav className="sr40-filters">{[['all','전체'],['owned','획득'],['locked','미획득'],['fusion','합성형']].map(([id,n])=><button key={id} aria-pressed={catalogFilter===id} onClick={()=>setCatalogFilter(id)}>{n}</button>)}</nav><div className="sr40-grid sr50-codex-grid">{FOLLOWERS.filter(m=>catalogFilter==='all'||(catalogFilter==='fusion'?m.a:catalogFilter==='owned'?p.discoveries.includes(m.id):!p.discoveries.includes(m.id))).map(m=><button key={m.id} className="sr40-tile" data-active={catalog===m.id} data-unowned={!p.discoveries.includes(m.id)} style={{'--unit-color':m.hex}} onClick={()=>setCatalog(m.id)}><FollowerIcon type={m.id}/><strong>{m.name}</strong><small>{p.discoveries.includes(m.id)?'✓ 획득':'◇ 미획득'}</small></button>)}</div>{cm&&<div className="sr40-detail" style={{'--unit-color':cm.hex}}><div className="sr40-detail-head"><FollowerIcon type={cm.id}/><div><strong>{cm.name}</strong><small>{p.discoveries.includes(cm.id)?'획득 완료':'미획득'}</small></div><button onClick={()=>setCatalog('')} aria-label="상세 닫기">×</button></div><p>{cm.role}</p>{cm.a?<FusionLine type={cm.id}/>:<small>획득 경로: 전투 포획 또는 상점 영입</small>}</div>}</>}

 </>;
}

export default localized(GrowthV31Panel);
export {LocalizedStageCaptureInfo as StageCaptureInfo};
const LocalizedStageCaptureInfo=localized(StageCaptureInfo);
