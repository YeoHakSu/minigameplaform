import {ARENA_AUDIO_HANDOFF_MS} from './useArenaReplayMusic.js';
import {createReplayProfile,tutorialReplayStage} from './tutorialReplayV206.js';
import {initArenaPresets} from './arenaPresetsV203.js';
import {warmDungeonBattleAudio} from './dungeonBattleAudio.js';
import {BATTLE_NUMBER_DISPLAY_KEY,BATTLE_NUMBER_FIELDS,normalizeBattleNumberDisplay} from './battleNumberDisplay.js';
import {enrollDailyDungeonGuide} from './dailyDungeonOnboarding.js';
import {finishResearchWalkthrough,enrollFirstSkillResearchGuide,finishBattleSkillGuide,finishSkillResearchExitGuide} from './researchOnboarding.js';
import {normalizeBattleMusic} from './battleMusicTracksV175.js';
import {GUEST_FLEET_KEY} from './guestFleet.js';
import {facilityUnlockedByClear,STARTER_FIELD,enrollStarter,lobbyFacilityLocked,starterFollowerPlaced,starterSlotPlaced,starterLobbyReady,withStarterAreaResearch} from './starterProgressionV157.js';
import {LOBBY_GUIDE_KEY,LOBBY_MENU_CLOSE_MS} from './lobbyOnboardingV155.js';
import {normalizeProjectileSfx} from './projectileSfxV149.js';
import './OrbitalDialogsV126.css';
import {RELEASE_VERSION} from './releaseVersion.js';
import {backdropDismiss} from './backdropDismissV101.js';
import './PressFeedbackV97.css';
import {canChallengeDungeon} from './games/star-breaker/core/betaDungeonV97.js';
import {useEquipmentDrawV78} from './useEquipmentDrawV78.js';
import {BETA_TOOLS_ENABLED,patchBetaWallet,betaWallet,maxBetaWallet,setBetaSlotArea2,setBetaDrawPromotions,resetBetaDungeonAttempts,createBetaCampaign} from './games/star-breaker/core/betaToolsV76.js';
import {useMenuMusicV74, menuMusicScreenEnabled} from './useMenuMusicV74.js';
import { Browser } from '@capacitor/browser';
import {finishAndroidGoogleSignIn,startGoogleSignIn} from './googleAuthV75.js';
import ArenaV72 from './ArenaV72.jsx';
import useAndroidBack from './useAndroidBack.js';
import {dispatchAndroidBack, listenNative, nativeAndroidApp} from './androidLifecycle.js';
import {takeBattleSupplies,applyTestWallet,TEST_WALLET,migrateCampaignV38,productionInfo,claimProduction} from './games/star-breaker/core/economyV36.js';
import EntryV34 from './EntryV34.jsx';
import {applyBattleProgress,dungeonReturnId} from './games/star-breaker/core/growthV31.js';
import CampaignV30Panel from './CampaignV30Panel.jsx';
import {STAGE_COUNT,TEST_ALL_STAGES,unlockedStage,finishCampaignWithReceipt,normalizeCampaign} from './games/star-breaker/core/campaignV30.js';
import {settleLabResearch,applyNewResearchBaseDiscount,applyDungeonResearchCredit,maxBetaLabResearch,OUTER_SLOT_RESEARCH,resetBetaLabResearch,stepBetaLabResearch} from './games/star-breaker/core/labV50.js';
import {upgradeAchievement,rewardFinishedRun,withStartingShards,claimAchievementRewards,syncAccountAchievements} from './games/star-breaker/core/achievements.js';
import Achievements from './games/star-breaker/Achievements.jsx';
import SettingsPanel,{SettingsExitButton} from './SettingsPanel.jsx';
import {useResearchNotificationsV102} from './useResearchNotificationsV102.js';
import {localizeTree,LocaleContext,LANGUAGES,LanguagePicker} from "./i18n.jsx";
import GameGuide from "./games/star-breaker/GameGuide.jsx";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cloud, supabaseProjectUrl, localRead, localWrite, localRemove } from "./account.js";
import { COLORS, SHAPES } from "./games/star-breaker/core/Fleet.js";
import {
  Gamepad2,
  Trophy,
  Users,
  Ghost,
  Zap,
  ChevronRight,
  Swords
} from "lucide-react";
import StarBreaker from "./games/star-breaker/StarBreaker.jsx";

export default function App() {
  const [lobbyMenuOpen,setLobbyMenuOpen]=useState(false),[lobbyMenuClosing,setLobbyMenuClosing]=useState(false);
  const closeMenuTimer=useRef(null);
  const toggleLobbyMenu=()=>{
    if(lobbyMenuClosing)return;
    if(lobbyMenuOpen&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      setLobbyMenuClosing(true);
      closeMenuTimer.current=setTimeout(()=>setLobbyMenuClosing(false),LOBBY_MENU_CLOSE_MS);
    }
    setLobbyMenuOpen(!lobbyMenuOpen);
  };
  useEffect(()=>()=>clearTimeout(closeMenuTimer.current),[]);
  const [lobbyGuide,setLobbyGuide]=useState(()=>localRead(LOBBY_GUIDE_KEY));
  const guideRef=useRef(lobbyGuide);
  const saveLobbyGuide=next=>{guideRef.current=next;setLobbyGuide(next);localWrite(LOBBY_GUIDE_KEY,next);};
  const returnFromBattle=(dungeon=false,wonDungeon=false)=>{
    const replay=pendingTutorialReplay.current;
    pendingTutorialReplay.current=0;
    if(replay&&!dungeon&&!replayRef.current){
      const preview=createReplayProfile(profileRef.current,replay);
      replayRef.current={stage:replay,profile:preview};profileRef.current=preview;
      setTutorialReplay(replayRef.current);setLobbyMenuOpen(false);setLobbyMenuClosing(false);
      setMenuResetVersion(v=>v+1);
    }else if(replayRef.current){endTutorialReplay();}
    if(guideRef.current==='first-battle'&&stage===1&&!trialId){
      const current=profileRef.current;
      const campaign=normalizeCampaign(current.campaign);
      const next=campaign.clear.includes(1)?enrollStarter(current,campaign):current;
      if(next!==current)commitProfile(next);
      saveLobbyGuide('done');setLobbyMenuOpen(false);
    }
    setReturnToDungeons(dungeon?dungeonReturnId(trialId,wonDungeon):false);setFreshTutorialRun(false);setGuided(false);setActiveGame(null);
  };
  // Battle screens are session-only. A saved onboarding marker must not relaunch combat.
  const [activeGame, setActiveGame] = useState(null);
  const [rankingsOpen,setRankingsOpen]=useState(null);
  const [arenaCombat,setArenaCombat]=useState(null),[arenaAudioQuiet,setArenaAudioQuiet]=useState(false);
  useLayoutEffect(()=>{if(arenaCombat){setArenaAudioQuiet(true);return;}if(!arenaAudioQuiet)return;const timer=setTimeout(()=>setArenaAudioQuiet(false),ARENA_AUDIO_HANDOFF_MS);return()=>clearTimeout(timer);},[arenaCombat,arenaAudioQuiet]);
  const [loadingMarkDone,setLoadingMarkDone]=useState(false),[startupReady,setStartupReady]=useState(false),[battleBoost,setBattleBoost]=useState(null),[firstBattlePending,setFirstBattlePending]=useState(false);
  const [gameConfirm,setGameConfirm]=useState(null);const askGameConfirm=(title,message,action,label="확인",variant)=>setGameConfirm({title,message,action,label,variant});
  // The language picker starts onboarding only for a new or reset profile.
  const [locale,setLocale]=useState(()=>{const stored=localRead('star-rush-language');return LANGUAGES.some(([id])=>id===stored)?stored:null;});
  const [stage,setStage]=useState(1),[trialId,setTrialId]=useState(0);
  const [returnToDungeons,setReturnToDungeons]=useState(false);
  const [freshTutorialRun,setFreshTutorialRun]=useState(false);
  const [languageOpen,setLanguageOpen]=useState(false);
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [battleNumberDisplay,setBattleNumberDisplay]=useState(()=>normalizeBattleNumberDisplay(localRead(BATTLE_NUMBER_DISPLAY_KEY)));
  const changeBattleNumberDisplay=(kind,enabled)=>{
    if(!BATTLE_NUMBER_FIELDS.includes(kind))return;
    setBattleNumberDisplay(current=>{
      const next={...current,[kind]:Boolean(enabled)};
      localWrite(BATTLE_NUMBER_DISPLAY_KEY,next);return next;
    });
  };
  const dungeonAudioWarmup=useRef(null);
  useEffect(()=>()=>{dungeonAudioWarmup.current?.discard();},[]);
  const takeDungeonAudio=()=>{const ready=dungeonAudioWarmup.current?.take();dungeonAudioWarmup.current=null;return ready;};
  const [audio,setAudio]=useState(()=>({...{music:.65,effects:.7,pauseMusicInBackground:true},...localRead('star-rush-audio')}));
  const [battleMusicPreviewing,setBattleMusicPreviewing]=useState(false);
  useMenuMusicV74(!battleMusicPreviewing&&menuMusicScreenEnabled({startupReady,locale,firstBattlePending,activeGame,arenaCombat:arenaCombat||arenaAudioQuiet}),audio);
  const changeAudio=(kind,value)=>setAudio(old=>{const next={...old,[kind]:kind==='projectileSfx'?normalizeProjectileSfx(value):kind==='battleMusic'?normalizeBattleMusic(value):kind==='pauseMusicInBackground'?Boolean(value):Math.max(0,Math.min(1,Number(value)||0))};localWrite('star-rush-audio',next);return next;});
  const selectLanguage=id=>{if(!LANGUAGES.some(x=>x[0]===id))return;localWrite('star-rush-language',id);if(!locale){saveLobbyGuide('first-battle');setFirstBattlePending(true);}setLocale(id);setLanguageOpen(false);};
  useEffect(()=>{document.documentElement.lang=locale||'en';},[locale]);
  const [showGuide,setShowGuide]=useState(false),[showAchievements,setShowAchievements]=useState(false);
  const [session,setSession]=useState(null),[authReady,setAuthReady]=useState(!cloud),[loginOpen,setLoginOpen]=useState(false),[authMode,setAuthMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[authMessage,setAuthMessage]=useState(''),[authBusy,setAuthBusy]=useState(false),[saveStatus,setSaveStatus]=useState(''),[resumeData,setResumeData]=useState(null),[saved,setSaved]=useState(()=>localRead('star-rush-guest-save')||null),[newConfirm,setNewConfirm]=useState(false),[showCollection,setShowCollection]=useState(false);
  const [betaMode,setBetaMode]=useState(false);const [tutorialChoice,setTutorialChoice]=useState(false);const [guided,setGuided]=useState(false);const beginNew=()=>{setGuided(true);launch();};
  const normalSaved=null;
  const [regularProfile,setRegularProfile]=useState(()=>withStarterAreaResearch(syncAccountAchievements(withStartingShards(localRead('star-rush-guest-profile')))));
  const [betaProfile,setBetaProfile]=useState(null),[menuResetVersion,setMenuResetVersion]=useState(0);
  const [settingsInitialPage,setSettingsInitialPage]=useState('main');
  const betaRef=useRef(null), regularRef=useRef(regularProfile);
  const [tutorialReplay,setTutorialReplay]=useState(null);
  const replayRef=useRef(null),pendingTutorialReplay=useRef(0);
  const profile=tutorialReplay?.profile??betaProfile??regularProfile;
  const profileRef=useRef(profile),savedRef=useRef(saved),userRef=useRef(undefined),queue=useRef(Promise.resolve()),revision=useRef(0);
  const setRegular=(next)=>{next=withStarterAreaResearch({...next,campaign:initArenaPresets(next.campaign)});regularRef.current=next;setRegularProfile(next);if(!betaRef.current&&!replayRef.current)profileRef.current=next;};
  const endTutorialReplay=()=>{
    if(!replayRef.current)return;
    replayRef.current=null;pendingTutorialReplay.current=0;setTutorialReplay(null);
    profileRef.current=betaRef.current??regularRef.current;
    setRankingsOpen(null);
  };
  // The first cheat forks current progress in memory. Never read or edit old
  // beta saves, and never allow a modified balance into cloud or ranking data.
  const saveBeta=next=>{betaRef.current=next;profileRef.current=next;setBetaProfile(next);};
  const changeTestCampaign=update=>{
    if(!BETA_TOOLS_ENABLED||!authReady)return;
    const current=betaRef.current;
    if(current){saveBeta({...current,campaign:update(current.campaign)});return;}
    const source=structuredClone(regularRef.current),campaign=normalizeCampaign(source.campaign);
    const start=createBetaCampaign(campaign);
    saveBeta({...source,campaign:update(start)});
  };
  const confirmBetaResearch=(title,message,label,update)=>{
    if(!authReady)return;
    const expectedUser=userRef.current;
    askGameConfirm(title,message,()=>{if(expectedUser===userRef.current)changeTestCampaign(update);},label);
  };
  const leaveBeta=()=>{betaRef.current=null;profileRef.current=regularRef.current;setBetaProfile(null);setReturnToDungeons(false);};
  const persist=(id,snapshot,stats)=>{if(!id||stats.campaign?.betaV76)return Promise.resolve();const localOk=localWrite('star-rush-account-'+id,{snapshot,profile:stats,updatedAt:Date.now()});const payload={user_id:id,snapshot,profile:stats,updated_at:new Date().toISOString()};queue.current=queue.current.catch(()=>{}).then(async()=>{if(userRef.current!==id)return;const {error}=await cloud.from('star_rush_saves').upsert(payload,{onConflict:'user_id'});if(error){const failure=new Error(error.message);failure.localSaved=localOk;throw failure;}});return queue.current;};
  useEffect(()=>{if(!cloud)return;let mounted=true;const load=async s=>{if(!mounted)return;const id=s?.user?.id||null;if(userRef.current===id){setSession(s);return;}const token=++revision.current;if(betaRef.current)leaveBeta();userRef.current=id;setSession(s);setAuthReady(false);setSaveStatus('');if(!id){const guest=syncAccountAchievements(withStartingShards(localRead('star-rush-guest-profile')));setRegular(guest);savedRef.current=localRead('star-rush-guest-save')||null;setSaved(savedRef.current);setAuthReady(true);return;}let record=localRead('star-rush-account-'+id);try{const {data,error}=await cloud.from('star_rush_saves').select('snapshot,profile,updated_at').eq('user_id',id).maybeSingle();if(error)throw error;if(data&&(!record||Date.parse(data.updated_at)>=record.updatedAt))record={snapshot:data.snapshot,profile:data.profile,updatedAt:Date.parse(data.updated_at)};}catch{if(mounted&&revision.current===token)setSaveStatus('클라우드 연결 불가 · 이 기기의 저장 기록을 사용합니다.');}if(!mounted||revision.current!==token)return;const stats=syncAccountAchievements(withStartingShards(record?.profile));setRegular(stats);const snapshot=record?.snapshot?.version===20?record.snapshot:null;savedRef.current=snapshot;setSaved(snapshot);setAuthReady(true);};
    const {data:{subscription}}=cloud.auth.onAuthStateChange((_event,s)=>{setTimeout(()=>load(s),0);});cloud.auth.getSession().then(({data,error})=>{if(error)throw error;return load(data.session);}).catch(()=>{if(mounted&&userRef.current===undefined){setAuthReady(true);setSaveStatus("로그인 연결 불가 · 게스트 플레이 가능");}});return()=>{mounted=false;subscription.unsubscribe();};},[]);
  const loginReturn=useRef(null),loginPanel=useRef(null);
  const openLogin=origin=>{if(replayRef.current)return;loginReturn.current=origin==='account'?'account':null;setSettingsOpen(false);setAuthMode('login');setAuthMessage('');setLoginOpen(true);};
  const closeLogin=()=>{const back=loginReturn.current;loginReturn.current=null;setLoginOpen(false);if(back==='account'){setSettingsInitialPage('account');setSettingsOpen(true);}};
  useEffect(()=>{if(loginOpen)loginPanel.current?.focus({preventScroll:true});},[loginOpen]);
  const submitAuth=async e=>{e.preventDefault();if(!cloud||authBusy)return;setAuthBusy(true);setAuthMessage('');try{const response=authMode==='signup'?await cloud.auth.signUp({email,password}):await cloud.auth.signInWithPassword({email,password});if(response.error)throw response.error;if(response.data.session){closeLogin();setPassword('');}else setAuthMessage('가입 확인 메일을 확인한 후 로그인해 주세요.');}catch(err){setAuthMessage(err.message||'로그인에 실패했습니다.');}finally{setAuthBusy(false);}};
  const submitGoogle=async()=>{
    if(!cloud||authBusy)return;
    setAuthBusy(true);setAuthMessage('');
    try{
      await startGoogleSignIn({client:cloud,projectUrl:supabaseProjectUrl,native:Boolean(nativeAndroidApp),browser:Browser,storage:localStorage});
      if(nativeAndroidApp)setAuthMessage('브라우저에서 구글 계정을 선택해 주세요.');
    }catch{setAuthMessage('구글 로그인을 시작할 수 없습니다. 다시 시도해 주세요.');}
    finally{setAuthBusy(false);}
  };
  useEffect(()=>{
    if(!cloud||!nativeAndroidApp)return;
    let mounted=true;
    const finish=async value=>{
      if(!mounted||!value)return;
      try{
        const ok=await finishAndroidGoogleSignIn({client:cloud,value,storage:localStorage});
        if(!mounted||ok===null)return;
        if(ok){closeLogin();setPassword('');setAuthMessage('');}
        else{setLoginOpen(true);setAuthMessage('구글 로그인이 완료되지 않았습니다. 다시 시도해 주세요.');}
      }catch{if(mounted){setLoginOpen(true);setAuthMessage('구글 로그인이 완료되지 않았습니다. 다시 시도해 주세요.');}}
    };
    const dispose=listenNative(nativeAndroidApp,'appUrlOpen',({url})=>void finish(url));
    void nativeAndroidApp.getLaunchUrl().then(result=>finish(result?.url)).catch(()=>{});
    return ()=>{mounted=false;dispose();};
  },[]);
  // Persist account growth only; never persist a resumable combat snapshot.
  const saveGame=async snapshot=>{if(betaRef.current||replayRef.current)return;if(snapshot.campaignTrial||!snapshot.growthRun)return;const old=profileRef.current,campaign=normalizeCampaign(old.campaign);campaign.growth=applyBattleProgress(campaign.growth,snapshot.growthRun);if(Number.isFinite(snapshot.bestHitDamage))campaign.bestHitDamage=Math.max(campaign.bestHitDamage,Math.floor(snapshot.bestHitDamage));const next=syncAccountAchievements({...old,campaign});setRegular(next);const id=userRef.current;if(!id){localRemove('star-rush-guest-save');if(!localWrite('star-rush-guest-profile',next))throw Error('성장 기록 저장 실패');}else await persist(id,null,next);return next;};
  const clearGame=()=>{if(betaRef.current||replayRef.current)return;const id=userRef.current;if(!id){localRemove('star-rush-guest-save');savedRef.current=null;setSaved(null);return;}savedRef.current=null;setSaved(null);persist(id,null,profileRef.current).catch(()=>setSaveStatus('클라우드 저장 삭제 동기화 실패'));};
  const blankGameProfile=()=>withStartingShards({collection:[],best:0,achievements:[],achievementLevels:{},rewardedRuns:{},starShards:0,campaign:migrateCampaignV38()});
  const resetFromStart=async()=>{const id=userRef.current;const blank=blankGameProfile();setAuthReady(false);try{if(id){await persist(id,null,blank);}else{if(!localWrite('star-rush-guest-profile',blank)||!localWrite('star-rush-guest-save',null))throw Error('local reset failed');localRemove('star-rush-guest-save');localRemove(GUEST_FLEET_KEY);}}catch(err){if(!err.localSaved){setSaveStatus('초기화 실패 · 다시 시도해 주세요.');setAuthReady(true);return;}setSaveStatus('기기 초기화 완료 · 클라우드 동기화 실패');}researchNotifications.clearPriorPlan();setRegular(blank);savedRef.current=null;setSaved(null);localRemove('star-rush-legacy-beta-save');localRemove('star-rush-tutorial-choice');localRemove('super-rush-v30-guide-1');localRemove('super-rush-v30-guide-2');localRemove('star-rush-language');saveLobbyGuide(null);localRemove('super-rush-auto-boss');localRemove('super-rush-v59-tutorial-seen');setFirstBattlePending(false);setShowAchievements(false);setShowCollection(false);setGuided(false);setFreshTutorialRun(false);setBetaMode(false);setResumeData(null);setActiveGame(null);setLocale(null);setAuthReady(true);};
  const commitProfile=next=>{next=withStarterAreaResearch(syncAccountAchievements({...next,campaign:initArenaPresets(next.campaign)}));if(replayRef.current){
    const stage=replayRef.current.stage;
    if((stage===5&&next.campaign.dailyDungeonGuide==='done')||(stage===6&&next.campaign.arenaPresetsV203?.tutorial>=6)){endTutorialReplay();return;}
    replayRef.current={stage,profile:next};profileRef.current=next;setTutorialReplay(replayRef.current);return;
  }if(betaRef.current){saveBeta(next);return;}setRegular(next);const id=userRef.current;if(id)persist(id,null,next).catch(()=>setSaveStatus('업적 클라우드 동기화 실패'));else if(!localWrite('star-rush-guest-profile',next))setSaveStatus('업적 저장 실패');};
  const equipmentDraw=useEquipmentDrawV78({
    getCampaign:()=>profileRef.current.campaign,
    commitGrowth:growth=>{const current=profileRef.current;commitProfile({...current,campaign:{...current.campaign,growth}});},
    paused:Boolean(tutorialReplay||activeGame||rankingsOpen||!startupReady||firstBattlePending||!authReady||!locale),
    sessionKey:(session?.user?.id||'guest')+':'+Boolean(betaProfile)+':'+Boolean(locale),
  });
  const confirmFullGameReset=()=>{
    if(!authReady||replayRef.current)return;
    const expectedUser=userRef.current,isBeta=Boolean(betaRef.current);
    const scope=isBeta?'현재 테스트 중인 진행도, 장비, 부하, 재화만 초기화됩니다. 기존 플레이 기록은 유지됩니다.':
      expectedUser?'현재 계정의 진행도, 장비, 부하, 재화와 전투 저장 기록을 초기화합니다.':
      '이 기기의 게스트 진행도, 장비, 부하, 재화와 전투 저장 기록을 초기화합니다.';
    setSettingsOpen(false);
    askGameConfirm('게임 초기화',scope+' 이 작업은 되돌릴 수 없습니다.',()=>{
      if(expectedUser!==userRef.current||isBeta!==Boolean(betaRef.current))return;
      equipmentDraw.stop();
      if(!isBeta){void resetFromStart();return;}
      const blank=blankGameProfile();
      const next={...blank,campaign:createBetaCampaign(blank.campaign)};
      saveBeta(next);setReturnToDungeons(false);setMenuResetVersion(v=>v+1);
    },'초기화');
  };
  const researchNotifications=useResearchNotificationsV102({
    campaign:regularProfile.campaign,accountId:session?.user?.id,authReady,locale
  });
  const labDeadline=profile.campaign?.labV50?.active?.endsAt;
  useEffect(()=>{
    if(!authReady||!Number.isSafeInteger(labDeadline))return;
    let timer;
    const sync=()=>{
      window.clearTimeout(timer);
      const current=profileRef.current;
      const next=settleLabResearch(current.campaign);
      if(next!==current.campaign){commitProfile({...current,campaign:next});return;}
      if(labDeadline>Date.now())timer=window.setTimeout(sync,Math.min(2147483647,Math.max(1,labDeadline-Date.now())));
    };
    sync();
    window.addEventListener('focus',sync);
    document.addEventListener('visibilitychange',sync);
    return()=>{window.clearTimeout(timer);window.removeEventListener('focus',sync);document.removeEventListener('visibilitychange',sync);};
  },[authReady,labDeadline,!!betaProfile]);
  useEffect(()=>{
    if(!authReady||betaRef.current||replayRef.current)return;
    const current=profileRef.current,legacy=!current.campaign?.simplifiedV38;
    if(legacy||!current.campaign?.researchCurrencyMigratedV59||(TEST_WALLET.enabled&&current.campaign?.testWalletVersion!==TEST_WALLET.version)){
      if(legacy){savedRef.current=null;setSaved(null);if(!userRef.current)localRemove('star-rush-guest-save');}
      const campaign=migrateCampaignV38(current.campaign);
      if(legacy)campaign.growth.coins+=Math.max(0,Math.floor(Number(current.starShards)||0));
      commitProfile({...current,...(legacy?{starShards:0,achievementLevels:{}}:{}),campaign});
    }
  },[authReady,!!betaProfile,profile.campaign?.simplifiedV38,profile.campaign?.testWalletVersion,profile.campaign?.researchCurrencyMigratedV59]);
  const claimAchievement=id=>{commitProfile(claimAchievementRewards(profileRef.current,id));};
  const upgradePermanent=id=>{const next=upgradeAchievement(profileRef.current,id);if(next)commitProfile(next);};
  const updateProfile=patch=>{const old=profileRef.current;let stageDrawRewards=null,next={...old,...(typeof patch.autoSkillsEnabled==='boolean'?{autoSkillsEnabled:patch.autoSkillsEnabled}:{}),achievements:[...new Set([...(old.achievements||[]),...(patch.achievements||[])])],collection:[...new Set([...(old.collection||[]),...(patch.collection||[])])],best:Math.max(old.best||0,patch.best||0)};if(patch.campaignRun){const result=finishCampaignWithReceipt(old.campaign,patch.campaignRun);stageDrawRewards=result.stageDrawRewards;next={...next,campaign:enrollFirstSkillResearchGuide(old.campaign,applyDungeonResearchCredit(applyNewResearchBaseDiscount(old.campaign,result.campaign)),patch.campaignRun)};}if(patch.campaignRun)next={...next,campaign:enrollDailyDungeonGuide(old.campaign,next.campaign,patch.campaignRun)};if(patch.campaignRun?.stage===1&&patch.campaignRun.won&&!patch.campaignRun.trialId&&!betaRef.current)next=enrollStarter(next,next.campaign);if(patch.completedSkillPractice)next={...next,campaign:finishBattleSkillGuide(next.campaign)};const run=patch.campaignRun, dungeonRewarded=Boolean(run?.trialId&&!old.campaign?.growth?.dungeonRuns?.[run.id]&&next.campaign?.growth?.dungeonRuns?.[run.id]);if(!patch.campaignRun&&next.autoSkillsEnabled===old.autoSkillsEnabled&&next.campaign===old.campaign&&next.best===old.best&&next.collection.length===(old.collection||[]).length&&next.achievements.length===(old.achievements||[]).length&&(next.starShards||0)===(old.starShards||0))return;const replayStage=!replayRef.current&&!betaRef.current?tutorialReplayStage(old,next,run):0;
    if(replayStage)pendingTutorialReplay.current=replayStage;
    commitProfile(next);const reward=next.campaign?.lastDungeonReward;return {replayTutorial:Boolean(replayStage),facilityUnlocked:facilityUnlockedByClear(old.campaign,next.campaign,run),stageDrawRewards,dungeonRewarded,dungeonReward:dungeonRewarded&&reward?.runId===run.id?reward:null};};
  const collectBaseProduction=()=>{const current=profileRef.current,now=Date.now(),settled=settleLabResearch(current.campaign,now),amount=productionInfo(settled,now).amount;if(!amount.gold&&!amount.follower)return null;const campaign=claimProduction(settled,now);commitProfile({...current,campaign});return {...amount,rewardStar:campaign.rewardStarV164,claimedAt:now};};
  const prepareSupplies=()=>{const current=profileRef.current,r=takeBattleSupplies(current.campaign);setBattleBoost(r.boost);if(r.boost.gold)commitProfile({...current,campaign:r.campaign});};
  const launch=(data=null,beta=false)=>{pendingTutorialReplay.current=0;try{history.replaceState({...history.state,starRushEntry:Date.now()},'',location.href);}catch{}setBetaMode(false);if(data){setStage(data.campaignStage||data.campaignRun?.id||1);setTrialId(data.campaignTrial||0);}setResumeData(data);setActiveGame('star-breaker');};
  const newGame=()=>{if(normalSaved)setNewConfirm(true);else{if(saved?.betaUsed)localWrite('star-rush-legacy-beta-save',saved);beginNew();}};
  useEffect(() => {
    const timer = setTimeout(() => setLoadingMarkDone(true), 450);
    return () => clearTimeout(timer);
  }, []);
  useEffect(()=>{
    if(loadingMarkDone && (!locale || authReady)) setStartupReady(true);
  },[loadingMarkDone,locale,authReady]);
  const [appExitOpen,setAppExitOpen]=useState(false);
  useAndroidBack(130,()=>{if(!gameConfirm)return false;setGameConfirm(null);return true;});
  useAndroidBack(101,()=>{if(!replayRef.current||activeGame||rankingsOpen)return false;endTutorialReplay();return true;});
  useAndroidBack(100,()=>{
    if(activeGame || !locale || !loadingMarkDone || firstBattlePending) return false;
    if(appExitOpen){setAppExitOpen(false);return true;}
    if(loginOpen){if(!authBusy)closeLogin();return true;}
    if(languageOpen){setLanguageOpen(false);return true;}
    if(showAchievements){setShowAchievements(false);return true;}
    if(showGuide){setShowGuide(false);return true;}
    if(settingsOpen){setSettingsOpen(false);return true;}
    if(newConfirm){setNewConfirm(false);return true;}
    if(tutorialChoice){setTutorialChoice(false);return true;}
    return false;
  });
  useAndroidBack(0,()=>{
    if(!activeGame && locale && loadingMarkDone && authReady && !firstBattlePending) setAppExitOpen(true);
    return true;
  });
  useEffect(()=>{
    if(nativeAndroidApp) return listenNative(nativeAndroidApp,'backButton',dispatchAndroidBack);
  },[]);
  useEffect(()=>{
    if(!firstBattlePending||!authReady||!locale)return;
    setFirstBattlePending(false);setStage(1);setTrialId(0);setReturnToDungeons(false);setGuided(true);setFreshTutorialRun(false);prepareSupplies();launch();
  },[firstBattlePending,authReady,locale]);
  if(!startupReady || firstBattlePending)
    return <LocaleContext.Provider value={locale||'en'}><EntryV34 preparing={!authReady}/></LocaleContext.Provider>;
  if(!locale)return <LanguagePicker onSelect={selectLanguage}/>;
  if (activeGame === "star-breaker") {
    return <LocaleContext.Provider value={locale}><StarBreaker tutorialPreview={Boolean(tutorialReplay)} takeDungeonAudio={takeDungeonAudio} researchNotifications={researchNotifications} betaStartingGold={betaProfile&&!trialId?betaWallet(profile.campaign).startingGold:0} key={stage+':'+trialId} battleBoost={battleBoost} onNextStage={()=>{if(guideRef.current==='first-battle'&&stage===1&&!trialId){returnFromBattle();return;}prepareSupplies();setResumeData(null);setTrialId(0);setStage(n=>Math.min(STAGE_COUNT,n+1));}} stageNumber={stage} trialId={trialId} locale={locale} onLanguage={tutorialReplay?()=>{}:selectLanguage} audio={audio} onAudio={tutorialReplay?()=>{}:changeAudio} battleNumberDisplay={battleNumberDisplay} onBattleNumberDisplay={tutorialReplay?()=>{}:changeBattleNumberDisplay} autoStart firstBattleResult={guideRef.current==='first-battle'&&stage===1&&!trialId} guided={guided&&stage===1&&!trialId&&!resumeData} betaMode={betaMode} resumeData={resumeData} accountId={freshTutorialRun||betaProfile||tutorialReplay?null:session?.user?.id||null} onSave={betaMode||betaProfile||tutorialReplay||freshTutorialRun||trialId?undefined:saveGame} onClear={betaMode||betaProfile||tutorialReplay||freshTutorialRun||trialId?undefined:()=>{
      clearGame();
    }} guideGrowth={profile.campaign?.growth} profile={freshTutorialRun?withStartingShards():profile} onProfile={betaMode||freshTutorialRun?undefined:updateProfile} onDungeonExit={won=>returnFromBattle(true,won===true)} onExit={()=>returnFromBattle()} /></LocaleContext.Provider>;
  }

  if(rankingsOpen)return <ArenaV72 onCombatScene={setArenaCombat} profile={profile} battleSettings={{audio,onAudio:changeAudio,battleNumberDisplay,onBattleNumberDisplay:changeBattleNumberDisplay,onLanguage:selectLanguage,onSkillAuto:enabled=>updateProfile({autoSkillsEnabled:enabled})}} initialTab={rankingsOpen} practiceOnly={Boolean(betaProfile||tutorialReplay)} session={betaProfile||tutorialReplay?null:session} campaign={profile.campaign} locale={locale} onCampaignChange={campaign=>commitProfile({...profileRef.current,campaign})}
    flushProfile={async()=>{const id=userRef.current;if(id&&!replayRef.current)await persist(id,null,profileRef.current);}}
    onSignIn={()=>{setRankingsOpen(false);openLogin();}} onClose={()=>setRankingsOpen(false)}/>;
  return <LocaleContext.Provider value={locale}>{localizeTree(
    <div className="app sr33-home">
      <main className="main sr32-home-main">
        <CampaignV30Panel replayStage={tutorialReplay?.stage??0} onReplayDone={endTutorialReplay} lobbyMenuOpen={lobbyMenuOpen} onLobbyMenuToggle={toggleLobbyMenu} lobbyMenuClosing={lobbyMenuClosing} starterProgress={betaProfile?null:profile[STARTER_FIELD]} onLogin={openLogin} session={betaProfile?null:session} key={(session?.user?.id||'guest')+':'+Boolean(betaProfile)+':'+menuResetVersion} equipmentDraw={tutorialReplay?undefined:equipmentDraw} onBetaDungeonReset={BETA_TOOLS_ENABLED?()=>changeTestCampaign(resetBetaDungeonAttempts):undefined} onRankings={betaProfile||tutorialReplay?undefined:()=>setRankingsOpen('stage')} onArena={()=>setRankingsOpen('arena')} onProductionClaim={collectBaseProduction} onResearchUpdate={update=>{const current=profileRef.current,next=update(current.campaign);if(next!==current.campaign)commitProfile({...current,campaign:next});}} returnToDungeons={returnToDungeons} askConfirm={askGameConfirm} snapshot={normalSaved} onGuide={()=>setShowGuide(true)} onSettings={()=>{if(replayRef.current)return;setSettingsInitialPage('main');setSettingsOpen(true);}} value={profile.campaign} disabled={!authReady} canResume={false} achievementPending={(profile.achievements||[]).filter(id=>!(profile.achievementClaimed||[]).includes(id)).length} achievementsOpen={showAchievements} onAchievements={()=>setShowAchievements(true)} onChange={campaign=>commitProfile({...profileRef.current,campaign})} onStage={n=>{if(!authReady)return;
          if(replayRef.current?.stage===3){const c=profileRef.current.campaign;commitProfile({...profileRef.current,campaign:finishSkillResearchExitGuide(c,4)});setStage(4);setTrialId(0);setBattleBoost(null);setGuided(false);launch();return;}
          if(replayRef.current){endTutorialReplay();return;}
          const campaign=normalizeCampaign(profileRef.current.campaign);if(!TEST_ALL_STAGES&&!betaProfile&&profile[STARTER_FIELD]&&n>unlockedStage(campaign))return;if(!betaProfile&&profile[STARTER_FIELD]==='hangar'&&!lobbyFacilityLocked(campaign.clear,'followers')&&(!starterFollowerPlaced(campaign.growth)||!starterSlotPlaced(campaign.growth)||!starterLobbyReady(campaign)||showAchievements))return;campaign.selectedStage=n;commitProfile({...profileRef.current,campaign:betaProfile?campaign:finishSkillResearchExitGuide(finishResearchWalkthrough(campaign),n),...(!betaProfile&&profile[STARTER_FIELD]==='hangar'&&!lobbyFacilityLocked(campaign.clear,'followers')?{[STARTER_FIELD]:'complete'}:{})});const firstBattle=guideRef.current==='first-battle'&&!campaign.clear.includes(1);if(guideRef.current==='first-battle'&&!firstBattle)saveLobbyGuide('done');prepareSupplies();setStage(n);setTrialId(0);setGuided(firstBattle&&n===1);launch();}} onTrial={n=>{if(replayRef.current||!authReady||lobbyFacilityLocked(profileRef.current.campaign?.clear,'trial',Boolean(betaProfile))||!canChallengeDungeon(profileRef.current.campaign,n))return;dungeonAudioWarmup.current?.discard();dungeonAudioWarmup.current=warmDungeonBattleAudio(audio);setBattleBoost(null);setStage(1);setTrialId(n);setGuided(false);launch();}}/>
        
      </main>

      {appExitOpen&&<div className="sr35-confirm-overlay" {...backdropDismiss(()=>setAppExitOpen(false))} role="dialog" aria-modal="true" aria-label="앱 종료"><div className="sr35-confirm"><h2>앱을 종료하시겠습니까?</h2><div><button onClick={()=>setAppExitOpen(false)}>취소</button><button onClick={()=>{setAppExitOpen(false);void nativeAndroidApp?.exitApp().catch(()=>{});}}>종료</button></div></div></div>}
      {gameConfirm&&<div className="sr35-confirm-overlay" {...backdropDismiss(()=>setGameConfirm(null))} role="dialog" aria-modal="true" aria-label={gameConfirm.title}><div className="sr35-confirm" data-confirm-variant={gameConfirm.variant}><h2>{gameConfirm.title}</h2>{gameConfirm.message&&<p>{gameConfirm.message}</p>}<div><button onClick={()=>setGameConfirm(null)}>취소</button><button onClick={()=>{const fn=gameConfirm.action;setGameConfirm(null);fn();}}>{gameConfirm.label}</button></div></div></div>}
      {settingsOpen&&!loginOpen&&<SettingsPanel onBattleMusicPreview={setBattleMusicPreviewing} researchNotifications={researchNotifications} initialPage={settingsInitialPage} locale={locale} onLanguage={selectLanguage} audio={audio} onAudio={changeAudio} battleNumberDisplay={battleNumberDisplay} onBattleNumberDisplay={changeBattleNumberDisplay} onClose={()=>setSettingsOpen(false)}
        beta={BETA_TOOLS_ENABLED?{active:Boolean(betaProfile),campaign:profile.campaign,leave:leaveBeta,start:()=>changeTestCampaign(campaign=>campaign),
          maxResearch:()=>confirmBetaResearch('모든 연구 만렙','모든 연구가 각 최대 레벨이 되며 진행 중·예약 연구는 종료됩니다.','만렙 적용',campaign=>setBetaSlotArea2(maxBetaLabResearch(campaign),true)),
          resetResearch:()=>confirmBetaResearch('모든 연구 초기화','테스트 중인 연구가 모두 Lv.0으로 돌아가며 진행 중·예약 연구는 취소됩니다. 보유 재화와 장비는 유지됩니다.','연구 초기화',campaign=>setBetaSlotArea2(resetBetaLabResearch(campaign),false)),
          stepResearch:(id,delta)=>changeTestCampaign(campaign=>id===OUTER_SLOT_RESEARCH?setBetaSlotArea2(campaign,delta>0):stepBetaLabResearch(campaign,id,delta)),
          maxFunds:()=>changeTestCampaign(maxBetaWallet),area2:enabled=>changeTestCampaign(campaign=>setBetaSlotArea2(campaign,enabled)),
          promotion:values=>changeTestCampaign(campaign=>setBetaDrawPromotions(campaign,values)),
          apply:values=>changeTestCampaign(campaign=>patchBetaWallet(campaign,values))}:null}
        home={{signedIn:Boolean(session),authReady,saveStatus,onLogin:()=>openLogin('account'),onLogout:()=>cloud.auth.signOut(),version:RELEASE_VERSION+' · 무료 플레이'}}
        resetDisabled={!authReady} onReset={confirmFullGameReset} resetScope={betaProfile?"현재 테스트 중인 진행도만 초기화합니다.":"현재 저장된 게임 기록을 모두 초기화합니다."}/>}
      {languageOpen&&<LanguagePicker onSelect={selectLanguage} onClose={()=>setLanguageOpen(false)}/>}
      {showAchievements&&<Achievements profile={profile} ids={profile.achievements||[]} claimed={profile.achievementClaimed||[]} onClaim={claimAchievement} onClose={()=>setShowAchievements(false)}/>}
      {showGuide&&<GameGuide onClose={()=>setShowGuide(false)} growth={profile.campaign?.growth} locale={locale}/>}
      {tutorialChoice&&<div className="v20-overlay" {...backdropDismiss(()=>setTutorialChoice(false))}><div className="v20-modal" role="dialog" aria-modal="true"><h2>튜토리얼</h2><p>첫 전투에서 본체를 직접 강화해 보세요.</p><button onClick={()=>{localWrite('star-rush-tutorial-choice','yes');setGuided(true);setTutorialChoice(false);launch();}}>튜토리얼 시작</button><button onClick={()=>{localWrite('star-rush-tutorial-choice','skip');setGuided(false);setTutorialChoice(false);launch();}}>건너뛰기</button></div></div>}{newConfirm&&<div className="v20-overlay" {...backdropDismiss(()=>setNewConfirm(false))}><div className="v20-modal" role="dialog" aria-modal="true"><h2>새 게임을 시작하시겠습니까?</h2><p>기존 저장 기록이 삭제됩니다.</p><button onClick={()=>{setNewConfirm(false);clearGame();beginNew();}}>새로하기</button><button onClick={()=>setNewConfirm(false)}>취소</button></div></div>}
      {loginOpen&&<div className="v20-overlay" {...backdropDismiss(closeLogin)}><div className="v20-modal sr93-settings-shell" role="dialog" aria-modal="true" ref={loginPanel} tabIndex={-1} onKeyDown={event=>{if(event.key==='Escape'&&!authBusy){event.preventDefault();event.stopPropagation();closeLogin();}}} aria-label={authMode==='signup'?'회원가입':'로그인'}><h2>{authMode==='signup'?'회원가입':'로그인'}</h2><p>계정에 게임 진행 상황을 저장하고 이어할 수 있습니다. 게스트 기록은 이 기기에 별도로 남습니다.</p>{saveStatus&&<p role="status">{saveStatus}</p>}{!cloud?<p>현재 로그인 서비스 설정이 완료되지 않았습니다.</p>:<><button type="button" className="sr75-google-signin" disabled={authBusy} onClick={submitGoogle}>Google로 로그인</button><form className="v20-auth" onSubmit={submitAuth}><input type="email" required placeholder="이메일" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" required minLength={6} placeholder="비밀번호" autoComplete={authMode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/><button disabled={authBusy}>{authBusy?'처리 중…':authMode==='signup'?'가입하기':'로그인'}</button><button type="button" onClick={()=>{setAuthMode(authMode==='signup'?'login':'signup');setAuthMessage('');}}>{authMode==='signup'?'로그인으로':'회원가입'}</button></form></>}{authMessage&&<p role="status">{authMessage}</p>}<SettingsExitButton locale={locale} goBack onClick={closeLogin}/></div></div>}
    </div>,locale
  )}</LocaleContext.Provider>;
}
