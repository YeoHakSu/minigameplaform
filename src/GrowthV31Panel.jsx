import {FollowerBulkControls,FollowerBulkResult} from './FollowerBulkDrawV79.jsx';
import useAndroidBack from './useAndroidBack.js';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import SlotLayouts,{SlotAreaSelector} from './SlotLayoutsV56.jsx';
import FollowerFormation from './FollowerFormationV66.jsx';
import FollowerSlotPicker from './FollowerSlotPickerV93.jsx';
import FollowerMaterials from './FollowerMaterialsV93.jsx';
import {followerSlotChoices,groupedFollowers,materialAllocation} from './followerHangarV93.js';
import FollowerCombinations from './FollowerCombinationsV67.jsx';
import {activeLayoutSlots,slotCopyLocked} from './games/star-breaker/core/slotLayouts.js';
import DailyDungeonsV50 from './DailyDungeonsV50.jsx';
import './FollowersV50.css';
import {followerText} from './FollowerStringsV54.js';
import {localized,translate} from './i18n.jsx';
import PartsV47 from './PartsV47.jsx';
import ShopV36 from './ShopV36.jsx';
import React,{useEffect,useId,useRef,useState} from 'react';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {BASIC,FOLLOWER_BY_ID,MAX_FOLLOWER_RANK,AREA_FOLLOWER_UPGRADE_COST,followerRank,normalizeGrowth,equipSlotLayout,GACHA_COST,drawRingLayouts,drawFollowerEggs,exchangeSlotShards,setRingLayoutLock,equipFollower,canSetFollowerSlot,setFollowerSlot,investAreaFollowerMaterials} from './games/star-breaker/core/growthV31.js';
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
function GrowthV31Panel({locale="ko",tab,value,onChange,onTrial,now,btn,askConfirm,onBetaDungeonReset,snapshot,equipmentDraw,disabled=false}){
 const p=normalizeGrowth(value.growth,now),[newDraw,setNewDraw]=useState(null),[pickedSlot,setPickedSlot]=useState(null),[inspection,setInspection]=useState(null),[focusArea,setFocusArea]=useState(null),[pendingInvest,setPendingInvest]=useState(null);
 const [codexOpen,setCodexOpen]=useState(false),[inventoryOpen,setInventoryOpen]=useState(false),[slotInventoryOpen,setSlotInventoryOpen]=useState(false),[slotArea,setSlotArea]=useState(0),panelId=useId(),codexDialog=useRef(null);
 const [drawnSlot,setDrawnSlot]=useState(null),latest=useRef(null);
 latest.current={value,onChange,disabled};
 const hangar=tab==='followers'||tab==='slots',groups=groupedFollowers(p);
 const unitById=new Map(p.followers.map(unit=>[unit.id,unit]));
 const slots=activeLayoutSlots(p.ringLayouts);
 const closeInventory=()=>{setInventoryOpen(false);setInspection(null);setPendingInvest(null);};
 const inspect=(type,area=null,slot=null)=>{setPendingInvest(null);setInspection(v=>v?.type===type&&v.slot===slot?null:{type,area,slot,expanded:slot===null});};
 const inspected=inspection?.type&&groups.some(group=>group.type===inspection.type)?inspection:null;
 useAndroidBack(50,()=>{
  if(pickedSlot){setPickedSlot(null);return true;}
  if(pendingInvest){setPendingInvest(null);return true;}
  if(inspection){setInspection(null);return true;}
  if(codexOpen){setCodexOpen(false);return true;}
  return false;
 });
 const [slotGuide,setSlotGuide]=useState(()=>{try{return localStorage.getItem('sr88-follower-slot-guide')!=='1';}catch{return true;}});
 const dismissSlotGuide=()=>{setSlotGuide(false);try{localStorage.setItem('sr88-follower-slot-guide','1');}catch{}};
 useEffect(()=>{const dialog=codexDialog.current;if(codexOpen&&dialog&&!dialog.open)dialog.showModal();},[codexOpen]);
 const t=(key,args={})=>followerText(key,locale,args);
 const chooseSlot=(slot,anchor)=>{if(slotGuide)dismissSlotGuide();setFocusArea(Math.floor(slot/3));setPickedSlot({slot,...anchor});};
 const selectArea=area=>{setPickedSlot(null);setFocusArea(previous=>previous===area?null:area);};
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
 const invest=(type,area,quantity)=>{if(!latest.current.disabled)setPendingInvest({type,area,quantity});};
 const applyInvestment=()=>{
  const state=latest.current,request=pendingInvest;
  if(!request||state.disabled)return;
  const {type,area,quantity}=request,current=normalizeGrowth(state.value.growth,Date.now());
  const growth=investAreaFollowerMaterials(current,type,area,quantity,Date.now());
  setPendingInvest(null);
  if(growth.followers.length<current.followers.length)state.onChange({...state.value,growth});
 };
 const confirmInvestment=area=>pendingInvest&&pendingInvest.area===area&&<div className="sr94-material-confirm" role="group" aria-label={locale==='ko'?'부하 재료 사용':'Use follower materials'}>
  <span>{locale==='ko'?translate(FOLLOWER_BY_ID[pendingInvest.type].name,locale)+' 재료 '+pendingInvest.quantity+'기를 '+(area+1)+'번 영역에 사용합니다.':'Use '+pendingInvest.quantity+' materials on area '+(area+1)+'.'}</span>
  <button type="button" onClick={()=>setPendingInvest(null)}>{locale==='ko'?'취소':'Cancel'}</button>
  <button type="button" data-confirm-follower-invest onClick={applyInvestment}>{locale==='ko'?'사용':'Use'}</button>
 </div>;
 const count=n=>n.toLocaleString(locale);
 const drawEgg=batch=>{
  const current=latest.current;if(current.disabled)return;
  const result=drawFollowerEggs(current.value.growth,batch,Math.random,Date.now());
  if(!result.items.length)return;
  current.onChange({...current.value,growth:result.growth});
  setNewDraw(result.items.map(item=>item.received));
 };
 const toggleSlotLock=(id,copy,area,locked)=>{
  const current=latest.current;if(current.disabled)return;
  const next=typeof locked==='boolean'?locked:!slotCopyLocked(current.value.growth,area,id,copy);
  current.onChange({...current.value,growth:setRingLayoutLock(current.value.growth,area,id,copy,next,Date.now())});
 };

 return <>
 {hangar&&<>
  <div className="sr85-formation-layout sr93-hangar-board sr94-hangar-board">
   <SlotAreaSelector layer={focusArea} onLayerChange={selectArea} locale={locale} hideLevels current={p.ringLayouts} copies={p.ringCopies} levels={p.slotLevels} outerLevels={p.outerSlotLevels}/>
   <FollowerFormation campaign={value} growth={p} snapshot={snapshot} locale={locale} viewedArea={focusArea} selected={pickedSlot?.slot} onSelect={chooseSlot} onOpenCodex={()=>{closeInventory();setCodexOpen(true);}}/>
   {slotGuide&&<button type="button" className="sr93-formation-hint" onClick={dismissSlotGuide}>{translate('기체 그림에서 슬롯을 눌러 보세요.',locale)} <span aria-hidden="true">×</span></button>}
  </div>
  <div className="sr94-hangar-dock">
   <button type="button" aria-haspopup="dialog" data-open-followers onClick={()=>setInventoryOpen(true)}>{translate('부하',locale)}</button>
   <button type="button" aria-haspopup="dialog" data-open-slots onClick={()=>{setSlotArea(focusArea??0);setSlotInventoryOpen(true);}}>{translate('부하 슬롯',locale)}</button>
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
 {hangar&&<FacilityQuickDialog open={inventoryOpen} onClose={closeInventory} title={translate('부하',locale)} locale={locale}>
  <div className="sr94-follower-window">
   {[0,1].map(area=><section className="sr94-equipped-list" data-equipped-area={area+1} key={area}>
    <h3>{locale==='ko'?(area+1)+'번 장착 부하':'Equipped followers · Area '+(area+1)}</h3>
    <div className="sr94-equipped-row">
     {slots.filter(slot=>Math.floor(slot/3)===area).map(slot=>{
      const unit=unitById.get(p.formation[slot]),progress=unit?materialAllocation(p,unit.type,area):null;
      const rank=unit?Math.max(unit.stars,progress.rank):0;
      if(!unit)return <span className="sr94-empty-unit" key={slot}>{t('empty')}</span>;
      return <button type="button" key={slot} aria-expanded={inspected?.slot===slot} data-inspect-follower={slot+1} onClick={()=>inspect(unit.type,area,slot)}>
       <FollowerIcon type={unit.type} stars={rank}/><span>{translate(FOLLOWER_BY_ID[unit.type].name,locale)}</span><small>{progress.rank>=MAX_FOLLOWER_RANK?'MAX':progress.progress+'/'+AREA_FOLLOWER_UPGRADE_COST}</small>
      </button>;
     })}
     {!slots.some(slot=>Math.floor(slot/3)===area)&&<span className="sr94-empty-unit">{locale==='ko'?'장착 가능한 슬롯 없음':'No active slots'}</span>}
    </div>
    {inspected?.slot!==null&&inspected?.area===area&&(!inspected.expanded
     ?<button type="button" className="sr94-open-upgrade" data-show-follower-upgrade onClick={()=>setInspection(v=>({...v,expanded:true}))}>{locale==='ko'?'강화하기':'Upgrade'} ›</button>
     :<FollowerMaterials key={inspected.slot} area={area} growth={p} type={inspected.type} locale={locale} disabled={disabled} icon={<FollowerIcon type={inspected.type}/>} onInvest={invest} confirmation={confirmInvestment}/>)}
   </section>)}
   <section className="sr94-material-list">
    <h3>{locale==='ko'?'공용 재료':'Shared materials'}</h3>
    <div className="sr94-shared-materials" data-shared-material-row>
     {BASIC.map(type=><button type="button" key={type.id} data-follower-type={type.id} aria-expanded={inspected?.slot===null&&inspected.type===type.id} disabled={!groups.some(g=>g.type===type.id)} onClick={()=>inspect(type.id)}>
      <FollowerIcon type={type.id}/><small>{translate(type.name,locale)}</small><b>{count(materialAllocation(p,type.id,0).available)}</b>
     </button>)}
    </div>
    {inspected?.slot===null&&<FollowerMaterials key={inspected.type} growth={p} type={inspected.type} locale={locale} disabled={disabled} icon={<FollowerIcon type={inspected.type}/>} onInvest={invest} confirmation={confirmInvestment}/>}
   </section>
   {groups.some(g=>FOLLOWER_BY_ID[g.type]?.a)&&<details className="sr94-legacy-followers"><summary>{locale==='ko'?'이전 부하':'Legacy followers'}</summary>
    {groups.filter(g=>FOLLOWER_BY_ID[g.type]?.a).map(g=><div key={g.type}>
     <strong>{translate(FOLLOWER_BY_ID[g.type].name,locale)} ×{count(g.quantity)}</strong>
     <div className="sr93-legacy-equip">{slots.map(slot=>{
      const unit=g.units.find(u=>!p.equipped.includes(u.id)&&canSetFollowerSlot(p,u.id,slot));
      return <button type="button" key={slot} disabled={disabled||!unit} onClick={()=>{
       const state=latest.current;if(state.disabled)return;
       const current=normalizeGrowth(state.value.growth,Date.now());
       if(unit&&!current.equipped.includes(unit.id))state.onChange({...state.value,growth:setFollowerSlot(current,unit.id,slot,Date.now())});
      }}>{t('slot',{slot:slot+1,unit:t('equip')})}</button>;
     })}</div>
    </div>)}
   </details>}
   <FollowerEggDraw locale={locale} balance={p.followerEggShards||0} drawn={newDraw} disabled={disabled} onDraw={drawEgg}/>
  </div>
 </FacilityQuickDialog>}
 {hangar&&<SlotLayouts open={slotInventoryOpen} onClose={()=>setSlotInventoryOpen(false)} layer={slotArea} onLayerChange={setSlotArea} current={p.ringLayouts} copies={p.ringCopies} levels={p.slotLevels} gold={p.coins} stock={p.slotInventory} outerLevels={p.outerSlotLevels} outerStock={p.outerSlotInventory}
  locks={p.slotLocks} outerLocks={p.outerSlotLocks} onToggleLock={toggleSlotLock}
  equipDisplaces={(layer,id,copy)=>equipSlotLayout(p,layer,id,now,copy).equipped.length<p.equipped.length}
  innerShards={p.slot1Shards||0} outerShards={p.slot2Shards||0}
  result={drawnSlot} disabled={disabled} onDraw={(layer,batch)=>{
   const current=latest.current;if(current.disabled)return;
   const result=drawRingLayouts(current.value.growth,batch,Math.random,Date.now(),layer);
   if(result.ids.length){current.onChange({...current.value,growth:result.growth});setDrawnSlot(previous=>({...previous,[layer]:result.ids}));}
 }} onExchange={(direction,count)=>{
   const current=latest.current;if(!current.disabled)current.onChange({...current.value,growth:exchangeSlotShards(current.value.growth,direction,count,Date.now())});
 }} onEquip={(layer,id,copy)=>{
   if(disabled||id===p.ringLayouts[layer]&&copy===p.ringCopies[layer])return;
   const current=latest.current;if(!current.disabled)current.onChange({...current.value,growth:equipSlotLayout(current.value.growth,layer,id,Date.now(),copy)});
 }}/>}
 {tab==='shop'&&<ShopV36 p={value} now={now} onChange={onChange} askConfirm={askConfirm}/>} 
 {tab==='relics'&&<PartsV47 equipmentDraw={equipmentDraw} value={value} onChange={onChange} now={now}/>}
 {tab==='trial'&&<DailyDungeonsV50 askConfirm={askConfirm} onBetaDungeonReset={onBetaDungeonReset} value={value} onChange={onChange} onTrial={onTrial} now={now} btn={btn} disabled={disabled}/>}


 </>;
}

export default localized(GrowthV31Panel);
export const StageRecruitReward=localized(StageRecruitInfo);
