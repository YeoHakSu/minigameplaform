import {FollowerBulkControls,FollowerBulkResult} from './FollowerBulkDrawV79.jsx';
import useAndroidBack from './useAndroidBack.js';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import SlotLayouts,{SlotAreaSelector} from './SlotLayoutsV56.jsx';
import FollowerFormation,{FollowerSlotRows} from './FollowerFormationV66.jsx';
import FollowerCombinations from './FollowerCombinationsV67.jsx';
import {activeLayoutSlots,slotCopyKey} from './games/star-breaker/core/slotLayouts.js';
import DailyDungeonsV50 from './DailyDungeonsV50.jsx';
import './FollowersV50.css';
import {followerText} from './FollowerStringsV54.js';
import {localized,translate} from './i18n.jsx';
import PartsV47 from './PartsV47.jsx';
import ShopV36 from './ShopV36.jsx';
import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {BASIC,FOLLOWER_BY_ID,MAX_FOLLOWER_RANK,followerRank,ascensionProgress,legacyFollowerPower,normalizeGrowth,equipSlotLayout,upgradeFollowerSlot,GACHA_COST,drawRingLayouts,drawFollowerEggs,exchangeSlotShards,dismantleRingLayout,equipFollower,canSetFollowerSlot,setFollowerSlot,ascendFollower,abilityValues} from './games/star-breaker/core/growthV31.js';
const box={padding:9,border:'1px solid #405570',borderRadius:8,background:'#132239',display:'grid',gap:6,textAlign:'left'};
export function FollowerIcon({type,stars=0}){
 const glyph=followerGlyphPath(type),ink=followerVisualInk(type);
 return <svg width="44" height="48" viewBox="0 0 50 54" aria-hidden="true" data-follower-glyph={type}>
  <path transform="translate(25 29) scale(1.12)" d={glyph} fill="none" stroke={ink} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
  {stars>0&&<text x="25" y="9" textAnchor="middle" fill="#ffd966" fontSize="10">★{followerRank(stars)}</text>}
 </svg>;
}
function StageRecruitInfo(){
 return <div style={box}><small>일반 스테이지는 전투력을 시험하는 곳입니다. 부하 재료는 일일 던전에서 얻습니다.</small></div>;
}
function FollowerEggDraw({locale,balance,drawn,disabled,onDraw}){
 const [batch,setBatch]=useState(1);
 const t=key=>translate(key,locale),drawCost=GACHA_COST*batch;
 return <section className="sr56-slot-intro sr65-draw-panel sr65-follower-draw" aria-label={t('부하 뽑기')}>
  <div><strong>{t('부하 호출 칩')}</strong><b>{balance.toLocaleString(locale)} / {drawCost}</b></div>
  <div className="sr85-follower-draw-controls"><FollowerBulkControls locale={locale} balance={balance} price={GACHA_COST} count={batch} onCount={setBatch} disabled={disabled}/>
  <button type="button" data-follower-egg-draw disabled={disabled||balance<drawCost} onClick={()=>onDraw(batch)}>{t('부하 호출 · 칩 {count}개').replace('{count}',drawCost.toLocaleString(locale))}</button></div>
  <FollowerBulkResult ids={drawn} locale={locale} renderItem={id=><strong>{t(FOLLOWER_BY_ID[id].name)}</strong>}/>
 </section>;
}
function GrowthV31Panel({locale="ko",tab,value,onChange,onTrial,now,btn,askConfirm,onFollowerTab,onBetaDungeonReset,snapshot,equipmentDraw,disabled=false}){
 const p=normalizeGrowth(value.growth,now),[message,setMessage]=useState(''),[newDraw,setNewDraw]=useState(null),[selected,setSelected]=useState(''),[filter,setFilter]=useState('all'),[targetSlot,setTargetSlot]=useState(null),[popover,setPopover]=useState(''),[sort,setSort]=useState('level'),[relicSelected,setRelicSelected]=useState('');
 const [codexOpen,setCodexOpen]=useState(false),[inventoryOpen,setInventoryOpen]=useState(false),[detailOpen,setDetailOpen]=useState(false),[slotArea,setSlotArea]=useState(0),panelId=useId(),codexDialog=useRef(null),inventoryList=useRef(null),inventoryScroll=useRef(0);
 useAndroidBack(50,()=>{
  if(popover){setPopover('');return true;}
  if(detailOpen){setDetailOpen(false);return true;}
  if(codexOpen){setCodexOpen(false);return true;}
  return false;
 });
 const hangar=tab==='followers'||tab==='slots';
 const [slotGuide,setSlotGuide]=useState(()=>{try{return localStorage.getItem('sr88-follower-slot-guide')!=='1';}catch{return true;}});
 const dismissSlotGuide=()=>{setSlotGuide(false);try{localStorage.setItem('sr88-follower-slot-guide','1');}catch{}};
 useEffect(()=>{const dialog=codexDialog.current;if(codexOpen&&dialog&&!dialog.open)dialog.showModal();},[codexOpen]);
 useLayoutEffect(()=>{
  if(!inventoryOpen)return;
  const pane=inventoryList.current?.closest('.sr72-quick-pane');
  if(!pane)return;
  pane.scrollTop=inventoryScroll.current;
  const remember=()=>{inventoryScroll.current=pane.scrollTop;};
  pane.addEventListener('scroll',remember,{passive:true});
  return ()=>pane.removeEventListener('scroll',remember);
 },[inventoryOpen]);
 const nextLabel=u=>FOLLOWER_BY_ID[u.type].name+(u.stars?' ★'+followerRank(u.stars):'');
 const u=p.followers.find(v=>v.id===selected),ordered=[...p.followers].filter(v=>filter==='all'||!!FOLLOWER_BY_ID[v.type].a).sort((a,b)=>sort==='type'?a.type.localeCompare(b.type):b.stars-a.stars||b.xp-a.xp);
 const tile=(v,active,onClick,extra,locked=false)=><button key={v.id} type="button" className="sr40-tile" data-active={active} data-locked={locked} disabled={locked} style={{'--unit-color':FOLLOWER_BY_ID[v.type]?.hex||'#8197ae'}} onClick={onClick}><FollowerIcon type={v.type} xp={v.xp} stars={v.stars}/><strong>{FOLLOWER_BY_ID[v.type]?.name}</strong>{v.stars>0&&<small>★ {followerRank(v.stars)}</small>}{extra&&<em>{extra}</em>}</button>;
 const activeSlots=activeLayoutSlots(p.ringLayouts),[drawnSlot,setDrawnSlot]=useState(null);
 const anchor=useRef(null),equipButton=useRef(null),latest=useRef(null);
 latest.current={value,onChange,disabled};
 useEffect(()=>{
  if(!popover)return;
  anchor.current?.querySelector('[data-equip-slot]:not(:disabled)')?.focus({preventScroll:true});
  const outside=event=>{if(!anchor.current?.contains(event.target))setPopover('');};
  const escape=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();equipButton.current?.focus({preventScroll:true});setPopover('');}};
  document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',escape,true);
  return ()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape,true);};
 },[popover]);
 const t=(key,args={})=>followerText(key,locale,args);
 const label=id=>{const unit=p.followers.find(unit=>unit.id===id);return unit?translate(FOLLOWER_BY_ID[unit.type].name,locale)+(unit.stars?' ★'+followerRank(unit.stars):''):t('empty');};
 const formationChange=(slot,expected,mutate)=>{
  const state=latest.current;if(state.disabled)return;
  const current=normalizeGrowth(state.value.growth,Date.now());
  if(current.formation[slot]!==expected)return;
  const growth=mutate(current);if(growth!==current)state.onChange({...state.value,growth});
 };
 const removeFromSlot=(slot,id)=>askConfirm(t('unequip'),t('remove',{unit:label(id),slot:slot+1}),()=>formationChange(slot,id,g=>equipFollower(g,id,Date.now())),t('unequip'));
 const closeDetail=()=>{setDetailOpen(false);setPopover('');};
 const closeInventory=()=>{setInventoryOpen(false);closeDetail();};
 const chooseSlot=i=>{const id=p.formation[i];setPopover('');if(!id){setTargetSlot(i);setSelected('');setDetailOpen(false);setInventoryOpen(true);return;}if(targetSlot===i&&selected===id&&!disabled){closeInventory();removeFromSlot(i,id);return;}setTargetSlot(i);setSelected(id);setDetailOpen(true);};
 const chooseOwned=id=>{setSelected(id);setPopover('');setDetailOpen(true);};
 const assign=(slot,id)=>{
  if(disabled||!canSetFollowerSlot(p,id,slot)||p.equipped.includes(id))return;
  const old=p.formation[slot];setPopover('');
  const apply=()=>formationChange(slot,old,g=>canSetFollowerSlot(g,id,slot)&&!g.equipped.includes(id)?setFollowerSlot(g,id,slot,Date.now()):g);
  if(old){closeInventory();askConfirm(t('replace'),t('swap',{slot:slot+1,old:label(old),unit:label(id)}),apply,t('replace'));}else{apply();closeInventory();}
 };

 const count=n=>n.toLocaleString(locale);
 const drawEgg=batch=>{
  const current=latest.current;if(current.disabled)return;
  const result=drawFollowerEggs(current.value.growth,batch,Math.random,Date.now());
  if(!result.items.length)return;
  current.onChange({...current.value,growth:result.growth});
  setNewDraw(result.items.map(item=>item.received));
 };
 const dismantle=(id,ring,copy,quantity,level)=>{
  if(!askConfirm||disabled)return;
  askConfirm(translate('슬롯 분해',locale),translate('선택한 슬롯을 잃는 대신 같은 영역의 조각을 돌려받습니다.',locale),()=>{
   const current=latest.current;if(current.disabled)return;
   const ts=Date.now(),p=normalizeGrowth(current.value.growth,ts);
   const levels=ring?p.outerSlotLevels:p.slotLevels, stock=ring?p.outerSlotInventory:p.slotInventory;
   if(stock?.[id]!==quantity||(levels?.[slotCopyKey(id,copy)]||0)!==level)return;
   const growth=dismantleRingLayout(p,id,ring,ts,copy);
   if((ring?growth.outerSlotInventory:growth.slotInventory)?.[id]!==quantity)
    current.onChange({...current.value,growth});
  },translate('분해',locale));
 };

 const ascensionLabel=(line,progress)=>translate(line,locale).replace('{need}',count(progress.need)).replace('{legacy}',count(progress.legacy)).replace('{have}',count(progress.available));
 const ascend=id=>{
  const unit=p.followers.find(v=>v.id===id),plan=ascensionProgress(p,id);
  if(!unit||!plan?.ready||!askConfirm)return;
  const detail=t('promotionConfirm',{need:count(plan.need)})
   +(plan.legacy?' '+ascensionLabel('재료 중 {legacy}기는 기존 성장 보너스를 보유하고 있습니다.',plan):'');
  closeInventory();
  askConfirm(t('followerPromotion'),detail,()=>{
   const current=latest.current;
   if(current.disabled)return;
   const growth=ascendFollower(current.value.growth,id,Date.now(),plan.ids);
   if(growth.followers.find(v=>v.id===id)?.stars!==unit.stars+1){setMessage(t('promotionChanged'));return;}
   current.onChange({...current.value,growth});
   setMessage(t('promotionDone'));
  },t('promote'));
 };

 return <>
 {hangar&&<>
  <div className={tab==='slots'?'sr85-formation-layout sr85-with-area':'sr85-formation-layout'}>
  <FollowerFormation campaign={value} growth={p} snapshot={snapshot} locale={locale} viewedArea={tab==='slots'?slotArea:null} selected={targetSlot} onSelect={slot=>{if(slotGuide)dismissSlotGuide();if(tab==='slots')onFollowerTab?.('followers');chooseSlot(slot);}} onOpenCodex={()=>{closeInventory();setCodexOpen(true);}}/>
   {tab==='slots'&&<SlotAreaSelector layer={slotArea} onLayerChange={setSlotArea} locale={locale} current={p.ringLayouts} copies={p.ringCopies} levels={p.slotLevels} outerLevels={p.outerSlotLevels}/>}
  </div>
  {slotGuide&&<aside className="sr88-slot-guide" role="note" aria-label={translate('부하 슬롯',locale)}>
    <div><strong>{translate('기체 그림에서 슬롯을 눌러 보세요.',locale)}</strong>
    <small>{translate('부하는 공격 방식을, 슬롯은 공격이 나가는 방향을 정합니다.',locale)}</small>
    <small>{translate('같은 영역에는 같은 종류를 한 번만 넣을 수 있고, 다른 영역에는 각각 배치할 수 있습니다.',locale)}</small></div>
    <button type="button" aria-label={translate('닫기',locale)} onClick={dismissSlotGuide}>×</button>
  </aside>}
  <div className="sr68-hangar-tabs" role="tablist" aria-label={translate('부하 격납고',locale)}>
   {['followers','slots'].map(key=><button key={key} type="button" role="tab" id={panelId+'-'+key} aria-controls={panelId+'-panel-'+key} aria-selected={tab===key} tabIndex={tab===key?0:-1}
    onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?'followers':e.key==='End'?'slots':key==='slots'?'followers':'slots';onFollowerTab?.(next);document.getElementById(panelId+'-'+next)?.focus();}}
    onClick={()=>{closeInventory();onFollowerTab?.(key);}}>{key==='followers'?t('followersTab'):translate('부하 슬롯',locale)}</button>)}
  </div>
  {codexOpen&&<dialog className="sr68-codex" aria-labelledby={panelId+'-codex'} ref={codexDialog} onCancel={()=>setCodexOpen(false)} onClose={()=>setCodexOpen(false)}
   onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close();}}>
    <div className="sr68-codex-page">
     <header><h2 id={panelId+'-codex'}>{translate('부하 도감',locale)}</h2><button type="button" autoFocus onClick={()=>codexDialog.current?.close()}>{translate('닫기',locale)}</button></header>
     <ul className="sr68-codex-list">{BASIC.map(type=><li key={type.id} data-follower-type={type.id}><FollowerIcon type={type.id}/><div><strong>{translate(type.name,locale)}</strong><small>{translate(type.role,locale)}</small></div></li>)}</ul>
     <FollowerCombinations locale={locale}/>
    </div>
   </dialog>}
 </>}
 {hangar&&<div role="tabpanel" hidden={tab!=='followers'} className="sr68-hangar-panel" id={panelId+'-panel-followers'} aria-labelledby={panelId+'-followers'}>{tab==='followers'&&<><FollowerSlotRows growth={p} locale={locale} selected={targetSlot} onSelect={chooseSlot}/><div className="sr72-follower-actions"><FollowerEggDraw locale={locale} balance={p.followerEggShards||0} drawn={newDraw} disabled={disabled} onDraw={drawEgg}/><button className="sr72-inventory-trigger" type="button" onClick={()=>{setTargetSlot(null);setInventoryOpen(true);}}>보유 부하 <b>{count(p.followers.length)}</b> <span aria-hidden="true">›</span></button></div>{message&&<small role="status" className="sr72-follower-message">{message}</small>}<FacilityQuickDialog open={inventoryOpen} onClose={closeInventory} title={translate("보유 부하",locale)} locale={locale}><div className="sr40-section-title"><small>{t('equipHint')}</small><button type="button" onClick={()=>setSort(sort==='level'?'type':'level')}>{sort==='level'?t('promotionSort'):'능력순'} ↕</button></div>{(p.ascensionStones||Object.values(p.xpTickets).some(Boolean))&&<small>기존 경험치권과 코어는 저장 기록에 남지만 더 이상 사용되지 않습니다.</small>}{message&&<p role="status">{message}</p>}<nav className="sr40-filters">{[['all','전체']].map(([id,n])=><button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{n}</button>)}</nav><div className="sr40-grid sr83-owned-units" ref={inventoryList}>{ordered.map(v=><div key={v.id} className="sr54-owned">{tile(v,selected===v.id,()=>chooseOwned(v.id),null)}</div>)}</div>{!ordered.length&&<p>표시할 부하가 없습니다.</p>}</FacilityQuickDialog><FacilityQuickDialog open={detailOpen&&!!u} onClose={closeDetail} title={u?translate(FOLLOWER_BY_ID[u.type].name,locale):''} locale={locale}>
{u&&(()=>{const m=FOLLOWER_BY_ID[u.type],v=abilityValues(u),plan=ascensionProgress(p,u.id);return <div className="sr40-detail" style={{'--unit-color':m.hex}} data-follower-detail><div className="sr40-detail-head"><FollowerIcon type={u.type} xp={u.xp} stars={u.stars}/><div><strong>{nextLabel(u)}</strong><small>{m.role}</small></div></div>{u.stars>MAX_FOLLOWER_RANK&&<small>{t('promotionLegacy')}</small>}{u.xp>0&&<small>{translate('기존 성장 보너스',locale)} +{Math.round(legacyFollowerPower(u.xp)*1000)/10}%</small>}<div className="sr40-metrics"><span>위력 <b>{Math.round(v.strength*100)}%</b></span><span>영역 변환 <b>100%</b></span>{(m.id==='homing'||m.a==='homing'||m.b==='homing')&&<span>유도 <b>{v.homingTurnRate.toFixed(2)} rad/s</b></span>}{(m.id==='green'||m.a==='green'||m.b==='green')&&Number.isFinite(v.brakeSlow)&&<span>{t('brakeDetail',{percent:Math.round(v.brakeSlow*100),seconds:v.brakeDuration})}</span>}</div><div className="sr40-actions"><small>{t('promotionRank',{rank:followerRank(u.stars)})} · {u.stars>=MAX_FOLLOWER_RANK?t('promotionMax'):ascensionLabel('같은 종류 재료 {have}/{need}기',plan)}</small>{btn(t('promote'),()=>ascend(u.id),disabled||!plan.ready)}{p.equipped.includes(u.id)&&btn(t('unequip'),()=>{const i=p.formation.indexOf(u.id);if(i<0)return;closeInventory();removeFromSlot(i,u.id);},disabled)}</div>{!p.equipped.includes(u.id)&&<div className="sr84-equip-controls" ref={anchor}>
  <button type="button" data-follower-equip ref={equipButton} disabled={disabled||!activeSlots.length} aria-expanded={popover===u.id}
   aria-controls={popover===u.id?panelId+'-equip':undefined} onClick={()=>setPopover(popover===u.id?'':u.id)}>{t('equip')}</button>
  {popover===u.id&&<div className="sr54-slots sr84-equip-slots" id={panelId+'-equip'} role="group" aria-label={t('pick')}>
   <strong>{t('pick')}</strong>
   <div>{activeSlots.map(i=>{
    const current=p.formation[i],allowed=canSetFollowerSlot(p,u.id,i),name=t('slot',{slot:i+1,unit:label(current)});
    return <button key={i} type="button" data-equip-slot={i+1} data-preferred={targetSlot===i} data-occupied={!!current}
     aria-label={allowed?name:name+' · '+t('duplicate')} title={allowed?name:t('duplicate')} disabled={disabled||!allowed} onClick={()=>assign(i,u.id)}>
      <b>{i+1}</b><span>{label(current)}</span>
    </button>;
   })}</div>
   {activeSlots.some(i=>!canSetFollowerSlot(p,u.id,i))&&<small>{t('duplicate')}</small>}
  </div>}
 </div>}
 </div>})()}
 </FacilityQuickDialog></>}</div>}
 {hangar&&<div role="tabpanel" hidden={tab!=='slots'} className="sr68-hangar-panel" id={panelId+'-panel-slots'} aria-labelledby={panelId+'-slots'}><SlotLayouts layer={slotArea} onLayerChange={setSlotArea} current={p.ringLayouts} copies={p.ringCopies} levels={p.slotLevels} gold={p.coins} stock={p.slotInventory} outerLevels={p.outerSlotLevels} outerStock={p.outerSlotInventory}
  innerShards={p.slot1Shards||0} outerShards={p.slot2Shards||0}
  result={drawnSlot} disabled={disabled} onDraw={(layer,batch)=>{
   const current=latest.current;if(current.disabled)return;
   const result=drawRingLayouts(current.value.growth,batch,Math.random,Date.now(),layer);
   if(result.ids.length){current.onChange({...current.value,growth:result.growth});setDrawnSlot(previous=>({...previous,[layer]:result.ids}));}
 }} onExchange={(direction,count)=>{
   const current=latest.current;if(!current.disabled)current.onChange({...current.value,growth:exchangeSlotShards(current.value.growth,direction,count,Date.now())});
 }} onDismantle={dismantle} onUpgrade={(id,copy,level,layer)=>{
   const current=latest.current;if(!current.disabled)current.onChange({...current.value,growth:upgradeFollowerSlot(current.value.growth,id,copy,level,Date.now(),layer)});
 }} onEquip={(layer,id,copy)=>{
   if(disabled||id===p.ringLayouts[layer]&&copy===p.ringCopies[layer])return;
   const apply=()=>{const current=latest.current;if(!current.disabled)current.onChange({...current.value,growth:equipSlotLayout(current.value.growth,layer,id,Date.now(),copy)});};
   if(equipSlotLayout(p,layer,id,now,copy).equipped.length<p.equipped.length&&askConfirm)
    askConfirm('부하 슬롯 교체','이 슬롯에 들어가지 않는 부하는 보유 목록으로 돌아갑니다.',apply,'교체');
   else apply();
 }}/></div>}
 {tab==='shop'&&<ShopV36 p={value} now={now} onChange={onChange} askConfirm={askConfirm}/>} 
 {tab==='relics'&&<PartsV47 equipmentDraw={equipmentDraw} value={value} onChange={onChange} now={now}/>}
 {tab==='trial'&&<DailyDungeonsV50 askConfirm={askConfirm} onBetaDungeonReset={onBetaDungeonReset} value={value} onChange={onChange} onTrial={onTrial} now={now} btn={btn} disabled={disabled}/>}


 </>;
}

export default localized(GrowthV31Panel);
export const StageRecruitReward=localized(StageRecruitInfo);
