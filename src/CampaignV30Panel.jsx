import ArenaGuideV204 from './ArenaGuideV204.jsx';
import {advanceArenaLobby,arenaLobbyStep} from './arenaPresetsV203.js';
import {DrawTicketAmount} from './DrawTicketV115.jsx';
import {DrawTicketIcon,ticketName} from './DrawTicketV115.jsx';
import {startingBattleSpeed,nextStartingBattleSpeed} from './games/star-breaker/core/startingBattleSpeed.js';
import {researchLobbyGuideStep,advanceResearchBattleGuide} from './researchOnboarding.js';
import ChapterPagerArrow from './ChapterPagerArrow.jsx';
import {walletAmount} from './walletAmountsV58.js';
import './LobbyMenuCoverV164.css';
import {rewardStarAppearance,rewardStarReplay,restartRewardStar} from './games/star-breaker/core/rewardStarGrowth.js';
import './RewardStarGrowth.css';
import {dailyDungeonGuideStep,isDailyDungeonExplanation,advanceDailyDungeonGuide} from './dailyDungeonOnboarding.js';
import StarterWalkthrough from './StarterWalkthroughV157.jsx';
import {lobbyFacilityLocked,lobbyFacilityLockStage,starterAction} from './starterProgressionV157.js';
import RewardStarsV142 from './RewardStarsV142.jsx';
import {REWARD_GATHER_MS} from './rewardStarsV142.js';
import LobbyWheelV140 from './LobbyWheelV140.jsx';
import './LobbyWheelV140.css';
import './LobbyControlsV143.css';
import './OrbitalRouteV126.css';
import {CurrencyIcon} from './CurrencyIconV121.jsx';
import {AchievementCrystalIcon,crystalLabelFor} from './AchievementCrystalIcon.jsx';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import FleetV115 from './FleetV115.jsx';
import {HANGAR_TABS,hangarComingSoon,hangarSwipeV116,isOpenHangarSection} from './hangarSwipeV116.js';
import useSwipeTabsV108 from './useSwipeTabsV108.js';
import './HangarV115.css';
import './VoidLobbyV123.css';
import StarfieldV124 from './StarfieldV124.jsx';
import {starCrystalBalance} from './games/star-breaker/core/premiumV76.js';
import {RELEASE_VERSION} from './releaseVersion.js';
import LobbyReturnButton from './LobbyReturnButton.jsx';
import './MenuBackdropV96.css';
import useAndroidBack from './useAndroidBack.js';
import HomeBattlePreferencesV67 from './HomeBattlePreferencesV67.jsx';
import {nextDungeonGold} from './games/star-breaker/core/economyV36.js';
import {campaignStageDifficulty} from './games/star-breaker/core/balance.js';
import './StageHardV60.css';
import {chapterPageForStage,chapterStageLabel,stagePickerPage,stageChapter,chapterJumpPage} from './games/star-breaker/core/stagePickerV78.js';
import {ChevronLeft,ChevronRight,LockKeyhole,Settings,Gift,Check,ClipboardCheck,Trophy,BookOpen,Award,Swords,Crosshair,Diamond,Shield,Clock3} from 'lucide-react';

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
import {productionInfo,productionDisplayMinutes} from './games/star-breaker/core/economyV36.js';
import {FACILITIES} from './SpaceHubV32.jsx';
import GrowthV31Panel,{StageRecruitReward} from './GrowthV31Panel.jsx';
import React,{useMemo,useEffect,useState,useRef} from 'react';
import {STAGE_COUNT,TEST_ALL_STAGES,STATS,MODULES,GRADES,RESEARCH,SYNERGIES,MISSION_GOALS,MISSION_COMPLETION_BONUS,completedMissionCount,missionProgressValue,normalizeCampaign,unlockedStage,stageLimit,upgradePrice,upgrade,drawGear,mergeGear,settleResearch,beginResearch,claimMission,claimAllMissions,availableMissionRewards,missionRewardAvailable,dayKey,weekKey} from './games/star-breaker/core/campaignV30.js';
const tabs=[['stage','스테이지'],['followers','부하 관리'],['acquire','부하 획득'],['shop','부하 상점'],['relics','유물'],['trial','일일 던전'],['gear','장비'],['upgrade','영구 강화'],['slots','부하 슬롯'],['research','연구소'],['collection','도감'],['mission','임무']];
const stageSelectionCopy={
 ko:['현재 선택','클리어 완료','잠김'],en:['Selected stage','Cleared','Locked'],ja:['選択中','クリア済み','未解放'],'zh-CN':['已选关卡','已通关','未解锁'],
 es:['Nivel seleccionado','Completado','Bloqueado'],fr:['Niveau sélectionné','Terminé','Verrouillé'],de:['Gewählter Level','Abgeschlossen','Gesperrt'],pt:['Fase selecionada','Concluída','Bloqueada']
};
const routeNodes=[[18,12],[50,12],[82,12],[73,36],[36,36],[20,61],[51,61],[83,61],[74,85],[31,85]];
const orbitalFacilities=new Set(['research','trial','shop','followers','stage','guild','mission']);
const lobbyOrder=['arena','trial','research','followers','guild','shop'];
const facilityIcon={followers:'fleet',guild:'fleet',relics:'lens',shop:'coin',trial:'crate'};
function StageDifficultyDots({rank}){
 return rank==='normal'?null:<span className="sr126-stage-dots" data-rank={rank} aria-hidden="true"/>;
}
const missionNewLabels={
 allComplete:{ko:'모든 임무 완료 보상',en:'All missions bonus',ja:'全任務達成報酬','zh-CN':'全部任务完成奖励',es:'Bono por todas las misiones',fr:'Bonus de missions complètes',de:'Bonus für alle Missionen',pt:'Bônus por todas as missões'},
 dungeons:{ko:'일일던전',en:'Daily dungeons',ja:'日替わりダンジョン','zh-CN':'每日副本',es:'Mazmorras diarias',fr:'Donjons quotidiens',de:'Tägliche Dungeons',pt:'Masmorras diárias'},
 bosses:{ko:'보스 처치',en:'Boss defeats',ja:'ボス撃破','zh-CN':'击败首领',es:'Jefes derrotados',fr:'Boss vaincus',de:'Besiegte Bosse',pt:'Chefes derrotados'},
 seconds:{ko:'누적 전투 시간',en:'Total battle time',ja:'累計戦闘時間','zh-CN':'累计战斗时间',es:'Tiempo de combate total',fr:'Temps de combat total',de:'Gesamte Kampfzeit',pt:'Tempo total de combate'},
};
const missionIcons={runs:Swords,kills:Crosshair,clears:Diamond,bosses:Shield,seconds:Clock3,dungeons:Award};
const missionProgressText=(id,progress,goal,locale)=>{
 if(id!=='seconds')return progress+'/'+goal;
 const unit=(value,key)=>new Intl.NumberFormat(locale,{style:'unit',unit:key,unitDisplay:'narrow'}).format(value);
 return (progress>=60?unit(Math.floor(progress/60),'minute')+(progress%60?' '+unit(progress%60,'second'):''):unit(progress,'second'))+' / '+unit(goal/60,'minute');
};
function CampaignV30Panel({locale="ko",value,onChange,onStage,onTrial,onResume,canResume=false,disabled=false,achievementPending=0,achievementsOpen=false,onAchievements,onGuide,onSettings,onRankings,onArena,snapshot,askConfirm,onProductionClaim,onResearchUpdate,onBetaDungeonReset,equipmentDraw,session,onLogin,returnToDungeons=false,lobbyMenuOpen=false,lobbyMenuClosing=false,starterProgress,onLobbyMenuToggle,replayStage=0,onReplayDone}){const [fleetReplaySeen,setFleetReplaySeen]=useState(false);const [missionPeriod,setMissionPeriod]=useState('daily'),[facility,setFacility]=useState(returnToDungeons?'trial':null),[tab,setTab]=useState(returnToDungeons?'trial':'stage'),[hangarSection,setHangarSection]=useState(null),[now,setNow]=useState(Date.now()),[selectedStage,setSelectedStage]=useState(null),[stagePage,setStagePage]=useState(0),[stageInput,setStageInput]=useState('');const [coreOpen,setCoreOpen]=useState(false),[orderOpen,setOrderOpen]=useState(false),[upgradeOrder,saveUpgradeOrder]=useUpgradeOrder(),[lastProduction,setLastProduction]=useState(null),claimNotice=useRef(0),gatherTimer=useRef(0),finishGather=useRef(null),rewardRevealTimer=useRef(0),[rewardReveal,setRewardReveal]=useState(null),rewardAnchor=useRef(null),claimGuard=useRef(false),[starClaim,setStarClaim]=useState(null),launchFooter=useRef(null),launchButton=useRef(null),wheelDrag=useRef(null),skipWheelClick=useRef(false);
const [starterPicker,setStarterPicker]=useState(false);
const [researchGuideDrawer,setResearchGuideDrawer]=useState(false);
const [rewardReplayOpen,setRewardReplayOpen]=useState(false);
useEffect(()=>{if(facility)setRewardReplayOpen(false);},[facility]);
const [hangarLockNotice,setHangarLockNotice]=useState(false),hangarLockNoticeTimer=useRef(0);
const showHangarLockNotice=()=>{
 clearTimeout(hangarLockNoticeTimer.current);
 setHangarLockNotice(true);
 hangarLockNoticeTimer.current=setTimeout(()=>setHangarLockNotice(false),1500);
};
useEffect(()=>{if(facility!=='followers')setHangarLockNotice(false);return ()=>clearTimeout(hangarLockNoticeTimer.current);},[facility]);
useEffect(()=>()=>{clearTimeout(claimNotice.current);clearTimeout(gatherTimer.current);clearTimeout(rewardRevealTimer.current);},[]);
useAndroidBack(20,()=>{
 if(orderOpen){setOrderOpen(false);return true;}
 if(facility==='followers'&&hangarSection){setHangarSection(null);return true;}
 if(facility){setFacility(null);return true;}
 if(lobbyMenuOpen){onLobbyMenuToggle?.();return true;}
 if(lobbyMenuClosing)return true;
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
const collectAll=()=>{
 if(claimGuard.current)return;
 const received=onProductionClaim?.();
 if(!received||(!received.gold&&!received.follower))return;
 clearTimeout(claimNotice.current);
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const done=()=>{
  clearTimeout(gatherTimer.current);finishGather.current=null;
  const finalLook=rewardStarAppearance(received.rewardStar,received.claimedAt);
  if(!reducedMotion&&rewardAppearance.kind==='star'&&finalLook.kind!=='star'){
   setRewardReveal(rewardStarAppearance(received.rewardStar,received.claimedAt,{beforeEnding:true}));
   rewardRevealTimer.current=setTimeout(()=>{setRewardReveal(null);claimGuard.current=false;},850);
  }else{claimGuard.current=false;}
  setStarClaim(null);setLastProduction(received);claimNotice.current=setTimeout(()=>setLastProduction(null),4200);
 };
 if(rewardElapsed>0&&!reducedMotion){
  claimGuard.current=true;finishGather.current=done;setLastProduction(null);setStarClaim({at:performance.now(),elapsed:rewardElapsed,rewardAppearance});gatherTimer.current=setTimeout(done,REWARD_GATHER_MS);
 }else done();
};const p=useMemo(()=>normalizeCampaign(value),[value,Math.floor((now+9*3600000)/86400000)]);useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);const change=f=>onChange(f(p));const goldReward=gold=>{const amount=walletAmount(gold,locale);return <span className="sr193-mission-gold" aria-label={translate('골드',locale)+' '+amount.exact} title={amount.exact}><CurrencyIcon kind="gold"/><span>{amount.shown}</span></span>;};
const btn=(name,fn,disabled=false)=><button type="button" disabled={disabled} onClick={fn} style={{padding:'8px 10px',borderRadius:7,border:'1px solid #647d9c',background:disabled?'#253042':'#20496c',color:disabled?'#8b9bb1':'#e4f5ff'}}>{name}</button>;
const limit=stageLimit(p),stage=Math.min(limit,selectedStage||p.selectedStage||unlockedStage(p));
const locked=id=>lobbyFacilityLocked(p.clear,id,Boolean(p.betaV76));
const walkthrough=starterAction({open:lobbyMenuOpen,facility,section:hangarSection,growth:p.growth,active:starterProgress==='hangar'&&!locked('followers')&&!disabled&&!achievementsOpen,selected:starterPicker,lobbyVisits:p.starterLobbyVisitsV167});
const labWalkthrough=researchLobbyGuideStep(p,{open:lobbyMenuOpen,closing:lobbyMenuClosing,facility,drawer:researchGuideDrawer,
 blocked:disabled||achievementsOpen||coreOpen||orderOpen||starterProgress==='hangar'});
const dailyWalkthrough=dailyDungeonGuideStep(p,{open:lobbyMenuOpen,closing:lobbyMenuClosing,facility,
 blocked:disabled||achievementsOpen||coreOpen||orderOpen||starterProgress==='hangar'||Boolean(labWalkthrough)||Boolean(p.betaV76)});
const fleetReplay=replayStage===7&&!disabled;
const arenaGuide=!fleetReplay&&!facility&&!walkthrough&&!labWalkthrough&&!dailyWalkthrough&&!disabled&&!achievementsOpen&&!coreOpen&&!lobbyMenuClosing?arenaLobbyStep(p):null;
const onArenaMenu=()=>{if(arenaGuide==='menu'||arenaGuide==='unlock')onChange(advanceArenaLobby(arenaGuide==='unlock'?advanceArenaLobby(p,'unlock'):p,'menu'));onLobbyMenuToggle();};
const onResearchControlDone=step=>(onResearchUpdate??change)(campaign=>
 isDailyDungeonExplanation(step)?advanceDailyDungeonGuide(campaign,step):advanceResearchBattleGuide(campaign,step));
const onStartingSpeed=training=>(onResearchUpdate??change)(campaign=>{
 const next={...campaign,startingBattleSpeed:nextStartingBattleSpeed(campaign)};
 return training?advanceResearchBattleGuide(next,'researchSpeed'):next;
});
const setStageValue=n=>{
 const value=Math.max(1,Math.min(limit,n));
 setSelectedStage(value);
 onChange({...p,selectedStage:value});
};
const rewardAppearance=rewardReveal??starClaim?.rewardAppearance??rewardStarAppearance(p.rewardStarV164,now);
const rewardStyle=rewardAppearance.kind==='star'?{'--sr-star-scale':rewardAppearance.scale,'--sr-star-drop':rewardAppearance.drop+'px','--sr-star-color':rewardAppearance.color.map(c=>Math.round(c*255)).join(' ')}:undefined;
const replay=rewardAppearance.kind==='star'?null:rewardStarReplay(p.rewardStarV164,now);
const replayCopy={
 ko:['새 항성 시작',n=>n+'일 후 열림'],en:['Start a new star',n=>'Unlocks in '+n+(n===1?' day':' days')],
 ja:['新しい恒星を始める',n=>n+'日後に解放'],'zh-CN':['开启新恒星',n=>n+'天后解锁'],
 es:['Iniciar una estrella',n=>'Se desbloquea en '+n+(n===1?' día':' días')],
 fr:['Nouvelle étoile',n=>'Se débloque dans '+n+(n===1?' jour':' jours')],
 de:['Neuen Stern starten',n=>'In '+n+(n===1?' Tag':' Tagen')+' verfügbar'],
 pt:['Iniciar nova estrela',n=>'Disponível em '+n+(n===1?' dia':' dias')],
}[locale]??['Start a new star',n=>'Unlocks in '+n+' days'];
const startNextRewardStar=()=>{
 const next=restartRewardStar(p.rewardStarV164,Date.now());
 if(next===p.rewardStarV164)return;
 setRewardReplayOpen(false);
 onChange({...p,rewardStarV164:next});
};
const prod=productionInfo(p,now),open=id=>{if(id==='relics'||locked(id))return;if(id==='core'){setCoreOpen(true);return;}if(id==='arena'){const step=arenaLobbyStep(p);if(step){const menu=step==='unlock'?advanceArenaLobby(p,'unlock'):p;const entry=advanceArenaLobby(menu,'menu');onChange(advanceArenaLobby(entry,'entry'));}(onArena??onRankings)?.();return;}if(id==='achievements'){onAchievements?.();return;}setFacility(id);if(id==='followers')setHangarSection(null);setTab(FACILITIES.find(d=>d.id===id)?.tabs[0]||id);if(id==='stage'){setStagePage(chapterPageForStage(stage));setStageInput('');}},group=FACILITIES.find(d=>d.id===facility);useEffect(()=>{window.scrollTo(0,0);},[facility]);
const visitLobbyShortcut=(id,show)=>{
 if(walkthrough===id){
  onChange({...p,starterLobbyVisitsV167:{...p.starterLobbyVisitsV167,[id]:true}});
 }
 show?.();
};
const chooseHangarSection=next=>setHangarSection(current=>{const result=typeof next==='function'?next(current):next;return !isOpenHangarSection(result)||locked(result)?current:result;});
const hangarInlineBack=facility==='followers'&&Boolean(hangarSection);
const hangarSwipe=useSwipeTabsV108(direction=>{
 chooseHangarSection(current=>hangarSwipeV116(current,direction));
},facility==='followers'&&!walkthrough);
const [,clearedLabel,lockedLabel]=stageSelectionCopy[locale]||stageSelectionCopy.en;
const rewardReady=Boolean(prod.amount.gold||prod.amount.follower);
const beginWheelDrag=event=>{
 if(!event.isPrimary)return;
 skipWheelClick.current=false;wheelDrag.current=null;
 if(event.button!==0||disabled||!lobbyMenuOpen||!event.target.closest?.('.sr140-sector[data-route]'))return;
 wheelDrag.current={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
};
const trackWheelDrag=event=>{
 const drag=wheelDrag.current;
 if(!drag||drag.id!==event.pointerId)return;
 if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>=16)drag.moved=true;
};
const endWheelDrag=event=>{
 const drag=wheelDrag.current;
 if(!drag||drag.id!==event.pointerId)return;
 trackWheelDrag(event);wheelDrag.current=null;
 if(!drag.moved)return;
 // Dragging a sector must not also activate its click or collect the reward.
 skipWheelClick.current=true;
 const r=launchButton.current?.getBoundingClientRect();
 if(r&&lobbyMenuOpen&&Math.hypot(event.clientX-(r.left+r.width/2),event.clientY-(r.top+r.height/2))<=Math.min(r.width,r.height)/2+5)
  onLobbyMenuToggle?.();
};
const consumeWheelDragClick=event=>{
 if(!skipWheelClick.current||event.detail===0)return;
 skipWheelClick.current=false;event.preventDefault();event.stopPropagation();
};
const collectFromLobbyBackground=event=>{
 if(event.defaultPrevented||event.detail===0||facility||disabled||coreOpen||orderOpen||!rewardReady||claimGuard.current)return;
 const target=event.target;
 if(!(target instanceof Element)||!event.currentTarget.contains(target))return;
 if(target.closest('button,a,input,select,textarea,label,summary,[role="button"],[role="link"],[role="dialog"],[contenteditable]:not([contenteditable="false"]),dialog'))return;
 collectAll();
};
const rewardElapsed=rewardReady?Math.max(prod.used,prod.elapsed.relic):0;
const rewardMinutes=starClaim?0:productionDisplayMinutes(p,rewardElapsed,now);
const rewardHours=Math.floor(rewardMinutes/60);
const availableMissions=availableMissionRewards(p,now);
const missionPrize=(kind,reward)=>kind?<DrawTicketAmount kind={kind} amount={reward} locale={locale}/>:goldReward(reward);
const labUnread=labCompletionUnread(p);
useEffect(()=>{
 if(facility==='research'&&labUnread)onResearchUpdate?.(markLabCompletionSeen);
},[facility,labUnread,onResearchUpdate]);

const orbital=!facility||orbitalFacilities.has(facility);
const stageRank=campaignStageDifficulty(stage),stageHard=stageRank!=='normal',stageLabel=chapterStageLabel(stage);
 const hardName=rank=>rank==='very-hard'?'VERY HARD':'HARD';
 const picker=facility==='stage'?stagePickerPage(stagePage,STAGE_COUNT,limit,p.clear,stage):null;
 const chapter=picker?stageChapter(picker.start):null;
 const targetChapterPage=picker?chapterJumpPage(stageInput,picker.maxPage):null;
 const stepChapter=direction=>setStagePage(page=>Math.max(0,Math.min(picker.maxPage,page+direction)));
 const chapterLabel=chapter=>locale==='ko'?`챕터 ${chapter.id} · ${chapter.ko}`:`Chapter ${chapter.id} · ${chapter.en}`;
return <section className={'sr32-command sr123-void'+(facility?' sr36-facility-active':'')} {...(!facility?{onClick:collectFromLobbyBackground,onPointerDownCapture:beginWheelDrag,onPointerMoveCapture:trackWheelDrag,
 onPointerUpCapture:endWheelDrag,onPointerCancelCapture:()=>{wheelDrag.current=null;},onClickCapture:consumeWheelDragClick}:{})} data-lobby-menu={lobbyMenuOpen?'open':'closed'} data-lobby-menu-closing={lobbyMenuClosing||undefined} data-orbital-screen={orbital?(facility||'lobby'):undefined}>{!facility?<><div className="sr-lobby-night-sky" aria-hidden="true"/><RewardStarsV142 anchor={rewardAnchor} elapsed={rewardElapsed} claim={starClaim} active={!disabled} onGathered={finishGather}/></>:orbital&&<StarfieldV124/>}{!facility&&<><header><div className="sr32-heading sr33-heading"><div className="sr33-brand"><strong>SUPER RUSH</strong><small>{RELEASE_VERSION}{p.betaV76&&<span className="sr76-beta-marker"> · BETA</span>}</small><button type="button" className="sr123-core-info" onClick={()=>open('core')}>기체 정보</button></div></div></header>
<nav className="sr143-shortcuts" aria-label={locale==='ko'?'로비 바로가기':'Lobby shortcuts'}>
  <div className="sr193-lobby-wallet">
    {[["gold",p.growth.coins,translate('골드',locale)],["crystal",starCrystalBalance(p),crystalLabelFor(locale)]].map(([kind,value,label])=>{
      const amount=walletAmount(value,locale);
      return <span key={kind} className="sr193-wallet-value" data-lobby-balance={kind} title={label+' '+amount.exact} aria-label={label+' '+amount.exact}>
        {kind==='gold'?<CurrencyIcon kind="gold"/>:<AchievementCrystalIcon className="sr121-currency-icon"/>}<b>{amount.shown}</b>
      </span>;
    })}
  </div>
  <button type="button" data-lobby-tutorial-target="settings" onClick={onSettings}><Settings size={16} aria-hidden="true"/>{translate('설정',locale)}</button>
    <button type="button" data-lobby-tutorial-target="guide" disabled={!lobbyMenuOpen} onClick={onGuide}><BookOpen size={16} aria-hidden="true"/>{translate('가이드',locale)}</button>
    <button type="button" data-lobby-tutorial-target="mission" disabled={!lobbyMenuOpen} aria-label={availableMissions.length?'임무 · 받을 보상 있음':undefined} onClick={()=>visitLobbyShortcut('mission',()=>open('mission'))}><ClipboardCheck size={16} aria-hidden="true"/>{translate('임무',locale)}{availableMissions.length>0&&<i aria-hidden="true"/>}</button>
    <button type="button" data-lobby-tutorial-target="achievements" disabled={!lobbyMenuOpen} onClick={()=>visitLobbyShortcut('achievements',()=>open('achievements'))}><Award size={16} aria-hidden="true"/>{translate('업적',locale)}{achievementPending>0&&<i aria-label="확인할 콘텐츠 있음"/>}</button>
    {onRankings&&<button type="button" data-lobby-tutorial-target="rank" disabled={!lobbyMenuOpen||locked('rank')} onClick={onRankings}>{locked('rank')?<LockKeyhole size={16} aria-hidden="true"/>:<Trophy size={16} aria-hidden="true"/>}{translate('랭킹',locale)}</button>}
</nav>
<div className="sr142-utilities">
 <div className="sr142-production" data-reward-form={rewardAppearance.kind} data-reward-days={rewardAppearance.count} data-reward-growth={rewardAppearance.growthStage} style={rewardStyle}>
  <button type="button" className="sr142-claim" data-collecting={starClaim?true:undefined} disabled={disabled||(!rewardReady&&!replay)||Boolean(starClaim||rewardReveal)} onClick={()=>{if(replay)setRewardReplayOpen(v=>!v);if(rewardReady)collectAll();}} aria-describedby={rewardMinutes>0?"sr-lobby-reward-status":undefined} aria-label={locale==='ko'?'보상 받기':translate('기지 생산 보상 한 번에 받기',locale)}>
   <span className="sr142-claim-anchor" ref={rewardAnchor} aria-hidden="true"/>
  </button>
  {rewardMinutes>0&&<small className="sr142-claim-status" id="sr-lobby-reward-status">{locale==='ko'?(rewardHours?rewardHours+'시간 '+(rewardMinutes%60?rewardMinutes%60+'분 ':'')+'누적':rewardMinutes+'분 누적'):(rewardHours?rewardHours+'h ':'')+(rewardMinutes%60)+'m'}</small>}
  {rewardReplayOpen&&replay&&<div className="sr164-replay-choice">
   <button type="button" disabled={!replay.ready||disabled||Boolean(starClaim)} aria-describedby={!replay.ready?'sr164-replay-wait':undefined} onClick={startNextRewardStar}>{replay.ready?<span aria-hidden="true">✦</span>:<LockKeyhole aria-hidden="true"/>}{replayCopy[0]}</button>
   {!replay.ready&&<small id="sr164-replay-wait">{replayCopy[1](replay.daysLeft)}</small>}
  </div>}
  {lastProduction&&<div className="sr142-receipt" role="status" aria-atomic="true">
   <strong>{translate('받음',locale)}</strong>
   <span><CurrencyIcon kind="gold"/>{translate('골드',locale)} <b title={walletAmount(lastProduction.gold,locale).exact}>+{walletAmount(lastProduction.gold,locale).shown}</b></span>
   <span><DrawTicketIcon kind="follower" locale={locale} decorative/>{ticketName('follower',locale)} <b title={walletAmount(lastProduction.follower,locale).exact}>+{walletAmount(lastProduction.follower,locale).shown}</b></span>
  </div>}
 </div>

</div>
  <div className="sr123-lobby-deck">
   <div className="sr124-dial">
   <aside className="sr123-facility-rail">
    <button type="button" className="sr123-rail-switch sr164-menu-open" disabled={lobbyMenuOpen||lobbyMenuClosing} aria-hidden={lobbyMenuOpen||undefined} aria-expanded="false" aria-controls="sr140-facilities" data-arena-guide-target={!lobbyMenuOpen&&arenaGuide==='menu'||undefined} onClick={onArenaMenu} aria-label="메뉴"><span aria-hidden="true">●</span> <span className="sr144-menu-caption">메뉴</span></button>
    {lobbyMenuOpen&&<button type="button" className="sr123-rail-switch sr164-menu-close" aria-expanded="true" aria-controls="sr140-facilities" onClick={onLobbyMenuToggle} aria-label="닫기"><span aria-hidden="true">×</span> <span className="sr144-menu-caption">닫기</span></button>}
   </aside><div className="sr61-launch-footer" ref={launchFooter}>
  <div className="sr61-launch-inner">{fleetReplay&&!fleetReplaySeen&&<ArenaGuideV204 locale={locale} message="함대가 열렸습니다." onDismiss={()=>setFleetReplaySeen(true)}/>}
  {fleetReplay&&fleetReplaySeen&&<ArenaGuideV204 locale={locale} message={lobbyMenuOpen?'함대를 선택하세요.':'메뉴를 열어 보세요.'} target={lobbyMenuOpen?'[data-route=guild]':'.sr164-menu-open'}/>}
  {arenaGuide==='unlock'&&<ArenaGuideV204 locale={locale} message="아레나가 열렸습니다." onDismiss={()=>onChange(advanceArenaLobby(p,'unlock'))}/>}
  {arenaGuide==='menu'&&!lobbyMenuOpen&&<ArenaGuideV204 locale={locale} message="메뉴를 열어 보세요." target=".sr164-menu-open"/>}
  {arenaGuide==='entry'&&<ArenaGuideV204 locale={locale} message={lobbyMenuOpen?'아레나를 선택하세요.':'메뉴에서 아레나를 선택하세요.'} target={lobbyMenuOpen?'[data-route=arena]':'.sr164-menu-open'}/>}
    <div className="sr32-stage-select sr33-stage-select">
      <button type="button" className="sr47-stage-info" onClick={()=>open('stage')} aria-label={"스테이지 선택 및 정보 · "+stageLabel+(stageHard?' · '+hardName(stageRank):'')}><span className="sr109-stage-label">STAGE {stageLabel}</span><span className="sr109-stage-trailing" aria-hidden="true"><StageDifficultyDots rank={stageRank}/><span className="sr109-stage-caret">▾</span></span></button>
    </div>
    <HomeBattlePreferencesV67 menuOpen={lobbyMenuOpen} researchGuide={labWalkthrough} onDrawerChange={setResearchGuideDrawer} initialSpeed={startingBattleSpeed(p)} onStartingSpeed={onStartingSpeed} maxLevel={labBattleUpgradeCap(p)} locale={locale} disabled={disabled}>
      <nav id="sr140-facilities" className="sr140-wheel-dock" aria-hidden={!lobbyMenuOpen||undefined} aria-label={translate('시설 메뉴',locale)}>
        <LobbyWheelV140 expanded={lobbyMenuOpen} locale={locale} items={lobbyOrder.map(id=>{
          const item=FACILITIES.find(f=>f.id===id);
          const label=translate(id==='followers'?'격납고':item.name,locale);
          const badge=id==='research'&&labUnread||id==='followers'&&equipmentDraw?.status==='complete'||id==='arena'&&arenaGuide==='entry';
          const progress=id==='research'&&(readLabSchedule(p).active?.endsAt??0)>now||id==='followers'&&equipmentDraw?.status==='drawing';
          return {id,label,badge,progress,guide:id==='arena'&&arenaGuide==='entry',lockStage:lobbyFacilityLockStage(p.clear,id,Boolean(p.betaV76))};
        })} onSelect={item=>open(item.id)} />
      </nav>
      <button type="button" ref={launchButton} className="sr32-launch-btn sr47-start sr61-start" disabled={disabled} onClick={()=>onStage(stage)}>
        <span>전투 시작</span>
      </button>
    </HomeBattlePreferencesV67>

  </div>
</div>
</div>
</div>

<FacilityQuickDialog open={coreOpen} onClose={()=>setCoreOpen(false)} title={translate('기체 정보',locale)} locale={locale}>
  <div className="sr120-lobby-core-info"><small>{translate('장착 부하 {0}/{4} · 보유 {1} · 도감 {2}/{3}',locale).replace('{0}',p.growth.equipped.length).replace('{4}',activeLayoutSlots(p.growth.ringLayouts).length).replace('{1}',walletAmount(p.growth.followers.length,locale).shown).replace('{2}',p.growth.discoveries.length).replace('{3}',MODULES.length)}</small><small>{translate('장비 열쇠 조각',locale)} <span title={walletAmount(p.growth.relicTickets,locale).exact}>{walletAmount(p.growth.relicTickets,locale).shown}</span></small>{STATS.map(([id,n])=><small key={id}>{translate('{0} · 영구 강화 Lv.{1}',locale).replace('{0}',translate(n,locale)).replace('{1}',p.permanent[id])}</small>)}</div>
</FacilityQuickDialog>
</>}{facility&&!locked(facility)&&<div className={'sr36-facility-page'+(facilityIcon[facility]?' sr51-themed':'')+(facility==='relics'?' sr51-equipment-page':'')} data-facility={facility} role="region" aria-label={translate(group?.name||({stage:'스테이지',mission:'임무'}[facility])||facility,locale)} data-hangar-section={facility==='followers'?(hangarSection??'overview'):undefined} {...(facility==='followers'?hangarSwipe:{})}><header className="sr36-facility-header" data-context-header>{facility==='mission'&&<div className="sr180-mission-heading"><small>SUPER RUSH</small><strong>{translate('임무',locale)}</strong></div>}{facility==='stage'&&TEST_ALL_STAGES&&<small className="sr124-header-detail">{locale==='ko'?'테스트 · 전체 해금':'Test · All unlocked'}</small>}{facility==='trial'&&<small className="sr124-header-detail">{locale==='ko'?'KST 자정 초기화':'Resets at midnight KST'}</small>}{facility==='shop'&&<small className="sr124-header-detail"><AchievementCrystalIcon className="sr121-currency-icon"/>{locale==='ko'?'보유':'Balance'} {walletAmount(starCrystalBalance(p),locale).shown}</small>}</header>{facility==='followers'&&<nav className="sr32-subtabs sr36-facility-tabs sr115-hangar-tabs" aria-label={translate('격납고',locale)}>{HANGAR_TABS.map(({id,label,comingSoon})=>comingSoon?
 <button type="button" key={id} data-starter-tab={id} data-coming-soon aria-label={translate(label,locale)+' · '+hangarComingSoon(locale)} onClick={showHangarLockNotice}><LockKeyhole width={19} height={19} aria-hidden="true"/></button>:
 <button type="button" key={id} data-starter-tab={id} disabled={locked(id)} aria-pressed={hangarSection===id} onClick={()=>chooseHangarSection(current=>current===id?null:id)}>{translate(label,locale)}</button>)}
 <span role="status" className="sr162-hangar-lock-notice" data-visible={hangarLockNotice||undefined}>{hangarLockNotice?hangarComingSoon(locale):''}</span></nav>}{facility!=='followers'&&facility!=='guild'&&group&&group.tabs.length>1&&<nav className="sr32-subtabs sr36-facility-tabs">{group.tabs.map(id=>tabs.find(([key])=>key===id)).map(([id,n])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{n}</button>)}</nav>}<div key={facility==='followers'?'follower-facility':tab} className="sr36-facility-content"> {picker&&tab==='stage'&&<>
  <section className="sr126-route" aria-label={chapterLabel(chapter)}>
   <header className="sr126-route-head">
    <h2>{locale==='ko'?chapter.ko:chapter.en}</h2>
    <div className="sr36-stage-jump sr83-stage-pages">
     <ChapterPagerArrow label={translate('이전 챕터',locale)} disabled={picker.page<=0} onStep={()=>stepChapter(-1)}><ChevronLeft size={24} aria-hidden="true"/></ChapterPagerArrow>
     <strong>{translate('챕터',locale)} {chapter.id} / {picker.maxPage+1}</strong>
     <ChapterPagerArrow label={translate('다음 챕터',locale)} disabled={picker.page>=picker.maxPage} onStep={()=>stepChapter(1)}><ChevronRight size={24} aria-hidden="true"/></ChapterPagerArrow>
    </div>
   </header>
   <div className="sr126-route-map">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M18 12C28 11 33 15 50 12S70 10 82 12C100 14 100 34 73 36C58 40 52 33 36 36C13 38 3 54 20 61C30 66 45 61 51 61S71 58 83 61C100 67 99 82 74 85C56 91 51 82 31 85" fill="none" vectorEffect="non-scaling-stroke"/></svg>
    {picker.tiles.map(({id:n,cleared,selected,locked},i)=>{
     const rank=campaignStageDifficulty(n), title=chapterStageLabel(n),[x,y]=routeNodes[i];
     const label=[title,cleared?clearedLabel:null,locked?lockedLabel:null,rank!=='normal'?hardName(rank):null].filter(Boolean).join(' · ');
     return <button key={n} type="button" className="sr126-route-node" style={{'--x':x+'%','--y':y+'%'}}
      disabled={locked||disabled} aria-pressed={selected} aria-label={label} data-cleared={cleared} data-rank={rank}
      onClick={()=>{setStageValue(n);setFacility(null);}}>
       <span className="sr126-stage-orb" aria-hidden="true">{locked?<LockKeyhole size={13}/>:cleared?<b className="sr126-stage-clear-mark">✓</b>:<i/>}<StageDifficultyDots rank={rank}/></span>
       <span>{title}</span>
     </button>;
    })}
   </div>
   <div className="sr64-stage-legend sr126-route-legend">
    <small className="sr78-stage-legend-clear"><b aria-hidden="true">✓</b> {clearedLabel}</small>
    {!TEST_ALL_STAGES&&<small><LockKeyhole aria-hidden="true" size={10}/> {lockedLabel}</small>}
    <small><i aria-hidden="true"/> HARD</small><small data-rank="very-hard"><i aria-hidden="true"/><i aria-hidden="true"/> VERY HARD</small>
   </div>
   <div className="sr146-stage-route-footer"><div className="sr106-lobby-return-row"><LobbyReturnButton locale={locale} onClick={()=>setFacility(null)}/></div><div className="sr126-route-card">
    <div className="sr126-route-selection" role="status" aria-live="polite">
     <span>{translate('챕터 선택',locale)}</span><strong>{chapter.id}</strong>
    </div>
    <form className="sr36-stage-jump" onSubmit={e=>{e.preventDefault();if(targetChapterPage===null)return;setStagePage(targetChapterPage);setStageInput('');}}>
     <input aria-label={translate('챕터 번호',locale)} inputMode="numeric" type="text" placeholder={String(chapter.id)} autoComplete="off" spellCheck={false} maxLength={2} value={stageInput} onChange={e=>setStageInput(e.target.value)}/>
     <button type="submit" disabled={targetChapterPage===null}>{translate('이동',locale)}</button>
    </form>
    <div className="sr126-route-note"><StageRecruitReward cleared={p.clear.includes(stage)}/></div>
   </div></div>
  </section>
  {nextDungeonGold(p)>0&&<small className="sr72-stage-gold">전투 시작 골드 +<span title={walletAmount(nextDungeonGold(p),locale).exact}>{walletAmount(nextDungeonGold(p),locale).shown}</span></small>}
 </>}
 {(tab==='upgrade')&&<ResearchV36 p={p} now={now} skillGuide={labWalkthrough==='researchSkillLab'} onChange={onChange} tab={tab} askConfirm={askConfirm} onResearchUpdate={onResearchUpdate}/>}
{tab==='mission'&&(()=>{const period=missionPeriod,current=period==='daily'?p.day===dayKey(now):p.week===weekKey(now),o=current?p[period]:{};const d=new Date(now+9*3600000),left=86400000-(now+9*3600000)%86400000+(period==='weekly'?(7-d.getUTCDay())%7*86400000:0);return <div className="sr48-box"><nav className="sr32-subtabs sr-mission-period" aria-label={locale==='ko'?'임무 기간':'Mission period'}>{['daily','weekly'].map(k=><button type="button" key={k} aria-pressed={period===k} onClick={()=>setMissionPeriod(k)}>{k==='daily'?'일일':'주간'} 임무</button>)}</nav><small>초기화까지 {Math.floor(left/3600000)}시간 {Math.floor(left%3600000/60000)}분</small>{MISSION_GOALS[period].map(([id,n,reward,kind])=>{const Graphic=missionIcons[id]??Diamond,ready=missionRewardAvailable(p,period,[id,n],now);return <div className="sr48-mission-row" key={id} data-claim-ready={ready}><span className="sr180-mission-icon" aria-hidden="true"><Graphic size={18}/></span><div><strong>{missionNewLabels[id]?.[locale]??missionNewLabels[id]?.en??{runs:'전투',kills:'적 처치',clears:'클리어',trials:'시련'}[id]}</strong><small>{missionProgressText(id,Math.min(n,missionProgressValue(o,id)),n,locale)}</small><progress max={n} value={Math.min(n,missionProgressValue(o,id))}/></div>{btn(o['claimed_'+id]?'수령 완료':missionPrize(kind,reward),()=>change(v=>claimMission(v,period,id,now)),!ready)}</div>;})}{(()=>{const bonus=MISSION_COMPLETION_BONUS[period],ready=missionRewardAvailable(p,period,bonus,now),done=current?completedMissionCount(p,period):0;return <div className="sr48-mission-row sr-mission-completion" data-claim-ready={ready}><span className="sr180-mission-icon" aria-hidden="true"><Award size={18}/></span><div><strong>{missionNewLabels.allComplete[locale]??missionNewLabels.allComplete.en}</strong><small>{done}/{bonus[1]}</small></div>{btn(o.claimed_allComplete?'수령 완료':missionPrize('slot',bonus[2]),()=>change(v=>claimMission(v,period,bonus[0],now)),!ready)}</div>;})()}{(()=>{const totals=availableMissions.reduce((sum,[,,reward,kind])=>{const group=kind??'gold';sum[group]=(sum[group]??0)+reward;return sum;},{}),[prefix]=translate('모든 임무 보상 일괄 수령 · '+availableMissions.length+'개 / ◆ '+(totals.gold??0),locale).split('◆');return btn(<>{availableMissions.length?prefix:prefix.replace(/\s*\/\s*$/,'')}{['gold','follower','slot'].filter(k=>totals[k]).map(k=><span className="sr-mission-bulk-prize" key={k}>{missionPrize(k==='gold'?null:k,totals[k])}</span>)}</>,()=>change(v=>claimAllMissions(v,now)),!availableMissions.length);})()}</div>;})()}
{facility==='guild'?<>{fleetReplay&&<ArenaGuideV204 locale={locale} message="함대에서 다른 플레이어와 함께 활동할 수 있습니다." onDismiss={onReplayDone} final/>}<FleetV115 onLogin={onLogin} session={fleetReplay?null:session} locale={locale} campaign={p}/></>:<GrowthV31Panel starterActive={starterProgress==='hangar'} onStarterPicker={walkthrough?setStarterPicker:undefined} hangarSection={facility==='followers'?hangarSection:undefined} onHangarSection={facility==='followers'?chooseHangarSection:undefined} reserveHangarBack={hangarInlineBack} equipmentDraw={equipmentDraw} onBetaDungeonReset={onBetaDungeonReset} initialDungeonId={returnToDungeons||undefined} snapshot={snapshot} onFollowerTab={facility==='followers'?setTab:undefined} askConfirm={askConfirm} disabled={disabled} key={facility==='followers'?'follower-facility':tab} tab={facility==='followers'?'followers':tab} value={p} onChange={onChange} onTrial={onTrial} now={now} btn={btn}/>}</div>{(facility!=='stage'||!picker)&&<div className={"sr38-return sr54-return sr106-lobby-return-row"+(facility==='followers'?' sr-hangar-shared-back':'')}>
 <LobbyReturnButton locale={locale} label={hangarInlineBack?'격납고로 돌아가기':undefined}
  onClick={()=>{if(hangarInlineBack)setHangarSection(null);else setFacility(null);}} /></div>}{facility==='research'&&orderOpen&&<UpgradeOrderV62 order={upgradeOrder} maxLevel={labBattleUpgradeCap(p)} onChange={saveUpgradeOrder} onClose={()=>setOrderOpen(false)} locale={locale}/>}</div>}<StarterWalkthrough locale={locale} action={walkthrough??labWalkthrough??dailyWalkthrough} onResearchControlDone={onResearchControlDone}/></section>;}


export default localized(CampaignV30Panel);
