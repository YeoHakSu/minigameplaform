import {outerResearchCopy} from './outerResearchCopy.js';
import {rotateRing} from './games/star-breaker/core/slotLayouts.js';
import FollowerMedalPreview from "./FollowerMedalPreview.jsx";
import {FOLLOWER_DRAW_DISCOUNT_TECH,FOLLOWER_DRAW_EXTRA_TECH,SLOT_DRAW_DISCOUNT_TECH,SLOT_DRAW_EXTRA_TECH} from './games/star-breaker/core/followerDrawResearch.js';
import {labTechLevel} from './games/star-breaker/core/labV50.js';
import {DrawTicketAmount} from './DrawTicketV115.jsx';
import useSwipeTabsV108 from './useSwipeTabsV108.js';
import './FacilityDocksV108.css';
import './HangarSummaryV103.css';
import {walletAmount} from './walletAmountsV58.js';
import {hangarBaseStats} from './games/star-breaker/core/hangarStatsV103.js';
import DrawRevealV102 from './DrawRevealV102.jsx';
import {backdropDismiss} from './backdropDismissV101.js';
import useAndroidBack from './useAndroidBack.js';
import SlotLayouts,{SlotAreaSelector,HangarDrawControls} from './SlotLayoutsV56.jsx';
import FollowerFormation from './FollowerFormationV66.jsx';
import FollowerSlotPicker from './FollowerSlotPickerV93.jsx';
import FollowerMaterials from './FollowerMaterialsV93.jsx';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import {followerSlotChoices,groupedFollowers,materialAllocation} from './followerHangarV93.js';
import FollowerCombinations from './FollowerCombinationsV67.jsx';
import FollowerSlotCodex from './FollowerSlotCodexV111.jsx';
import {activeLayoutSlots,slotCopyLocked,slotDrawStatus,slotDrawOdds} from './games/star-breaker/core/slotLayouts.js';
import DailyDungeonsV50 from './DailyDungeonsV50.jsx';
import './FollowersV50.css';
import {gearMetric} from './equipmentResultsV66.js';
import {equipmentEffectColor} from './equipmentPaletteV78.js';
import {followerText} from './FollowerStringsV54.js';
import {localized,translate} from './i18n.jsx';
import PartsV47 from './PartsV47.jsx';
import ShopV36 from './ShopV36.jsx';
import React,{useEffect,useLayoutEffect,useId,useMemo,useRef,useState} from 'react';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {formationFollower,BASIC,FOLLOWER_BY_ID,MAX_FOLLOWER_RANK,followerRank,normalizeGrowth,equipSlotLayout,canEquipSlotLayout,unequipSlotLayout,GACHA_COST,drawRingLayouts,drawFollowerEggs,promoteSlotDraw,duplicateSlotQuote,duplicateSlotBatchQuote,reinforceSlotDuplicates,batchReinforceSlotDuplicates,setRingLayoutLock,equipmentEquippedSummary,PART_OPTIONS,equipFollower,canSetFollowerSlot,setFollowerSlot,investAreaFollowerMaterials,areaFollowerMaterialStock,exchangeFollowerMaterials,FOLLOWER_EXCHANGE_COST} from './games/star-breaker/core/growthV31.js';
const box={padding:9,border:'1px solid #405570',borderRadius:8,background:'#132239',display:'grid',gap:6,textAlign:'left'};
function HangarRotationArrow({clockwise=false}){
 const shaft=clockwise?'M16 6A9 10 0 0 1 16 26':'M6 16A10 9 0 0 0 26 16';
 // The open chevron shares the arc endpoint and follows its tangent.
 const tip=clockwise?'M20.3 22.9 16 26 20.3 29.1':'M22.9 20.3 26 16 29.1 20.3';
 return <svg width="25" height="25" viewBox="0 0 34 34" focusable="false" aria-hidden="true">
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
const optionLabels=Object.fromEntries(PART_OPTIONS.map(([key,name])=>[key,name]));
const effectCopy={
 ko:['장비 효과','장착 장비 효과 없음'],en:['Equipment effects','No equipped effects'],ja:['装備効果','装備効果なし'],
 'zh-CN':['装备效果','没有已装备效果'],es:['Efectos del equipo','Sin efectos de equipo'],fr:['Effets d’équipement','Aucun effet équipé'],
 de:['Ausrüstungseffekte','Keine ausgerüsteten Effekte'],pt:['Efeitos do equipamento','Sem efeitos equipados'],
};
function EquipmentEffects({effects,locale}){
 const [label,empty]=effectCopy[locale]??effectCopy.en;
 return <section className="sr96-equipped-effects" aria-label={label} data-equipped-effects>
  <strong>{label}</strong>
  {effects.length?<ul>{effects.map(opt=><li key={opt.key} data-equipment-effect={opt.key} style={{'--effect-ink':equipmentEffectColor(opt.key)}}>
   <span>{translate(optionLabels[opt.key],locale)}</span> <b>{['guard','slow'].includes(opt.key)?'−':'+'}{gearMetric(opt,locale).number.replace(/^[+−-]/,'')}</b>
  </li>)}</ul>:<small>{empty}</small>}
 </section>;
}
function HangarStats({campaign,effects,locale}){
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
   <ul>{stats.map(([key,label,en,suffix=''])=><li key={key}><span>{ko?label:en}</span><b>{n(base[key]*(suffix==='%'?100:1))}{suffix}</b></li>)}</ul>
  </section>
  <EquipmentEffects effects={effects} locale={locale}/>
 </div>;
}
function HangarDrawBalances({growth,locale}){

 return <div className="sr113-hangar-wallet" role="group" aria-label={locale==='ko'?'뽑기 재화':'Draw currencies'}>
  {[growth.followerEggShards,growth.slotShards].map((value,index)=>{
   const {exact,shown}=walletAmount(value,locale);
   return <span key={index} className="sr113-hangar-balance" data-draw-balance={index===0?'followers':'slots'}>
    <DrawTicketAmount kind={index===0?'follower':'slot'} locale={locale} amount={value} display={value<10_000_000?exact:shown}/>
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
function GrowthV31Panel({locale="ko",tab,value,onChange,onTrial,now,btn,askConfirm,onBetaDungeonReset,snapshot,equipmentDraw,reserveHangarBack,hangarSection,onHangarSection,onStarterPicker,starterActive=false,disabled=false}){
 const p=normalizeGrowth(value.growth,now),[pickedSlot,setPickedSlot]=useState(null),[inspection,setInspection]=useState(null),[focusArea,setFocusArea]=useState(null),[pendingInvest,setPendingInvest]=useState(null),[pendingExchange,setPendingExchange]=useState(null);
 const [followerResults,setFollowerResults]=useState(null);
 const [codexOpen,setCodexOpen]=useState(false),[codexTab,setCodexTab]=useState(0),[innerHangarView,setInnerHangarView]=useState(null),panelId=useId(),codexDialog=useRef(null);
 const hangarView=onHangarSection?hangarSection:innerHangarView;
 const setHangarView=onHangarSection??setInnerHangarView;
 const latest=useRef(null);
 latest.current={value,onChange,disabled,starterActive};
 const hangar=tab==='followers'||tab==='slots',groups=groupedFollowers(p);
 const unitById=new Map(p.formation.filter(Boolean).map(id=>[id,formationFollower(p,id)]));
 const slots=activeLayoutSlots(p.ringLayouts);
 const effects=hangar?equipmentEquippedSummary(p):[];
 const researchLocked=p.outerResearchRequired&&!p.slotOuterUnlocked;
 const guideSlots=starterActive&&p.starterFollowerV157?slots.filter(slot=>canSetFollowerSlot(p,p.starterFollowerV157,slot)):[];
 const guideSlot=guideSlots.find(slot=>!p.formation[slot])??guideSlots[0];

 const toggleHangarView=view=>{
  setInspection(null);setPendingInvest(null);setPendingExchange(null);setPickedSlot(null);setFollowerResults(null);
  setHangarView(current=>current===view?null:view);
 };
 const swipeHangar=useSwipeTabsV108(direction=>{
  if(hangarView==='followers'&&direction===1)toggleHangarView('slots');
  if(hangarView==='slots'&&direction===-1)toggleHangarView('followers');
 },!onHangarSection&&Boolean(hangarView)&&!pickedSlot&&!codexOpen&&!inspection&&!pendingInvest&&!pendingExchange&&!followerResults);
 const inspect=(type,area=null,slot=null)=>{setPendingInvest(null);setPendingExchange(null);setInspection(v=>v?.type===type&&v.slot===slot&&v.area===area?null:{type,area,slot});};
 const inspected=inspection?.type&&(inspection.area!==null||groups.some(group=>group.type===inspection.type))?inspection:null;
 const inspectedArea=inspected?.area!=null?inspected:null;
 useAndroidBack(47,()=>{
  if(followerResults){setFollowerResults(null);return true;}
  if(pickedSlot){setPickedSlot(null);return true;}
  if(pendingExchange){setPendingExchange(null);return true;}
  if(pendingInvest){setPendingInvest(null);return true;}
  if(inspection){setInspection(null);return true;}
  if(codexOpen){setCodexOpen(false);return true;}
  if(hangarView){setHangarView(null);return true;}
  return false;
 });
 const [slotGuide,setSlotGuide]=useState(()=>{try{return localStorage.getItem('sr88-follower-slot-guide')!=='1';}catch{return true;}});
 const dismissSlotGuide=()=>{setSlotGuide(false);try{localStorage.setItem('sr88-follower-slot-guide','1');}catch{}};
 useEffect(()=>{const dialog=codexDialog.current;if(codexOpen&&dialog&&!dialog.open)dialog.showModal();},[codexOpen]);
 useLayoutEffect(()=>{onStarterPicker?.(Boolean(pickedSlot));},[pickedSlot,onStarterPicker]);
 const t=(key,args={})=>followerText(key,locale,args);
 const chooseSlot=(slot,anchor)=>{if(slotGuide)dismissSlotGuide();setFocusArea(Math.floor(slot/3));setPickedSlot({slot,...anchor});};
 const selectArea=area=>{setPickedSlot(null);setFocusArea(previous=>previous===area?null:area);};
 const assignFromPicker=type=>{
  const state=latest.current,slot=pickedSlot?.slot;
  if(state.disabled||!Number.isInteger(slot))return;
  const current=normalizeGrowth(state.value.growth,Date.now());
  const choice=followerSlotChoices(current,slot,state.starterActive?current.starterFollowerV157:null).find(v=>v.type.id===type);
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
  if(latest.current.disabled)return;
  const quote=materialAllocation(p,type,area);
  if(quote.rank>=MAX_FOLLOWER_RANK||quote.cost-quote.progress!==quantity||quote.available<quantity)return;
  setPendingExchange(null);setPendingInvest({type,area,quantity,rank:quote.rank});
 };
 const applyInvestment=()=>{
  const state=latest.current,request=pendingInvest;
  if(!request||state.disabled)return;
  const {type,area,quantity}=request,at=Date.now(),current=normalizeGrowth(state.value.growth,at);
  const quote=materialAllocation(current,type,area);
  setPendingInvest(null);
  if(!quote||quote.rank!==request.rank||quote.cost-quote.progress!==quantity||quote.available<quantity)return;
  const growth=investAreaFollowerMaterials(current,type,area,quantity,at);
  if(materialAllocation(growth,type,area).rank===quote.rank+1)state.onChange({...state.value,growth});
 };
 const startExchange=(from,to)=>{
  const state=latest.current;
  if(state.disabled)return;
  const current=normalizeGrowth(state.value.growth,Date.now());
  const ids=areaFollowerMaterialStock(current,from).slice(0,FOLLOWER_EXCHANGE_COST).map(unit=>unit.id);
  if(ids.length!==FOLLOWER_EXCHANGE_COST)return;
  setPendingInvest(null);
  setPendingExchange({from,to,ids});
 };
 const confirmExchange=()=>{
  const state=latest.current;
  if(!pendingExchange||state.disabled)return;
  const now=Date.now(),current=normalizeGrowth(state.value.growth,now);
  const {from,to,ids}=pendingExchange;
  const growth=exchangeFollowerMaterials(current,from,to,now,ids);
  setPendingExchange(null);
  if(growth.followers.length===current.followers.length-1)state.onChange({...state.value,growth});
 };
 const count=n=>n.toLocaleString(locale);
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
   <SlotAreaSelector layer={focusArea} onLayerChange={selectArea} locale={locale} hideLevels summaries={[0,1].map(area=>{const part=slots.filter(slot=>Math.floor(slot/3)===area);return part.filter(slot=>p.formation[slot]).length+'/'+part.length;})}/>
   {researchLocked&&<p className="sr-outer-research-hint">{outerResearchCopy('hint',locale)}</p>}
   <HangarStats campaign={value} effects={effects} locale={locale}/>
   {slotGuide&&<button type="button" className="sr93-formation-hint" onClick={dismissSlotGuide}>{translate('기체 그림에서 슬롯을 눌러 보세요.',locale)} <span aria-hidden="true">×</span></button>}
  </div>}
  <FollowerSlotPicker {...{growth:p,selection:pickedSlot,locale,disabled,trainingFollower:starterActive?p.starterFollowerV157:null}} onClose={()=>setPickedSlot(null)} onAssign={assignFromPicker} onRemove={removeFromPicker}/>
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
  <div className="sr95-follower-scroll">
   <div className="sr116-follower-legend" aria-label={locale==='ko'?'장착 상태':'Equip status'}>
    <span><i aria-hidden="true">✓</i>{translate('장착 중',locale)}</span>
    <span><i aria-hidden="true"/>{translate('미장착',locale)}</span>
   </div>
   <table className="sr125-follower-matrix">
    <thead><tr><td/><th scope="col">{locale==='ko'?'1번 영역':'Area 1'}</th><th scope="col">{locale==='ko'?'2번 영역':'Area 2'}</th><th scope="col">{locale==='ko'?'공용 재료':'Shared materials'}</th></tr></thead>
    <tbody>{BASIC.map(type=>{
      const name=translate(type.name,locale),stock=materialAllocation(p,type.id,0).available;
      return <tr key={type.id}>
       <th scope="row"><span className="sr125-follower-emblem"><FollowerIcon type={type.id}/></span><span>{name}</span></th>
       {[0,1].map(area=>{
        const slot=slots.find(i=>Math.floor(i/3)===area&&unitById.get(p.formation[i])?.type===type.id);
        const unit=unitById.get(p.formation[slot]),progress=materialAllocation(p,type.id,area);
        const rank=Math.max(followerRank(unit?.stars??0),progress.rank);
        const amount=progress.rank>=MAX_FOLLOWER_RANK?(locale==='ko'?'최대':'Max'):count(progress.available)+' / '+count(progress.cost-progress.progress);
        return <td key={area}><button type="button" aria-haspopup="dialog" aria-expanded={inspectedArea?.area===area&&inspectedArea?.type===type.id}
         aria-label={name+' · '+(locale==='ko'?(area+1)+'번 영역':'Area '+(area+1))+' · '+amount+(unit?' · '+translate('장착 중',locale):'')}
         data-inspect-follower={slot===undefined?undefined:slot+1} data-equipped={Boolean(unit)} data-follower-rank={rank}
         onClick={()=>inspect(type.id,area,slot??null)}>
         {rank>0&&<span className="sr103-follower-crest" aria-label={locale==='ko'?rank+'단계 승급':'Promotion '+rank}>{['','Ⅰ','Ⅱ','Ⅲ'][rank]??rank}</span>}
         {unit&&<span className="sr99-mounted-mark" aria-hidden="true">✓</span>}
         <b>{amount}</b>
        </button></td>;
       })}
       <td><button type="button" data-follower-type={type.id} aria-label={name+' · '+(locale==='ko'?'공용 재료':'Shared materials')+' '+count(stock)}
        aria-expanded={inspected?.area===null&&inspected.type===type.id} disabled={!groups.some(g=>g.type===type.id)} onClick={()=>inspect(type.id)}><b>{count(stock)}</b></button></td>
      </tr>;
    })}</tbody>
   </table>
   {groups.some(g=>FOLLOWER_BY_ID[g.type]?.a)&&<details className="sr94-legacy-followers"><summary>{locale==='ko'?'이전 부하':'Legacy followers'}</summary>
    {groups.filter(g=>FOLLOWER_BY_ID[g.type]?.a).map(g=><div key={g.type}>
     <strong>{translate(FOLLOWER_BY_ID[g.type].name,locale)} ×{count(g.quantity)}</strong>
     {slots.filter(slot=>unitById.get(p.formation[slot])?.type===g.type).map(slot=>
      <button type="button" key={slot} className="sr94-open-upgrade" data-inspect-follower={slot+1} onClick={()=>inspect(g.type,Math.floor(slot/3),slot)}>{t('slot',{slot:slot+1,unit:translate('강화',locale)})}</button>)}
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
   <FacilityQuickDialog open={inspected?.area===null} onClose={()=>setInspection(null)}
    title={locale==='ko'?'공용 재료':'Shared materials'} locale={locale}>
    {inspected?.area===null&&<FollowerMaterials key={inspected.type} growth={p} type={inspected.type} locale={locale} disabled={disabled} icon={<FollowerIcon type={inspected.type}/>} onInvest={invest} exchange={{pending:pendingExchange,onChoose:startExchange,onConfirm:confirmExchange,onCancel:()=>setPendingExchange(null),renderIcon:type=><FollowerIcon type={type}/>}}/>}
   </FacilityQuickDialog>
   </div>
   <FollowerEggDraw locale={locale} balance={p.followerEggShards||0} discountLevel={drawResearch(value).discountLevel} disabled={disabled} onDraw={drawEgg} reserveBack={reserveHangarBack}/>
  </div>}
 {followerResults&&hangarView==='followers'&&<DrawRevealV102 title={locale==='ko'?'부하 뽑기 결과':'Follower draw results'} locale={locale} close={()=>setFollowerResults(null)}
  describe={index=>{const type=followerResults[index]?.received,item=FOLLOWER_BY_ID[type];if(!item)return null;
   return {title:translate(item.name,locale),body:<section className="sr144-draw-explanation" data-follower-draw-info={type}>
    <FollowerMedalPreview type={type}/><strong>{translate(item.role,locale)}</strong><p>{followerText('effect_'+type,locale)}</p>
   </section>};
  }}
  items={followerResults.map(({received})=><React.Fragment><FollowerMedalPreview type={received}/><strong>{translate(FOLLOWER_BY_ID[received].name,locale)}</strong></React.Fragment>)}/>}
 <FacilityQuickDialog open={hangarView==='followers'&&Boolean(inspectedArea||pendingInvest)}
  onClose={()=>{if(pendingInvest)setPendingInvest(null);else setInspection(null);}}
  title={pendingInvest?(locale==='ko'?'강화하시겠습니까?':'Upgrade follower?'):(locale==='ko'?'부하 강화':'Follower upgrade')} locale={locale}>
  {inspectedArea&&!pendingInvest&&<FollowerMaterials area={inspectedArea.area} growth={p} type={inspectedArea.type} locale={locale} disabled={disabled} icon={<FollowerIcon type={inspectedArea.type}/>} onInvest={invest}/>}
  {pendingInvest&&<div className="sr94-material-confirm sr99-follower-confirm">
   <span>{locale==='ko'
    ?(pendingInvest.area+1)+'번 영역 · '+translate(FOLLOWER_BY_ID[pendingInvest.type].name,locale)+' 재료 '+count(pendingInvest.quantity)+'개 사용'
    :'Area '+(pendingInvest.area+1)+' · Use '+count(pendingInvest.quantity)+' '+translate(FOLLOWER_BY_ID[pendingInvest.type].name,locale)+' materials'}</span>
   <strong>{locale==='ko'?'승급 ':'Rank '}{pendingInvest.rank} → {pendingInvest.rank+1}</strong>
   <button type="button" onClick={()=>setPendingInvest(null)}>{locale==='ko'?'취소':'Cancel'}</button>
   <button type="button" data-confirm-follower-invest onClick={applyInvestment}>{locale==='ko'?'강화하기':'Upgrade'}</button>
  </div>}
 </FacilityQuickDialog>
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
 {tab==='trial'&&<DailyDungeonsV50 askConfirm={askConfirm} onBetaDungeonReset={onBetaDungeonReset} value={value} onChange={onChange} onTrial={onTrial} now={now} btn={btn} disabled={disabled}/>}


 </>;
}

export default localized(GrowthV31Panel);
export const StageRecruitReward=localized(StageRecruitInfo);
