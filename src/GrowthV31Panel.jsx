import {presetRows,presetCampaign,editPreset,renamePreset,addPreset,copyPreset} from './arenaPresetsV203.js';
import './ArenaPresetsV203.css';
import {outerResearchCopy} from './outerResearchCopy.js';
import {rotateRing} from './games/star-breaker/core/slotLayouts.js';
import FollowerMedalPreview from "./FollowerMedalPreview.jsx";
import {FOLLOWER_DRAW_DISCOUNT_TECH,FOLLOWER_DRAW_EXTRA_TECH,SLOT_DRAW_DISCOUNT_TECH,SLOT_DRAW_EXTRA_TECH} from './games/star-breaker/core/followerDrawResearch.js';
import {labTechLevel} from './games/star-breaker/core/labV50.js';
import {DrawTicketAmount} from './DrawTicketV115.jsx';
import useSwipeTabsV108 from './useSwipeTabsV108.js';
import './FacilityDocksV108.css';
import './HangarSummaryV103.css';
import {displayAmount,walletAmount} from './walletAmountsV58.js';
import {hangarBaseStats} from './games/star-breaker/core/hangarStatsV103.js';
import DrawRevealV102 from './DrawRevealV102.jsx';
import {backdropDismiss} from './backdropDismissV101.js';
import useAndroidBack from './useAndroidBack.js';
import SlotLayouts,{SlotAreaSelector,HangarDrawControls} from './SlotLayoutsV56.jsx';
import FollowerFormation from './FollowerFormationV66.jsx';
import FollowerSlotPicker from './FollowerSlotPickerV93.jsx';
import FollowerInventory,{FollowerTrainingDialog} from './FollowerInventoryV160.jsx';
import {followerSlotChoices,slotFollowerCandidates} from './followerHangarV93.js';
import FollowerCombinations from './FollowerCombinationsV67.jsx';
import FollowerSlotCodex from './FollowerSlotCodexV111.jsx';
import {activeLayoutSlots,slotCopyLocked,slotDrawStatus,slotDrawOdds} from './games/star-breaker/core/slotLayouts.js';
import DailyDungeonsV50 from './DailyDungeonsV50.jsx';
import './FollowersV50.css';
import {followerText} from './FollowerStringsV54.js';
import {localized,translate} from './i18n.jsx';
import PartsV47 from './PartsV47.jsx';
import ShopV36 from './ShopV36.jsx';
import React,{useEffect,useLayoutEffect,useId,useMemo,useRef,useCallback,useState} from 'react';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {BASIC,FOLLOWER_BY_ID,followerRank,normalizeGrowth,equipSlotLayout,canEquipSlotLayout,unequipSlotLayout,GACHA_COST,drawRingLayouts,drawFollowerEggs,promoteSlotDraw,duplicateSlotQuote,duplicateSlotBatchQuote,reinforceSlotDuplicates,batchReinforceSlotDuplicates,setRingLayoutLock,equipFollower,canSetFollowerSlot,setFollowerSlot} from './games/star-breaker/core/growthV31.js';
const box={padding:9,border:'1px solid #405570',borderRadius:8,background:'#132239',display:'grid',gap:6,textAlign:'left'};
function HangarRotationArrow({clockwise=false}){
 const shaft=clockwise?'M25.697 10.778 A10.7 10.7 0 0 1 16 26':'M10.778 25.697 A10.7 10.7 0 0 0 26 16';
 // The open chevron shares the arc endpoint and follows its tangent.
 const tip=clockwise?'M20.3 22.9 16 26 20.3 29.1':'M22.9 20.3 26 16 29.1 20.3';
 // Center the combined shaft and arrowhead after the ±45° icon rotation.
 const viewBox=clockwise?'0.739 6.734 34 34':'6.734 0.739 34 34';
 return <svg width="25" height="25" viewBox={viewBox} focusable="false" aria-hidden="true">
  <g transform={clockwise?'rotate(45 16 16)':'rotate(-45 16 16)'} fill="none" stroke="currentColor" strokeWidth="2.65" strokeLinecap="round" strokeLinejoin="round">
   <path d={shaft}/><path d={tip}/>
  </g>
 </svg>;
}

export function FollowerIcon({type,stars=0}){
 const glyph=followerGlyphPath(type),ink=followerVisualInk(type);
 return <svg width="44" height="48" viewBox="0 0 50 54" aria-hidden="true" data-follower-glyph={type}>
  <path transform="translate(25 29) scale(1.12)" d={glyph} fill="none" stroke={ink} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
  {stars>0&&<text x="25" y="9" textAnchor="middle" fill="#ffd966" fontSize="10">★{followerRank(stars)}</text>}
 </svg>;
}
function HangarStats({campaign,locale}){
 const base=useMemo(()=>hangarBaseStats(campaign),[campaign]),ko=locale==='ko';
 const n=value=>value.toLocaleString(locale,{maximumFractionDigits:1});
 const stats=[
  ['damage','공격력','Attack'],
  ['attackSpeed','공격속도','Attack speed',ko?'회/초':'/s'],
  ['maxHp','최대 체력','Max HP'],
  ['regen','초당 회복','Regen',ko?' /초':'/s'],
  ['crit','치명타 확률','Crit chance','%'],
  ['critDamage','치명타 피해','Crit damage','%'],
 ];
 return <div className="sr103-hangar-stats">
  <section className="sr96-equipped-effects" aria-label={ko?'기체 기본 능력':'Base ship stats'} data-hangar-base-stats>
   <strong>{ko?'기체 기본 능력':'Base ship stats'}</strong>
   <ul>{stats.map(([key,label,en,suffix=''])=><li key={key}><span>{ko?label:en}</span><b title={['damage','maxHp','regen'].includes(key)?walletAmount(base[key],locale).exact+suffix:undefined}>{['damage','maxHp','regen'].includes(key)?displayAmount(base[key],locale):n(base[key]*(suffix==='%'?100:1))}{suffix}</b></li>)}</ul>
  </section>
 </div>;
}
function HangarDrawBalances({growth,locale}){

 return <div className="sr113-hangar-wallet" role="group" aria-label={locale==='ko'?'뽑기 재화':'Draw currencies'}>
  {[growth.followerEggShards,growth.slotShards].map((value,index)=>{
   return <span key={index} className="sr113-hangar-balance" data-draw-balance={index===0?'followers':'slots'}>
    <DrawTicketAmount kind={index===0?'follower':'slot'} locale={locale} amount={value}/>
   </span>;
  })}
 </div>;
}
function StageRecruitInfo({locale='ko',cleared}){
 const messages={
  ko:['최종 보스를 쓰러뜨리고 다음 스테이지를 여세요. 챕터를 클리어하면 새로운 우주 구역으로 진입합니다.','키운 기체로 다시 도전해 더 빠른 기록을 노려보세요.'],
  en:['Defeat the final boss to unlock the next stage. Clear the chapter to enter a new region.','Bring your upgraded ship back and aim for a faster clear.'],
  ja:['最終ボスを倒して次のステージへ。チャプターをクリアして新たな宇宙エリアに進みましょう。','強化した機体でもう一度挑戦し、最速クリアを目指しましょう。'],
  'zh-CN':['击败最终首领以解锁下一关。通关章节即可进入新的星域。','驾驶强化后的机体再次挑战，争取更快通关。'],
  es:['Derrota al jefe final para abrir la siguiente fase. Completa el capítulo para entrar en otra región.','Vuelve con tu nave mejorada e intenta superar tu tiempo.'],
  fr:['Battez le boss final pour ouvrir le niveau suivant. Terminez le chapitre pour explorer une nouvelle région.','Revenez avec votre vaisseau amélioré et tentez un meilleur temps.'],
  de:['Besiege den Endboss, um die nächste Stufe zu öffnen. Schließe das Kapitel ab, um eine neue Region zu erreichen.','Kehre mit deinem verbesserten Schiff zurück und versuche, deine Bestzeit zu schlagen.'],
  pt:['Derrote o chefe final para liberar a próxima fase. Conclua o capítulo para entrar em uma nova região.','Volte com sua nave melhorada e tente bater seu tempo.'],
 };
 return <div style={box}><small>{(messages[locale]??messages.en)[cleared?1:0]}</small></div>;
}
function FollowerEggDraw({locale,balance,disabled,onDraw,discountLevel,reserveBack}){
 const [batch,setBatch]=useState(1);
 return <div className="sr101-hangar-draw" role="group" data-hangar-draw="followers" aria-label={translate('부하 뽑기',locale)}>
  <HangarDrawControls locale={locale} balance={balance} price={GACHA_COST} discountLevel={discountLevel} batch={batch} onCount={setBatch} disabled={disabled} onDraw={onDraw} reserveBack={reserveBack} follower/>
 </div>;
}
function GrowthV31Panel({locale="ko",tab,value,onChange,onTrial,now,btn,askConfirm,onBetaDungeonReset,initialDungeonId,snapshot,equipmentDraw,reserveHangarBack,hangarSection,onHangarSection,onStarterPicker,starterActive=false,disabled=false}){
 const p=useMemo(()=>normalizeGrowth(value.growth,now),[value.growth,Math.floor((now+9*3600000)/86400000)]),[pickedSlot,setPickedSlot]=useState(null),[inspection,setInspection]=useState(null),[focusArea,setFocusArea]=useState(null),[training,setTraining]=useState(false);
 const inspectFollower=useCallback(id=>{setInspection(id);setTraining(false);},[]);
 const [followerResults,setFollowerResults]=useState(null);
 const [codexOpen,setCodexOpen]=useState(false),[codexTab,setCodexTab]=useState(0),[innerHangarView,setInnerHangarView]=useState(null),panelId=useId(),codexDialog=useRef(null);
 const hangarView=onHangarSection?hangarSection:innerHangarView;
 const setHangarView=onHangarSection??setInnerHangarView;
 const latest=useRef(null);
 latest.current={value,onChange,disabled,starterActive};
 const hangar=tab==='followers'||tab==='slots';
 const slots=activeLayoutSlots(p.ringLayouts);
 const researchLocked=p.outerResearchRequired&&!p.slotOuterUnlocked;
 const guideSlots=starterActive&&p.starterFollowerV157?slots.filter(slot=>canSetFollowerSlot(p,p.starterFollowerV157,slot)):[];
 const guideSlot=guideSlots.find(slot=>!p.formation[slot])??guideSlots[0];

 const toggleHangarView=view=>{
  setInspection(null);setTraining(false);setPickedSlot(null);setFollowerResults(null);
  setHangarView(current=>current===view?null:view);
 };
 const swipeHangar=useSwipeTabsV108(direction=>{
  if(hangarView==='followers'&&direction===1)toggleHangarView('slots');
  if(hangarView==='slots'&&direction===-1)toggleHangarView('followers');
 },!onHangarSection&&Boolean(hangarView)&&!pickedSlot&&!codexOpen&&!inspection&&!followerResults);
 useAndroidBack(47,()=>{
  if(followerResults){setFollowerResults(null);return true;}
  if(pickedSlot){setPickedSlot(null);return true;}
  if(inspection){if(training)setTraining(false);else setInspection(null);return true;}
  if(codexOpen){setCodexOpen(false);return true;}
  if(hangarView){setHangarView(null);return true;}
  return false;
 });
 const [slotGuide,setSlotGuide]=useState(()=>{try{return localStorage.getItem('sr88-follower-slot-guide')!=='1';}catch{return true;}});
 const dismissSlotGuide=()=>{setSlotGuide(false);try{localStorage.setItem('sr88-follower-slot-guide','1');}catch{}};
 useEffect(()=>{const dialog=codexDialog.current;if(codexOpen&&dialog&&!dialog.open)dialog.showModal();},[codexOpen]);
 useLayoutEffect(()=>{onStarterPicker?.(Boolean(pickedSlot));},[pickedSlot,onStarterPicker]);
 const chooseSlot=(slot,anchor)=>{if(slotGuide)dismissSlotGuide();setFocusArea(Math.floor(slot/3));setPickedSlot({slot,...anchor});};
 const selectArea=area=>{setPickedSlot(null);setFocusArea(previous=>previous===area?null:area);};
 const assignFromPicker=(type,instanceId)=>{
  const state=latest.current,slot=pickedSlot?.slot;
  if(state.disabled||!Number.isInteger(slot))return;
  const current=normalizeGrowth(state.value.growth,Date.now());
  const choice=followerSlotChoices(current,slot,state.starterActive?current.starterFollowerV157:null).find(v=>v.type.id===type);
  const instance=instanceId&&!state.starterActive?slotFollowerCandidates(current,slot,type).find(row=>row.id===instanceId&&row.enabled):null;
  const id=instanceId?instance?.id:choice?.enabled&&!choice.selected?choice.id:null;
  if(id)state.onChange({...state.value,growth:setFollowerSlot(current,id,slot,Date.now())});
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
 const drawResearch=(campaign,slot=false)=>({
  discountLevel:labTechLevel(campaign,slot?SLOT_DRAW_DISCOUNT_TECH:FOLLOWER_DRAW_DISCOUNT_TECH),
  extraLevel:labTechLevel(campaign,slot?SLOT_DRAW_EXTRA_TECH:FOLLOWER_DRAW_EXTRA_TECH),
 });
 const drawEgg=batch=>{
  const current=latest.current;if(current.disabled||followerResults)return;
  const result=drawFollowerEggs(current.value.growth,batch,Math.random,Date.now(),{...drawResearch(current.value),autoEquip:!current.starterActive,starterDraw:current.starterActive});
  if(!result.items.length)return;
  if(current.starterActive)result.growth.starterFollowerV157=result.items[0].id;
  current.onChange({...current.value,growth:result.growth});
  setFollowerResults(result.items);
 };
 const toggleSlotLock=(id,copy,locked)=>{
  const current=latest.current;if(current.disabled)return;
  const next=typeof locked==='boolean'?locked:!slotCopyLocked(current.value.growth,0,id,copy);
  current.onChange({...current.value,growth:setRingLayoutLock(current.value.growth,0,id,copy,next,Date.now())});
 };

 return <>
 {hangar&&<div className="sr95-hangar" data-hangar-view={hangarView??"formation"} {...swipeHangar}>
 {hangarView===null&&<div className="sr93-hangar-board sr94-hangar-board">
   <FollowerFormation campaign={value} growth={p} snapshot={snapshot} locale={locale} viewedArea={focusArea} selected={pickedSlot?.slot} guideSlot={guideSlot} onSelect={chooseSlot} headerBalances={<HangarDrawBalances growth={p} locale={locale}/>} onOpenCodex={()=>{setCodexTab(0);setCodexOpen(true);}} rotationControls={
    <div className="sr-ring-rotation" role="group" aria-label={locale==='ko'?'선택 영역 회전':'Rotate selected area'}>
     <button type="button" aria-label={locale==='ko'?'반시계 방향 30도':'Rotate 30 degrees counterclockwise'} disabled={disabled||focusArea===null||!p.ringLayouts[focusArea]}
      onClick={()=>onChange({...value,growth:rotateRing(p,focusArea,-1)})}><HangarRotationArrow/></button>
     <button type="button" aria-label={locale==='ko'?'시계 방향 30도':'Rotate 30 degrees clockwise'} disabled={disabled||focusArea===null||!p.ringLayouts[focusArea]}
      onClick={()=>onChange({...value,growth:rotateRing(p,focusArea,1)})}><HangarRotationArrow clockwise/></button>
    </div>}/>
   <SlotAreaSelector outerResearchLocked={researchLocked} layer={focusArea} onLayerChange={selectArea} locale={locale} hideLevels/>
   {researchLocked&&<p className="sr-outer-research-hint">{outerResearchCopy('hint',locale)}</p>}
   <HangarStats campaign={value} locale={locale}/>
   {slotGuide&&<button type="button" className="sr93-formation-hint" onClick={dismissSlotGuide}>{translate('기체 그림에서 슬롯을 눌러 보세요.',locale)} <span aria-hidden="true">×</span></button>}
  </div>}
  <FollowerSlotPicker {...{growth:p,selection:pickedSlot,locale,disabled,starterActive,trainingFollower:starterActive?p.starterFollowerV157:null}} onClose={()=>setPickedSlot(null)} onAssign={assignFromPicker} onRemove={removeFromPicker}/>
  {codexOpen&&<dialog className="sr68-codex" aria-labelledby={panelId+'-codex'} ref={codexDialog} onCancel={e=>{if(e.target===e.currentTarget)setCodexOpen(false);}} onClose={e=>{if(e.target===e.currentTarget)setCodexOpen(false);}}
   {...backdropDismiss(()=>codexDialog.current?.close(),true)}>
    <div className="sr68-codex-page">
     <header><h2 id={panelId+'-codex'}>{translate('부하 도감',locale)}</h2><button type="button" autoFocus onClick={()=>codexDialog.current?.close()}>{translate('닫기',locale)}</button></header>
     <div className="sr111-codex-tabs" role="group" aria-label={translate('부하 도감',locale)}>
      {['부하','부하 슬롯'].map((label,index)=><button type="button" key={label} aria-pressed={codexTab===index} onClick={()=>setCodexTab(index)}>{translate(label,locale)}</button>)}
     </div>
     <div className="sr-codex-scroll" key={codexTab}>{codexTab===0?<><ul className="sr68-codex-list">{BASIC.map(type=><li key={type.id} data-follower-type={type.id}><FollowerMedalPreview type={type.id}/><div><strong>{translate(type.name,locale)}</strong><small>{translate(type.role,locale)}</small></div></li>)}</ul>
     <FollowerCombinations locale={locale}/></>:<FollowerSlotCodex growth={p} locale={locale}/>}</div>
    </div>
   </dialog>}
 {hangarView==='followers'&&<div className="sr94-follower-window sr95-follower-inline" aria-label={translate('부하',locale)}>
  <FollowerInventory growth={p} locale={locale} onInspect={inspectFollower}/>
   <FollowerEggDraw locale={locale} balance={p.followerEggShards||0} discountLevel={drawResearch(value).discountLevel} disabled={disabled} onDraw={drawEgg} reserveBack={reserveHangarBack}/>
  </div>}
 {followerResults&&hangarView==='followers'&&<DrawRevealV102 title={locale==='ko'?'부하 뽑기 결과':'Follower draw results'} locale={locale} starterFollowerGuide={Boolean(starterActive&&followerResults.length===1&&followerResults[0].id===p.starterFollowerV157)} close={()=>setFollowerResults(null)}
  describe={index=>{const type=followerResults[index]?.received,item=FOLLOWER_BY_ID[type];if(!item)return null;
   return {title:translate(item.name,locale),body:<section className="sr144-draw-explanation" data-follower-draw-info={type}>
    <FollowerMedalPreview type={type}/><strong>{translate(item.role,locale)}</strong><p>{followerText('effect_'+type,locale)}</p>
   </section>};
  }}
  items={followerResults.map(({received})=><React.Fragment><FollowerMedalPreview type={received}/><strong>{translate(FOLLOWER_BY_ID[received].name,locale)}</strong></React.Fragment>)}/>}
 <FollowerTrainingDialog id={hangarView==='followers'&&!followerResults?inspection:null} growth={p} locale={locale} disabled={disabled||starterActive}
  training={training} onTraining={setTraining} onClose={()=>{if(training)setTraining(false);else setInspection(null);}}
  change={update=>{
   const state=latest.current;if(state.disabled||state.starterActive)return false;
   const current=normalizeGrowth(state.value.growth,Date.now()),next=update(current);
   if(next===current)return false;
   state.onChange({...state.value,growth:next});return true;
  }}/>
 {hangarView==='slots'&&<SlotLayouts open reserveBack={reserveHangarBack} discountLevel={drawResearch(value,true).discountLevel} outerResearchLocked={researchLocked} starterSlotLayout={starterActive?p.starterSlotLayoutV159:null} current={p.ringLayouts} copies={p.ringCopies}
  stock={p.slotInventory} locks={p.slotLocks} levels={p.slotLevels} shards={p.slotShards}
  drawStatus={slotDrawStatus(p)} drawOdds={hangarView==='slots'?slotDrawOdds(p):undefined}
  onToggleLock={toggleSlotLock} canEquip={(layer,id,copy)=>canEquipSlotLayout(p,layer,id,copy)}
  duplicateQuote={(id,copy)=>duplicateSlotQuote(p,id,copy)}
  batchQuote={()=>duplicateSlotBatchQuote(p)}
  onDuplicateReinforce={(id,copy,quote)=>{
   const current=latest.current;if(current.disabled)return null;
   const {growth,result}=reinforceSlotDuplicates(current.value.growth,id,copy,quote,Date.now());
   if(result)current.onChange({...current.value,growth});
   return result;
  }}
  onBatchReinforce={quote=>{
   const current=latest.current;if(current.disabled)return null;
   const {growth,result}=batchReinforceSlotDuplicates(current.value.growth,quote,Date.now());
   if(result)current.onChange({...current.value,growth});
   return result;
  }}
  onUnequip={layer=>{
   const current=latest.current;if(current.disabled)return;
   current.onChange({...current.value,growth:unequipSlotLayout(current.value.growth,layer,Date.now())});
  }}
  equipDisplaces={(layer,id,copy)=>equipSlotLayout(p,layer,id,now,copy).equipped.length<p.equipped.length}
  disabled={disabled} onDraw={(batch,clamped=false)=>{
   const current=latest.current;if(current.disabled)return [];
   const result=drawRingLayouts(current.value.growth,batch,Math.random,Date.now(),0,{clamped,starterDraw:current.starterActive,...drawResearch(current.value,true)});
   if(result.ids.length){
    if(current.starterActive){
     result.growth.starterSlotDrawV157=true;
     result.growth.starterSlotLayoutV159=result.ids[0];
    }
    current.onChange({...current.value,growth:result.growth});
   }
   return result.outcomes??[];
  }} onPromote={()=>{
   const current=latest.current;if(current.disabled)return;
   const next=promoteSlotDraw(current.value.growth,Date.now());
   current.onChange({...current.value,growth:next});
  }} onEquip={(layer,id,copy)=>{
   if(disabled||id===p.ringLayouts[layer]&&copy===p.ringCopies[layer])return;
   const current=latest.current;if(!current.disabled)current.onChange({...current.value,growth:equipSlotLayout(current.value.growth,layer,id,Date.now(),copy)});
  }}/>}
  {!onHangarSection&&<div className="sr94-hangar-dock" data-no-tab-swipe role="group" aria-label={translate('부하 격납고',locale)}>
   <button type="button" data-open-followers aria-pressed={hangarView==='followers'} onClick={()=>toggleHangarView('followers')}>{translate('부하',locale)}</button>
   <button type="button" data-open-slots aria-pressed={hangarView==='slots'} onClick={()=>toggleHangarView('slots')}>{translate('부하 슬롯',locale)}</button>
  </div>}
 </div>}
 {tab==='shop'&&<ShopV36 p={value} now={now} onChange={onChange} askConfirm={askConfirm}/>} 
 {tab==='relics'&&<PartsV47 reserveBack={reserveHangarBack} equipmentDraw={equipmentDraw} value={value} onChange={onChange} now={now}/>}
 {tab==='trial'&&<DailyDungeonsV50 initialDungeonId={initialDungeonId} askConfirm={askConfirm} onBetaDungeonReset={onBetaDungeonReset} value={value} onChange={onChange} onTrial={onTrial} now={now} btn={btn} disabled={disabled}/>}


 </>;
}

function PresetHangar(props){
 const {value,onChange,tab,hangarSection,disabled}=props;
 const [active,setActive]=useState(0),[copySource,setCopySource]=useState('0');
 const rows=presetRows(value),enabled=(tab==='followers'||tab==='slots')&&rows.length>0;
 if(!enabled)return <GrowthV31Panel {...props}/>;
 const id=rows.some(p=>p.id===active)?active:0;
 const row=rows.find(p=>p.id===id);
 return <>
 {!hangarSection&&<section className="sr203-presets" aria-label="격납고 프리셋">
  <div className="sr203-preset-tabs">{rows.map(p=><button type="button" key={p.id} disabled={disabled} aria-pressed={id===p.id} onClick={()=>setActive(p.id)}>{p.name}</button>)}{rows.length<5&&<button type="button" disabled={disabled} onClick={()=>{const next=addPreset(value,id);onChange(next);setActive(presetRows(next).at(-1).id);}} aria-label="프리셋 추가">＋</button>}</div>
  <div className="sr203-preset-actions"><input key={id+':'+row.name} defaultValue={row.name} aria-label="프리셋 이름" maxLength={20} disabled={disabled} onBlur={e=>onChange(renamePreset(value,id,e.target.value))} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/><select aria-label="복사할 프리셋" disabled={disabled} value={copySource} onChange={e=>setCopySource(e.target.value)}>{rows.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><button type="button" disabled={disabled||Number(copySource)===id} onClick={()=>onChange(copyPreset(value,id,Number(copySource)))}>복사</button></div>
  <small>부하·슬롯 배치만 별도 저장 · 보유 및 성장 데이터는 공통</small>
 </section>}
 <GrowthV31Panel key={'preset-'+id} {...props} value={presetCampaign(value,id)} onChange={next=>onChange(editPreset(value,id,next))}/>
 </>;
}
export default localized(PresetHangar);
export const StageRecruitReward=localized(StageRecruitInfo);
