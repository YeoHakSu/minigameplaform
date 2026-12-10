import {CurrencyIcon} from './CurrencyIconV121.jsx';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import FleetV115 from './FleetV115.jsx';
import {hangarSwipeV116} from './hangarSwipeV116.js';
import useSwipeTabsV108 from './useSwipeTabsV108.js';
import './HangarV115.css';
import './VoidLobbyV123.css';
import {RELEASE_VERSION} from './releaseVersion.js';
import LobbyReturnButton from './LobbyReturnButton.jsx';
import './MenuBackdropV96.css';
import useAndroidBack from './useAndroidBack.js';
import HomeBattlePreferencesV67 from './HomeBattlePreferencesV67.jsx';
import {nextDungeonGold} from './games/star-breaker/core/economyV36.js';
import {campaignStageDifficulty} from './games/star-breaker/core/balance.js';
import './StageHardV60.css';
import {chapterPageForStage,chapterStageLabel,stagePickerPage,stageChapter,stageJumpId} from './games/star-breaker/core/stagePickerV78.js';
import {ChevronLeft,ChevronRight,LockKeyhole} from 'lucide-react';

import {activeLayoutSlots} from './games/star-breaker/core/slotLayouts.js';
import './FacilitiesV56.css';
import './FacilityThemeV51.css';
import FacilityIconV51 from './FacilityIconV51.jsx';
import './HomeShopV50.css';
import './HomeLaunchV61.css';
import './FacilityHeaderV62.css';
import UpgradeOrderV62,{useUpgradeOrder} from './games/star-breaker/UpgradeOrderV62.jsx';
import {localized,translate} from './i18n.jsx';
import ResearchV36 from './ResearchV36.jsx';
import {labCompletionUnread,markLabCompletionSeen} from './games/star-breaker/core/labInboxV112.js';
import {labBattleUpgradeCap,readLabSchedule} from './games/star-breaker/core/labV50.js';
import {productionInfo} from './games/star-breaker/core/economyV36.js';
import {FACILITIES} from './SpaceHubV32.jsx';
import {GACHA_COST} from './games/star-breaker/core/growthV31.js';
import GrowthV31Panel,{StageRecruitReward} from './GrowthV31Panel.jsx';
import React,{useEffect,useState,useRef} from 'react';
import {STAGE_COUNT,TEST_ALL_STAGES,STATS,MODULES,GRADES,RESEARCH,SYNERGIES,MISSION_GOALS,normalizeCampaign,unlockedStage,stageLimit,masteryLevel,upgradePrice,upgrade,drawGear,mergeGear,settleResearch,beginResearch,claimMission,claimAllMissions,availableMissionRewards,missionRewardAvailable,dayKey,weekKey} from './games/star-breaker/core/campaignV30.js';
const tabs=[['stage','스테이지'],['followers','부하 관리'],['acquire','부하 획득'],['shop','부하 상점'],['relics','유물'],['trial','일일 던전'],['gear','장비'],['upgrade','영구 강화'],['slots','부하 슬롯'],['research','연구소'],['collection','도감'],['mission','임무']];
const stageSelectionCopy={
 ko:['현재 선택','클리어 완료','잠김'],en:['Selected stage','Cleared','Locked'],ja:['選択中','クリア済み','未解放'],'zh-CN':['已选关卡','已通关','未解锁'],
 es:['Nivel seleccionado','Completado','Bloqueado'],fr:['Niveau sélectionné','Terminé','Verrouillé'],de:['Gewählter Level','Abgeschlossen','Gesperrt'],pt:['Fase selecionada','Concluída','Bloqueada']
};
const facilityIcon={followers:'fleet',guild:'fleet',relics:'lens',shop:'coin',trial:'crate'};
function CampaignV30Panel({locale="ko",value,onChange,onStage,onTrial,onResume,canResume=false,disabled=false,achievementPending=0,onAchievements,onGuide,onSettings,onRankings,onArena,snapshot,askConfirm,onProductionClaim,onResearchUpdate,onBetaDungeonReset,equipmentDraw,session,onLogin,returnToDungeons=false,lobbyMenuOpen=false,onLobbyMenuToggle}){const [missionPeriod,setMissionPeriod]=useState('daily'),[facility,setFacility]=useState(returnToDungeons?'trial':null),[tab,setTab]=useState(returnToDungeons?'trial':'stage'),[hangarSection,setHangarSection]=useState(null),[now,setNow]=useState(Date.now()),[selectedStage,setSelectedStage]=useState(null),[stagePage,setStagePage]=useState(0),[stageInput,setStageInput]=useState('');const [coreOpen,setCoreOpen]=useState(false),[orderOpen,setOrderOpen]=useState(false),[upgradeOrder,saveUpgradeOrder]=useUpgradeOrder(),[lastProduction,setLastProduction]=useState(null),claimNotice=useRef(0),launchFooter=useRef(null);
useEffect(()=>()=>clearTimeout(claimNotice.current),[]);
useAndroidBack(20,()=>{
 if(orderOpen){setOrderOpen(false);return true;}
 if(facility){setFacility(null);return true;}
 return false;
});
useEffect(()=>{
 const footer=launchFooter.current,home=footer?.closest('.sr33-home');
 if(!home)return;
 const sync=()=>home.style.setProperty('--sr67-footer-height',Math.ceil(footer.getBoundingClientRect().height+8)+'px');
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(sync):null;
 observer?.observe(footer);window.addEventListener('resize',sync);sync();
 return ()=>{observer?.disconnect();window.removeEventListener('resize',sync);home.style.removeProperty('--sr67-footer-height');};
},[facility]);
const collectAll=()=>{const received=onProductionClaim?.();if(!received)return;clearTimeout(claimNotice.current);setLastProduction(received);claimNotice.current=setTimeout(()=>setLastProduction(null),2800);};const p=normalizeCampaign(value),lv=masteryLevel(p.xp),goal=40*lv*lv,prev=40*(lv-1)**2;useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);const change=f=>onChange(f(p));const btn=(name,fn,disabled=false)=><button type="button" disabled={disabled} onClick={fn} style={{padding:'8px 10px',borderRadius:7,border:'1px solid #647d9c',background:disabled?'#253042':'#20496c',color:disabled?'#8b9bb1':'#e4f5ff'}}>{name}</button>;
const stage=selectedStage||p.selectedStage||unlockedStage(p),limit=stageLimit(p),stageRef=useRef(stage);stageRef.current=stage;const setStageValue=(n,save=true)=>{const v=Math.max(1,Math.min(limit,n));stageRef.current=v;setSelectedStage(v);if(save)onChange({...p,selectedStage:v});};const moveStage=d=>setStageValue(stageRef.current+d,false);const commitStage=()=>onChange({...p,selectedStage:stageRef.current});const prod=productionInfo(p,now),open=id=>{if(id==='core'){setCoreOpen(true);return;}if(id==='arena'){(onArena??onRankings)?.();return;}if(id==='achievements'){onAchievements?.();return;}setFacility(id);if(id==='followers')setHangarSection(null);setTab(FACILITIES.find(d=>d.id===id)?.tabs[0]||id);if(id==='stage'){setStagePage(chapterPageForStage(stage));setStageInput('');}},group=FACILITIES.find(d=>d.id===facility);useEffect(()=>{window.scrollTo(0,0);},[facility]);
const hangarTabs=[['relics','장비'],['followers','부하'],['slots','부하 슬롯']];
const chooseHangarSection=setHangarSection;
const hangarSwipe=useSwipeTabsV108(direction=>{
 chooseHangarSection(current=>hangarSwipeV116(current,direction));
},facility==='followers');
const [selectedLabel,clearedLabel,lockedLabel]=stageSelectionCopy[locale]||stageSelectionCopy.en;
const availableMissions=availableMissionRewards(p,now);
const labUnread=labCompletionUnread(p);
useEffect(()=>{
 if(facility==='research'&&labUnread)onResearchUpdate?.(markLabCompletionSeen);
},[facility,labUnread,onResearchUpdate]);

const stageRank=campaignStageDifficulty(stage),stageHard=stageRank!=='normal',stageLabel=chapterStageLabel(stage);
 const hardName=rank=>rank==='very-hard'?'VERY HARD':'HARD';
 const picker=facility==='stage'?stagePickerPage(stagePage,STAGE_COUNT,limit,p.clear,stage):null;
 const chapter=picker?stageChapter(picker.start):null;
 const chapterLabel=chapter=>locale==='ko'?`챕터 ${chapter.id} · ${chapter.ko}`:`Chapter ${chapter.id} · ${chapter.en}`;
return <section className={'sr32-command sr123-void'+(facility?' sr36-facility-active':'')} data-lobby-menu={lobbyMenuOpen?'open':'closed'}>{!facility&&<><header><div className="sr32-heading sr33-heading"><div className="sr33-brand"><strong>SUPER RUSH</strong><small>{RELEASE_VERSION}{p.betaV76&&<span className="sr76-beta-marker"> · BETA</span>}</small><button type="button" className="sr123-core-info" onClick={()=>open('core')}>기체 정보</button></div><div className="sr33-header-actions"><button type="button" className="sr50-achievements-button" onClick={()=>open('achievements')} aria-label="업적"><b aria-hidden="true">★</b><small>업적</small>{achievementPending>0&&<i aria-label="확인할 콘텐츠 있음"/>}</button><button onClick={onGuide} aria-label="게임 가이드"><b>?</b><small>가이드</small></button><button onClick={onSettings} aria-label="설정"><b>⚙</b><small>설정</small></button></div></div></header><div className="sr61-home-quick">
  <div className="sr63-home-production">
    <button type="button" className="sr63-production-claim" data-full={prod.full||undefined} disabled={disabled||(!prod.amount.gold&&!prod.amount.relic)} onClick={collectAll} aria-label={locale==='ko'?'누적 보상 받기':translate('기지 생산 보상 한 번에 받기',locale)}>
      <strong>{locale==='ko'?'누적 보상 받기':translate('기지 생산 받기',locale)}</strong><span className="sr63-production-amounts"><span aria-label="골드"><CurrencyIcon kind="gold"/> {prod.amount.gold.toLocaleString(locale)}</span><span aria-label="장비 열쇠 조각"><CurrencyIcon kind="relic"/> {(prod.amount.relic*GACHA_COST).toLocaleString(locale)}</span></span>
    </button>
    {lastProduction&&<span className="sr63-production-receipt" role="status">{translate('받음',locale)}: <span aria-label="골드"><CurrencyIcon kind="gold"/> +{lastProduction.gold.toLocaleString(locale)}</span> <span aria-label="장비 열쇠 조각"><CurrencyIcon kind="relic"/> +{(lastProduction.relic*GACHA_COST).toLocaleString(locale)}</span></span>}
  </div>
  <button type="button" className="sr61-home-mission" data-reward-ready={availableMissions.length>0||undefined} aria-label={availableMissions.length?'임무 · 받을 보상 있음':undefined} onClick={()=>open('mission')}><strong>임무</strong><span aria-hidden="true">›</span></button>{onRankings&&<button type="button" className="sr61-home-mission sr72-quick-rank" onClick={onRankings}><strong>랭킹</strong><span aria-hidden="true">›</span></button>}
</div><div className="sr123-starry-air" aria-hidden="true"/>
  <div className="sr123-lobby-deck">
   <aside className="sr123-facility-rail">
    <button type="button" className="sr123-rail-switch" aria-expanded={lobbyMenuOpen} aria-controls="sr123-facilities" onClick={onLobbyMenuToggle}>{lobbyMenuOpen?'메뉴 접기':'메뉴'} <span aria-hidden="true">{lobbyMenuOpen?'−':'+'}</span></button>
    <nav id="sr123-facilities" hidden={!lobbyMenuOpen} aria-label="시설 메뉴">
     {[...FACILITIES].sort((a,b)=>['arena','research','trial','followers','guild','shop'].indexOf(a.id)-['arena','research','trial','followers','guild','shop'].indexOf(b.id)).map(d=>{
      const reading=d.id==='research'&&(readLabSchedule(p).active?.endsAt??0)>now;
      const drawing=d.id==='followers'&&equipmentDraw?.status==='drawing';
      const notice=d.id==='research'&&labUnread||d.id==='followers'&&equipmentDraw?.status==='complete';
      return <button key={d.id} type="button" data-facility-tile={d.id} onClick={()=>open(d.id)} style={{'--fc':d.c}}><FacilityIconV51 kind={facilityIcon[d.id]||({research:'chip',arena:'shield'})[d.id]} size={27}/><span>{d.id==='followers'?'격납고':d.name}</span>{notice&&<i aria-label="확인할 콘텐츠 있음"/>}{(reading||drawing)&&!notice&&<i data-progress aria-label={reading?'연구 중':'장비 뽑기 중'}/>}</button>;
     })}
    </nav>
   </aside><div className="sr61-launch-footer" ref={launchFooter}>
  <div className="sr61-launch-inner">
    <HomeBattlePreferencesV67 maxLevel={labBattleUpgradeCap(p)} locale={locale} disabled={disabled}>
      <button type="button" className="sr32-launch-btn sr47-start sr61-start" disabled={disabled} onClick={()=>onStage(stage)}>
        <svg aria-hidden="true" viewBox="0 0 30 22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="m15 2 4 8 6 5h-7l-3 4-3-4H5l6-5Z"/><path opacity=".66" d="m3 9 3 2-3 2m24-4-3 2 3 2m-12 3v3"/>
        </svg>
        <span>전투 시작</span>
      </button>
    </HomeBattlePreferencesV67>
    <div className="sr32-stage-select sr33-stage-select">
      <StageArrow disabled={stage<=1} move={()=>moveStage(-1)} commit={commitStage} label="이전 스테이지">‹</StageArrow>
      <button type="button" className="sr47-stage-info" onClick={()=>open('stage')} aria-label={"스테이지 선택 및 정보 · "+stageLabel+(stageHard?' · '+hardName(stageRank):'')}><span className="sr109-stage-label">STAGE {stageLabel}</span><span className="sr109-stage-trailing" aria-hidden="true">{stageHard&&<span className="sr60-stage-hard" data-rank={stageRank}>{hardName(stageRank)}</span>}<span className="sr109-stage-caret">▾</span></span></button>
      <StageArrow disabled={stage>=limit} move={()=>moveStage(1)} commit={commitStage} label="다음 스테이지">›</StageArrow>
    </div>
  </div>
</div>
</div>
<FacilityQuickDialog open={coreOpen} onClose={()=>setCoreOpen(false)} title="기체 정보" locale={locale}>
  <div className="sr120-lobby-core-info"><strong>계정 Lv.{lv}</strong><small>다음 레벨까지 {Math.max(0,goal-p.xp)} EXP</small><small>장착 부하 {p.growth.equipped.length}/{activeLayoutSlots(p.growth.ringLayouts).length} · 보유 {p.growth.followers.length} · 도감 {p.growth.discoveries.length}/{MODULES.length}</small><small>장비 열쇠 조각 {p.growth.relicTickets} · 계정 레벨은 전투력에 영향을 주지 않습니다.</small>{STATS.map(([id,n])=><small key={id}>{n} · 영구 강화 Lv.{p.permanent[id]}</small>)}</div>
</FacilityQuickDialog>
</>}{facility&&<div className={'sr36-facility-page'+(facilityIcon[facility]?' sr51-themed':'')+(facility==='relics'?' sr51-equipment-page':'')} data-facility={facility} data-hangar-section={facility==='followers'?(hangarSection??'overview'):undefined} {...(facility==='followers'?hangarSwipe:{})}><header className="sr36-facility-header">{facilityIcon[facility]&&<FacilityIconV51 kind={facilityIcon[facility]} size={32}/>}{facility==='followers'?<button type="button" className="sr115-hangar-title" aria-label={translate('격납고 개요',locale)} onClick={()=>chooseHangarSection(null)}>{translate('격납고',locale)}</button>:<strong>{group?.name||({stage:'스테이지',mission:'임무'}[facility])}</strong>}</header>{facility==='followers'&&<nav className="sr32-subtabs sr36-facility-tabs sr115-hangar-tabs" aria-label={translate('격납고',locale)}>{hangarTabs.map(([id,label])=><button type="button" key={id} aria-pressed={hangarSection===id} onClick={()=>chooseHangarSection(hangarSection===id?null:id)}>{translate(label,locale)}</button>)}</nav>}{facility!=='followers'&&facility!=='guild'&&group&&group.tabs.length>1&&<nav className="sr32-subtabs sr36-facility-tabs">{group.tabs.map(id=>tabs.find(([key])=>key===id)).map(([id,n])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{n}</button>)}</nav>}{facility==='stage'&&<div className="sr68-stage-selection" role="status" aria-live="polite">
 <span>{selectedLabel}<small className="sr83-stage-selected-chapter">{chapterLabel(stageChapter(stage))}</small>{p.clear.includes(stage)&&<small className="sr78-stage-legend-clear"> · ✓ {clearedLabel}</small>}</span><strong>{stageLabel}{stageHard&&<small className="sr60-stage-hard" data-rank={stageRank}>{hardName(stageRank)}</small>}</strong>
 </div>}<div key={facility==='followers'?'follower-facility':tab} className="sr36-facility-content"> {picker&&tab==='stage'&&<>
  <div className="sr78-stage-controls">
  <form className="sr36-stage-jump" onSubmit={e=>{e.preventDefault();const n=stageJumpId(stageInput,STAGE_COUNT);if(!n)return;setStagePage(chapterPageForStage(n));setStageInput(chapterStageLabel(n));}}>
   <input aria-label="스테이지 번호" type="text" placeholder={stageLabel} autoComplete="off" spellCheck={false} maxLength={16} value={stageInput} onChange={e=>setStageInput(e.target.value)}/>
   <button type="submit" disabled={stageJumpId(stageInput,STAGE_COUNT)===null}>이동</button>
  </form>
  <div className="sr36-stage-jump sr83-stage-pages">
   <button type="button" aria-label="이전 스테이지 목록" disabled={picker.page<=0} onClick={()=>setStagePage(picker.page-1)}><ChevronLeft size={26} aria-hidden="true"/></button>
   <strong>{locale==='ko'?'챕터':'Chapter'} {chapter.id} / {picker.maxPage+1}</strong>
   <button type="button" aria-label="다음 스테이지 목록" disabled={picker.page>=picker.maxPage} onClick={()=>setStagePage(picker.page+1)}><ChevronRight size={26} aria-hidden="true"/></button>
  </div>
  </div>
  <div className="sr64-stage-legend">
   {TEST_ALL_STAGES&&<small className="sr78-stage-beta">테스트 · 전체 해금</small>}
   <small className="sr78-stage-legend-clear"><b aria-hidden="true">✓</b> {clearedLabel}</small>
   {!TEST_ALL_STAGES&&<small><LockKeyhole aria-hidden="true" size={10}/> {lockedLabel}</small>}
   <small><i aria-hidden="true"/> {hardName('hard')}</small><small data-rank="very-hard"><i aria-hidden="true"/> {hardName('very-hard')}</small>
  </div>
  <div className="sr83-stage-chapters"><section key={chapter.id} className="sr83-stage-chapter" data-theme={chapter.theme} aria-label={chapterLabel(chapter)}>
   <h3>{chapterLabel(chapter)}</h3>
   <div className="sr36-stage-grid">{picker.tiles.map(({id:n,cleared,selected,locked})=>{
   const rank=campaignStageDifficulty(n),hard=rank!=='normal';
   const label=[chapterStageLabel(n),cleared?clearedLabel:null,locked?lockedLabel:null,hard?hardName(rank):null].filter(Boolean).join(' · ');
   return <button key={n} type="button" disabled={locked||disabled} aria-pressed={selected} aria-label={label} data-cleared={cleared} data-hard={hard||undefined} data-rank={rank} onClick={()=>{setStageValue(n);setFacility(null);}}>
    {chapterStageLabel(n)}
    {cleared&&<span className="sr68-cleared-mark" aria-hidden="true">✓</span>}
    {locked&&<LockKeyhole className="sr78-stage-lock-mark" aria-hidden="true" size={8}/>}
   </button>;
  })}</div></section></div>
  {nextDungeonGold(p)>0&&<small className="sr72-stage-gold">전투 시작 골드 +{nextDungeonGold(p).toLocaleString(locale)}</small>}
  <StageRecruitReward cleared={p.clear.includes(stage)}/>
 </>}
 {(tab==='upgrade')&&<ResearchV36 p={p} now={now} onChange={onChange} tab={tab} askConfirm={askConfirm} onResearchUpdate={onResearchUpdate}/>}
{tab==='mission'&&(()=>{const period=missionPeriod,current=period==='daily'?p.day===dayKey(now):p.week===weekKey(now),o=current?p[period]:{};const d=new Date(now+9*3600000),left=86400000-(now+9*3600000)%86400000+(period==='weekly'?(7-d.getUTCDay())%7*86400000:0);return <div className="sr48-box"><nav className="sr32-subtabs">{['daily','weekly'].map(k=><button key={k} aria-pressed={period===k} onClick={()=>setMissionPeriod(k)}>{k==='daily'?'일일':'주간'} 임무</button>)}</nav><small>초기화까지 {Math.floor(left/3600000)}시간 {Math.floor(left%3600000/60000)}분</small>{MISSION_GOALS[period].map(([id,n,reward])=><div className="sr48-mission-row" key={id}><div><strong>{{runs:'⚔ 전투',kills:'◎ 적 처치',clears:'◆ 클리어',trials:'⬡ 시련'}[id]}</strong><small>{Math.min(n,o[id]||0)}/{n}</small><progress max={n} value={Math.min(n,o[id]||0)}/></div>{btn(o['claimed_'+id]?'수령 완료':'◇ '+reward,()=>change(v=>claimMission(v,period,id,now)),!missionRewardAvailable(p,period,[id,n],now))}</div>)}{btn('모든 임무 보상 일괄 수령 · '+availableMissions.length+'개 / ◇ '+availableMissions.reduce((s,v)=>s+v[2],0),()=>change(v=>claimAllMissions(v,now)),!availableMissions.length)}</div>;})()}
{facility==='guild'?<FleetV115 onLogin={onLogin} session={session} locale={locale} campaign={p}/>:<GrowthV31Panel hangarSection={facility==='followers'?hangarSection:undefined} onHangarSection={facility==='followers'?chooseHangarSection:undefined} returnToLobby={facility==='relics'?()=>setFacility(null):undefined} equipmentDraw={equipmentDraw} onBetaDungeonReset={onBetaDungeonReset} snapshot={snapshot} onFollowerTab={facility==='followers'?setTab:undefined} askConfirm={askConfirm} disabled={disabled} key={facility==='followers'?'follower-facility':tab} tab={facility==='followers'?(hangarSection==='relics'?'relics':'followers'):tab} value={p} onChange={onChange} onTrial={onTrial} now={now} btn={btn}/>}</div>{facility!=='relics'&&<div className={'sr38-return sr54-return sr106-lobby-return-row'+(facility==='stage'?' sr78-stage-footer':'')}>
 <LobbyReturnButton locale={locale} onClick={()=>setFacility(null)} /></div>}{facility==='research'&&orderOpen&&<UpgradeOrderV62 order={upgradeOrder} maxLevel={labBattleUpgradeCap(p)} onChange={saveUpgradeOrder} onClose={()=>setOrderOpen(false)} locale={locale}/>}</div>}</section>;}

function StageArrowControl({disabled,move,commit,label,children}){const latest=useRef({move,commit,disabled}),timer=useRef(null),held=useRef(false),startAt=useRef(0);latest.current={move,commit,disabled};const stop=()=>{if(!held.current)return;held.current=false;clearTimeout(timer.current);latest.current.commit();};const tick=()=>{if(!held.current)return;if(latest.current.disabled){stop();return;}latest.current.move();timer.current=setTimeout(tick,Date.now()-startAt.current>=2000?50:100);};useEffect(()=>()=>{held.current=false;clearTimeout(timer.current);},[]);return <button disabled={disabled} aria-label={label} onPointerDown={e=>{if(e.button!==0||held.current)return;e.preventDefault();e.currentTarget.setPointerCapture?.(e.pointerId);held.current=true;startAt.current=Date.now();latest.current.move();timer.current=setTimeout(tick,500);}} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onContextMenu={e=>e.preventDefault()} onClick={e=>{if(e.detail===0&&!held.current){latest.current.move();latest.current.commit();}}}>{children}</button>;}

export default localized(CampaignV30Panel);
const StageArrow=localized(StageArrowControl);
