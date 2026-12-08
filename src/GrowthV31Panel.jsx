import {FollowerBulkControls,FollowerBulkResult} from './FollowerBulkDrawV79.jsx';
import useAndroidBack from './useAndroidBack.js';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import SlotLayouts,{SlotAreaSelector} from './SlotLayoutsV56.jsx';
import FollowerFormation from './FollowerFormationV66.jsx';
import FollowerSlotPicker from './FollowerSlotPickerV93.jsx';
import FollowerMaterials from './FollowerMaterialsV93.jsx';
import {followerSlotChoices,groupedFollowers} from './followerHangarV93.js';
import FollowerCombinations from './FollowerCombinationsV67.jsx';
import {activeLayoutSlots,slotCopyKey} from './games/star-breaker/core/slotLayouts.js';
import DailyDungeonsV50 from './DailyDungeonsV50.jsx';
import './FollowersV50.css';
import {followerText} from './FollowerStringsV54.js';
import {localized,translate} from './i18n.jsx';
import PartsV47 from './PartsV47.jsx';
import ShopV36 from './ShopV36.jsx';
import React,{useEffect,useId,useRef,useState} from 'react';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {BASIC,FOLLOWER_BY_ID,followerRank,normalizeGrowth,equipSlotLayout,upgradeFollowerSlot,GACHA_COST,drawRingLayouts,drawFollowerEggs,exchangeSlotShards,dismantleRingLayout,equipFollower,canSetFollowerSlot,setFollowerSlot,investAreaFollowerMaterials} from './games/star-breaker/core/growthV31.js';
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
 const p=normalizeGrowth(value.growth,now),[newDraw,setNewDraw]=useState(null),[pickedSlot,setPickedSlot]=useState(null),[selectedType,setSelectedType]=useState(null);
 const [codexOpen,setCodexOpen]=useState(false),[inventoryOpen,setInventoryOpen]=useState(false),[slotArea,setSlotArea]=useState(0),panelId=useId(),codexDialog=useRef(null);
 const [drawnSlot,setDrawnSlot]=useState(null),latest=useRef(null);
 latest.current={value,onChange,disabled};
 const hangar=tab==='followers'||tab==='slots',groups=groupedFollowers(p);
 const closeInventory=()=>{setInventoryOpen(false);setSelectedType(null);};
 useAndroidBack(50,()=>{
  if(pickedSlot){setPickedSlot(null);return true;}
  if(selectedType){setSelectedType(null);return true;}
  if(codexOpen){setCodexOpen(false);return true;}
  return false;
 });
 const [slotGuide,setSlotGuide]=useState(()=>{try{return localStorage.getItem('sr88-follower-slot-guide')!=='1';}catch{return true;}});
 const dismissSlotGuide=()=>{setSlotGuide(false);try{localStorage.setItem('sr88-follower-slot-guide','1');}catch{}};
 useEffect(()=>{const dialog=codexDialog.current;if(codexOpen&&dialog&&!dialog.open)dialog.showModal();},[codexOpen]);
 const t=(key,args={})=>followerText(key,locale,args);
 const chooseSlot=(slot,anchor)=>{if(slotGuide)dismissSlotGuide();if(tab==='slots')onFollowerTab?.('followers');setPickedSlot({slot,...anchor});};
 const selectArea=area=>{setPickedSlot(null);setSlotArea(area);};
 const assignFromPicker=type=>{
  const state=latest.current,slot=pickedSlot?.slot;
  if(state.disabled||!Number.isInteger(slot))return;
  const current=normalizeGrowth(state.value.growth,Date.now());
  const choice=followerSlotChoices(current,slot).find(v=>v.type.id===type);
  if(choice?.enabled&&!choice.selected)state.onChange({...state.value,growth:setFollowerSlot(current,choice.id,slot,Date.now())});
  setPickedSlot(null);
 };
 const removeFromPicker=()=>{
  const state=latest.current,slot=pickedSlot?.slot;
  if(!state.disabled&&Number.isInteger(slot)){
   const current=normalizeGrowth(state.value.growth,Date.now()),unit=current.formation[slot];
   if(unit)state.onChange({...state.value,growth:equipFollower(current,unit,Date.now())});
  }
  setPickedSlot(null);
 };
 const invest=(type,area,quantity)=>{
  const apply=()=>{
   const state=latest.current;if(state.disabled)return;
   const current=normalizeGrowth(state.value.growth,Date.now());
   const growth=investAreaFollowerMaterials(current,type,area,quantity,Date.now());
   if(growth.followers.length<current.followers.length)state.onChange({...state.value,growth});
  };
  const name=translate(FOLLOWER_BY_ID[type].name,locale),ko=locale==='ko';
  if(askConfirm)askConfirm(ko?'부하 재료 사용':'Use follower materials',
   ko?name+' 재료 '+quantity+'기를 '+(area+1)+'번 영역에 사용합니다.':('Use '+quantity+' '+name+' materials on area '+(area+1)+'.'),apply,ko?'사용':'Use');
  else apply();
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

 return <>
 {hangar&&<>
  <div className="sr68-hangar-tabs" role="tablist" aria-label={translate('부하 격납고',locale)}>
   {['followers','slots'].map(key=><button key={key} type="button" role="tab" id={panelId+'-'+key} aria-controls={panelId+'-panel-'+key} aria-selected={tab===key} tabIndex={tab===key?0:-1}
    onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?'followers':e.key==='End'?'slots':key==='slots'?'followers':'slots';onFollowerTab?.(next);document.getElementById(panelId+'-'+next)?.focus();}}
    onClick={()=>{closeInventory();setPickedSlot(null);onFollowerTab?.(key);}}>{key==='followers'?(locale==='ko'?'부하 배치':'Follower formation'):translate('부하 슬롯',locale)}</button>)}
  </div>
  <div className="sr85-formation-layout sr93-hangar-board">
   <SlotAreaSelector layer={slotArea} onLayerChange={selectArea} locale={locale} hideLevels current={p.ringLayouts} copies={p.ringCopies} levels={p.slotLevels} outerLevels={p.outerSlotLevels}/>
   <FollowerFormation campaign={value} growth={p} snapshot={snapshot} locale={locale} viewedArea={slotArea} selected={pickedSlot?.slot} onSelect={chooseSlot} onOpenCodex={()=>{closeInventory();setCodexOpen(true);}}/>
   {slotGuide&&<button type="button" className="sr93-formation-hint" onClick={dismissSlotGuide}>{translate('기체 그림에서 슬롯을 눌러 보세요.',locale)} <span aria-hidden="true">×</span></button>}
  </div>
  <FollowerSlotPicker {...{growth:p,selection:pickedSlot,locale,disabled}} onClose={()=>setPickedSlot(null)} onAssign={assignFromPicker} onRemove={removeFromPicker}/>
  {codexOpen&&<dialog className="sr68-codex" aria-labelledby={panelId+'-codex'} ref={codexDialog} onCancel={()=>setCodexOpen(false)} onClose={()=>setCodexOpen(false)}
   onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close();}}>
    <div className="sr68-codex-page">
     <header><h2 id={panelId+'-codex'}>{translate('부하 도감',locale)}</h2><button type="button" autoFocus onClick={()=>codexDialog.current?.close()}>{translate('닫기',locale)}</button></header>
     <ul className="sr68-codex-list">{BASIC.map(type=><li key={type.id} data-follower-type={type.id}><FollowerIcon type={type.id}/><div><strong>{translate(type.name,locale)}</strong><small>{translate(type.role,locale)}</small></div></li>)}</ul>
     <FollowerCombinations locale={locale}/>
    </div>
   </dialog>}
 </>}
 {hangar&&<div role="tabpanel" hidden={tab!=='followers'} className="sr68-hangar-panel" id={panelId+'-panel-followers'} aria-labelledby={panelId+'-followers'}>{tab==='followers'&&<>
 <div className="sr72-follower-actions sr93-follower-actions">
  <button className="sr72-inventory-trigger" type="button" onClick={()=>setInventoryOpen(true)}>{translate('보유 부하',locale)} <b>{count(p.followers.length)}</b> <span aria-hidden="true">›</span></button>
  <FollowerEggDraw locale={locale} balance={p.followerEggShards||0} drawn={newDraw} disabled={disabled} onDraw={drawEgg}/>
 </div>
 <FacilityQuickDialog open={inventoryOpen} onClose={closeInventory} title={translate('보유 부하',locale)} locale={locale}>
  {selectedType&&groups.some(group=>group.type===selectedType)?<>
   <button type="button" className="sr72-inventory-trigger" onClick={()=>setSelectedType(null)}>‹ {translate('보유 부하',locale)}</button>
   <FollowerMaterials key={selectedType} growth={p} type={selectedType} locale={locale} disabled={disabled} icon={<FollowerIcon type={selectedType}/>} onInvest={invest}/>
   {FOLLOWER_BY_ID[selectedType]?.a&&<div className="sr93-legacy-equip">
    {activeLayoutSlots(p.ringLayouts).map(slot=>{
     const unit=groups.find(group=>group.type===selectedType)?.units.find(u=>!p.equipped.includes(u.id)&&canSetFollowerSlot(p,u.id,slot));
     return <button type="button" key={slot} disabled={disabled||!unit} onClick={()=>{
      const state=latest.current;if(state.disabled)return;
      const current=normalizeGrowth(state.value.growth,Date.now());
      if(unit&&!current.equipped.includes(unit.id))state.onChange({...state.value,growth:setFollowerSlot(current,unit.id,slot,Date.now())});
     }}>{t('slot',{slot:slot+1,unit:t('equip')})}</button>;
    })}
   </div>}
  </>:<div className="sr93-owned-groups">
   {groups.map(g=><button key={g.type} type="button" data-follower-type={g.type} onClick={()=>setSelectedType(g.type)}><FollowerIcon type={g.type}/><strong>{translate(FOLLOWER_BY_ID[g.type].name,locale)}</strong><b>×{count(g.quantity)}</b></button>)}
   {!groups.length&&<p>{locale==='ko'?'보유한 부하가 없습니다.':'No followers owned.'}</p>}
  </div>}
 </FacilityQuickDialog>
 </>}</div>}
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
