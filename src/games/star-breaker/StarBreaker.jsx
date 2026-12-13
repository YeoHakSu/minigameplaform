import {ArenaPveCombat,PVE_TEST_RULES} from '../../arenaPveCombatV203.js';
import ArenaGuideV204 from '../../ArenaGuideV204.jsx';
import {hasCastBattleSkill} from './core/battleSkillsV88.js';
import {firstSkillBattleCopy,firstSkillHoldCopy} from '../../ResearchOnboardingCopy.js';
import {isFirstDailyDungeonClear} from '../../dailyDungeonOnboarding.js';
import {battleOpeningSpeed} from './core/startingBattleSpeed.js';
import {isFirstResearchStageClear,isFirstSkillResearchStageClear,battleSkillPracticeId} from '../../researchOnboarding.js';
import {guideEnemyEntry} from './GuideEnemyList.jsx';
import './HudOrbitLightV173.css';
import HudOrbitLight from './HudOrbitLightV176.jsx';
import {displayAmount,walletAmount} from '../../walletAmountsV58.js';
import FacilityQuickDialog from '../../FacilityQuickDialog.jsx';
import {BattleUpgradeArch,UpgradeArchFace,upgradeArchStyle} from './BattleUpgradeArch.jsx';
import {canvasToBattle} from './core/battleCamera.js';
import StageResultV125 from './StageResultV125.jsx';
import {CurrencyIcon} from '../../CurrencyIconV121.jsx';
import {BattleEntranceV118,SHUTTER_OPEN_MS,SHUTTER_END_MS,STAGE_REVEAL_DELAY_MS,STAGE_REVEAL_MS} from './BattleTransitionV118.jsx';
import {finalThreatWarning} from './core/finalThreatV90.js';
import SkillPanelV88 from './SkillPanelV88.jsx';
import {backdropDismiss} from '../../backdropDismissV101.js';
import useAndroidBack from '../../useAndroidBack.js';
import {nativeAndroidApp, watchAppBackground} from '../../androidLifecycle.js';
import './BattleHudV72.css';
import './BattleCompactV89.css';
import './BattleHudV100.css';
import './BattleVoyageV121.css';
import './ThumbFanV122.css';
import './MetallicTopHudV139.css';
import './BattleViewportV144.css';
import UpgradeOrderV62,{useUpgradeOrder,useUpgradeSettings} from './UpgradeOrderV62.jsx';
import {readBossAutoPreference,writeBossAutoPreference,readBossPriorityPreference,writeBossPriorityPreference} from './core/bossAutoPreferenceV67.js';
import {upgradePlanDecision} from './core/upgradeOrderV61.js';
import {startAutoUpgradeClock} from './core/autoUpgradeClockV80.js';
import {AI_PROFILES,decideAiUpgrade,freshAiUpgradeObservation,isManualUpgradeActive,MANUAL_UPGRADE_GRACE_MS,nextUpgradeMode,observeAiUpgradeBattle} from './core/autoUpgradeV92.js';
import {aiUpgradeCopy} from './aiUpgradeCopyV92.js';
import {DungeonIdentityV51,DungeonCombatHudV64} from '../../DungeonThemeV51.jsx';
import {dungeonCombatText} from '../../dungeonCombatCopyV64.js';
import { regularBossLabel, trialBossLabel } from '../../localeTextV49.js';
import {dungeonInfo} from './core/growthV31.js';
import {STAGE_COUNT} from './core/campaignV30.js';
import {chapterStageLabel} from './core/stagePickerV78.js';
import {BETA_START_SHARDS,PUBLIC_BETA_ALL_SPEEDS} from './core/betaConfig.js';
import BattleStats from './BattleStats.jsx';
import EquipmentUnlockToast from './EquipmentUnlockToast.jsx';
import {EQUIPMENT_UNLOCK_NOTICE_MS} from './equipmentUnlockTiming.js';
import Achievements from './Achievements.jsx';
import {BOSS_BUFFS,bossBuffLabel,bossBuffGain,bossBuffLevel,bossBuffMaxLevel} from './core/bossBuffs.js';
import {runShardReward,upgradeAchievement,toggleBetaAchievement} from './core/achievements.js';

import SettingsPanel from '../../SettingsPanel.jsx';
import {RECRUIT_TIME,relicMergeColor} from './core/runProgress.js';
import {portPosition} from './core/StationaryBase.js';
import {localizeTree,translate} from "../../i18n.jsx";
import GameGuide from "./GameGuide.jsx";
import { FIRST_BOSS_TIME, BOSS_INTERVAL, SYNERGY_LEVEL, chapterNumber, chapterProgress, chapterLabel } from "./core/balance.js";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import GameEngine, { BOSS_COLOR_ORDER, BOSS_COLORS } from "./core/GameEngine.js";
import { ATTACK_TYPES,SUPPORT_TYPES,DEFAULT_ATTACK,DEFAULT_SUPPORT,fusionColor, SHAPES, COLORS, MAX_FLEET, START_GOLD, mergeResult, SHOT_COUNT, EVOLUTION, attackInterval, evolutionOffer, featureUnlocked } from "./core/Fleet.js";
const GAME_CONFIG = {
  title: "STAR RUSH",
  duration: Infinity,
  width: 960,
  height: 1440,
};

const upgradeBreakdown=(item,locale)=>{
  const battle=item.battleLevel??item.level,research=item.researchLevel??0;
  return locale==='ko'?`(연구소 ${research} + 전투 ${battle})`:`(Research ${research} + Battle ${battle})`;
};
const SHORT_UPGRADE_NAMES={damage:'기본 공격력',attackSpeed:'공격 속도',critDamage:'치명타 피해',crit:'치명타 확률',maxHp:'체력',regen:'체력회복',goldRate:'골드생산'};
const COMPACT_UPGRADE_NAMES_KO={damage:'공격',attackSpeed:'공속',critDamage:'치명 피해',crit:'치명 확률',maxHp:'체력',regen:'회복',goldRate:'골드 생산'};
function UpgradeGlyph({id}){const shapes={damage:<path d="M19 3 16 12 8 20 4 16 12 8 19 3ZM4 11l9 9M3 21l4-4"/>,attackSpeed:<path d="m14 2-9 12h7l-2 8 9-12h-7z"/>,critDamage:<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7z"/>,crit:<><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></>,piercing:<path d="m3 5 18 7-18 7 4-7z"/>,maxHp:<path d="M12 21 3.5 12.5C-2 6 6 1 12 7c6-6 14-1 8.5 5.5Z"/>,goldRate:<><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/></>,regen:<><path d="M12 21 3.5 12.5C-2 6 6 1 12 7c6-6 14-1 8.5 5.5Z"/><path d="M12 9v7m-3.5-3.5h7"/></>};return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[id]||shapes.damage}</svg>;}
const QUICK_BOSS_GUIDE = '두 번째 보스에 도전할 차례입니다. 남은 시간을 건너뛰고 바로 도전하려면 ‘즉시 소환’ 버튼을 눌러 보세요.';
const AUTO_BOSS_GUIDE = '잘하셨습니다! 두 번째 보스를 소환했습니다. 이번에는 ‘보스 자동소환’입니다. 상단에서 켜 두면 보스 처치 후 다음 일반 보스를 자동 소환합니다. 자동소환이 켜져 있으면 첫 보스부터 즉시 소환하며, 꺼져 있을 때 직접 소환 후 30초 대기합니다. 같은 버튼을 눌러 끌 수 있습니다.';

const INTRO='슈퍼 러시는 본체를 지키는 디펜스 게임입니다. 적을 처치해 본체를 강화하세요. 보스 7마리를 모두 잡으면 스테이지를 클리어합니다.';
const AUTO_SUMMON_INTRO='보스 자동 소환을 켜면 보스가 없을 때 다음 보스를 자동으로 부릅니다. 메인 메뉴에서도 전투 전에 켜거나 끌 수 있습니다.';
const AUTO_UPGRADE_INTRO='상단 강화 버튼을 누르면 맞춤 강화, 자동 강화, 끄기 순으로 바뀝니다. 옆 톱니바퀴에서 맞춤 강화는 순서를, 자동 강화는 유형을 고를 수 있습니다.';
const BUY_WAIT='적을 처치해 전투 골드를 모으세요.';
const readyForFirstUpgrade=e=>e.state.kills-e.bossKills>=2&&e.getShop().some(item=>!item.capped&&!item.locked&&Number.isFinite(item.cost)&&e.gold>=item.cost);

const ONBOARDING=[
 '화면을 누른 채 움직이면 원하는 방향으로 수동 조준할 수 있습니다.',
 '전투 골드로 본체를 강화할 수 있습니다. 하단에서 강화 한 번을 해보세요.',
 '보스 소환 버튼의 원이 한 바퀴 차면 다음 보스가 등장합니다. 보스 7마리를 모두 잡으면 클리어합니다.',
 '첫 빨간 보스는 게이지가 차면 등장합니다. 보스가 없을 때는 ‘즉시 소환’으로 바로 부를 수도 있습니다.',
 '상단 통계 버튼을 누르면 전투 중 피해량과 효과를 확인할 수 있습니다.',
];

export default function StarBreaker({ arenaPve=null,tutorialPreview=false,takeDungeonAudio, researchNotifications, onExit, onDungeonExit, onNextStage, battleBoost=null, betaStartingGold=0, stageNumber=1, trialId=0, autoStart = false, firstBattleResult=false, guided=false, betaMode=false, resumeData=null, onSave, onClear, onProfile, profile={}, guideGrowth, accountId=null, locale='ko', onLanguage, audio={music:.65,effects:.7},onAudio,battleNumberDisplay,onBattleNumberDisplay }) {
  const canvasRef = useRef(null);
  const entranceRunning=useRef(false), entranceTimers=useRef([]);
  const [entrance,setEntrance]=useState(()=>autoStart&&!resumeData?'title':null);
  useEffect(()=>()=>{entranceTimers.current.forEach(clearTimeout);entranceRunning.current=false;},[]);
  const damageFlashRef=useRef(null);
  const threatTimer=useRef(null);
  const [threatNotice,setThreatNotice]=useState(null);
  const introEnemyTimer=useRef(null);
  const [introEnemies,setIntroEnemies]=useState(null);
  useEffect(()=>()=>{clearTimeout(threatTimer.current);clearTimeout(introEnemyTimer.current);},[]);
  const seenHitRef=useRef(-Infinity);
  const screenRef = useRef(null);
  const arenaRef = useRef(null);
  const battleDockRef = useRef(null);
  const [speed,setSpeed]=useState(1);
  const [manualPause,setManualPause]=useState(false);const [menuOpen,setMenuOpen]=useState(false),[settingsOpen,setSettingsOpen]=useState(false);const [betaAchievementsOpen,setBetaAchievementsOpen]=useState(false);const [betaProfile,setBetaProfile]=useState(()=>({achievements:[],achievementLevels:{},starShards:BETA_START_SHARDS}));const betaProfileRef=useRef(betaProfile);const changeBetaAchievements=(id,upgrade=false)=>{const e=engineRef.current;if(!betaMode||!e?.betaMode)return;const next=upgrade?upgradeAchievement(betaProfileRef.current,id):toggleBetaAchievement(betaProfileRef.current,id);if(!next||!e.applyBetaAchievements(next))return;betaProfileRef.current=next;setBetaProfile(next);setHp(Math.ceil(e.player.hp));setMaxHp(Math.round(e.player.maxHp));setShop(e.getShop());syncLife(e);};const aimPointer=useRef(null);
  const [life,setLife]=useState({sets:[],collected:0,invulnerable:0,speeds:[.5,1,2],trials:[],relicCount:0});
  const lifeSeen=useRef({relicCount:0,ids:[]});const [lifeEvents,setLifeEvents]=useState([]);const lifeEvent=lifeEvents[0]||null;const enqueueLife=event=>setLifeEvents(q=>[...q,event]);
  useEffect(()=>{if(!lifeEvent)return;const t=window.setTimeout(()=>setLifeEvents(q=>q.slice(1)),EQUIPMENT_UNLOCK_NOTICE_MS);return()=>window.clearTimeout(t);},[lifeEvent]);
  const syncLife=e=>{const next=e.lifeProgress,prev=lifeSeen.current;const acquired=next.sets.filter(v=>v.claimed&&!prev.ids?.includes(v.id));for(const relic of acquired)enqueueLife({kind:'relic',value:1,relics:[relic]});lifeSeen.current={relicCount:next.relicCount,ids:next.sets.filter(v=>v.claimed).map(v=>v.id)};setLife(next);};
  const [arenaLesson,setArenaLesson]=useState(arenaPve?.tutorial?0:2);
  const [arenaScore,setArenaScore]=useState(null);
  const dismissArenaLesson=()=>{if(arenaLesson===1)engineRef.current?.resume();setArenaLesson(n=>n+1);};
  const changeSpeed = () => {
    const engine = engineRef.current;
    if (!engine?.running || engine.state.gameOver) return;
    if (engine.state.paused && !guideReading.current && !guideAction.current) return;
    const unlocked = engine.availableSpeeds;
    if (unlocked.length < 2) return;
    const next = unlocked[(unlocked.indexOf(engine.speed) + 1) % unlocked.length];
    if (introStage.current === 2) {
      const elapsed = engine.state.elapsedTime;
      const remaining = Math.max(0, introUntil.current - elapsed) / engine.speed;
      introUntil.current = elapsed + remaining * next;
    }
    setSpeed(engine.setSpeed(next));
  };
  const [skillPractice,setSkillPractice]=useState(null);
  const skillPracticeUsed=useRef(false),skillPracticeTarget=useRef(null);
  const [screenHint, setScreenHint] = useState("");
  const [lockToast,setLockToast]=useState(''),toastAt=useRef(-Infinity),toastTimer=useRef(null);
  const showLock=(message,force=false)=>{if(!force&&performance.now()-toastAt.current<3000)return;toastAt.current=performance.now();setLockToast(message);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setLockToast(''),2000);};
  useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
  const [upgradeChoice,setUpgradeChoice]=useState('damage');
  const availableShop=shop=>shop;
  const engineRef = useRef(null);
  const startLockRef = useRef(false);
  const [musicMuted, setMusicMuted] = useState(false);

  const [status, setStatus] = useState("READY");
  const [time, setTime] = useState(0);
  const [kills, setKills] = useState(0);
  const [hp, setHp] = useState(100);
  const [gold, setGold] = useState(START_GOLD);
  const [shop, setShop] = useState([]);
  const [upgradeOrderOpen,setUpgradeOrderOpen]=useState(false);
  const [upgradeOrder,saveUpgradeOrder]=useUpgradeOrder();
  const manualShop=availableShop(shop); // The automatic plan controls execution, never HUD placement.
  const [upgradeSettings,saveUpgradeSettings]=useUpgradeSettings();
  const autoUpgradeOn=upgradeSettings.mode!=='manual';
  const aiMode=upgradeSettings.mode==='ai';
  const upgradeCopy=aiUpgradeCopy(locale,upgradeSettings.mode);
  const aiObservation=useRef(null),manualUpgradePointer=useRef(null),manualUpgradeUntil=useRef(0);
  const [aiTarget,setAiTarget]=useState(null);
  const autoTick=useRef(null),autoClock=useRef({lastAttempt:null});
  const upgradeHold=useRef(null),suppressHoldClick=useRef(false);
  const [restartOpen,setRestartOpen]=useState(false),[restartBusy,setRestartBusy]=useState(false),[restartError,setRestartError]=useState('');
  const restartLock=useRef(false),menuLayerRef=useRef(null);
  menuLayerRef.current=restartOpen?'restart':upgradeOrderOpen?'upgrade':null;
  const [fleet, setFleet] = useState([]);
  const [storage,setStorage]=useState(Array(4).fill(null)),[storageSelected,setStorageSelected]=useState(-1);
  const [rainbow,setRainbow]=useState(0),[dragGhost,setDragGhost]=useState(null),[tutorial,setTutorial]=useState('');
  const dragRef=useRef(null),tutorialTimer=useRef(null),tutorialQueue=useRef([]),tutorialCurrent=useRef(''),shieldSeen=useRef(false);
  const [tutorialEndOpen,setTutorialEndOpen]=useState(false);
  const tutorialEndPause=useRef(null);
  const askTutorialEnd=()=>{
    const e=engineRef.current;
    if(!e||e.state.gameOver||tutorialEndPause.current)return;
    tutorialEndPause.current={engine:e,running:!e.state.paused,planning:e.planning};
    e.pause();e.planning=false;
    setTutorialEndOpen(true);
  };
  const cancelTutorialEnd=()=>{
    const before=tutorialEndPause.current;
    tutorialEndPause.current=null;setTutorialEndOpen(false);
    const e=engineRef.current;
    if(!before||e!==before.engine||e.state.gameOver)return;
    e.planning=before.planning;
    if(before.running)e.resume();
  };
  const [guideRunUsed,setGuideRunUsed]=useState(false);const guideRunStarted=useRef(false);const introUntil=useRef(0),introStage=useRef(0),introAimUsed=useRef(false);const [,setGuideEnded]=useState(false);const guideVisible=id=>true;const guideAction=useRef(null),guideSkipped=useRef(false);const guideReading=useRef(false);
  const presentGuideMessage=msg=>{const e=engineRef.current;if(!e||e.state.gameOver)return;aimPointer.current=null;e.manualAim=false;guideReading.current=true;tutorialCurrent.current=msg;e.pause();e.planning=false;setTutorial(msg);};
  const showTutorial=(msg,duration=5000,interactive=true)=>{if(!msg||msg===tutorialCurrent.current||tutorialQueue.current.some(v=>v.msg===msg))return;const e=engineRef.current,needsTap=interactive&&guided&&!guideSkipped.current;if(introStage.current===2||guideAction.current||tutorialCurrent.current||(needsTap&&(e?.state.paused||openGuideRef.current))){tutorialQueue.current.push({msg,duration,interactive});return;}if(needsTap){presentGuideMessage(msg);return;}tutorialCurrent.current=msg;setTutorial(msg);tutorialTimer.current=setTimeout(()=>{tutorialTimer.current=null;tutorialCurrent.current='';setTutorial('');},duration);};
  const startFirstUpgrade=e=>{
    const ready=readyForFirstUpgrade(e);
    guideAction.current=ready?'buy':'buyWait';
    guideReading.current=false;
    if(ready){aimPointer.current=null;e.manualAim=false;e.pause();e.planning=true;}
    else{e.planning=false;e.resume();}
    tutorialCurrent.current=ready?ONBOARDING[1]:BUY_WAIT;
    setTutorial(tutorialCurrent.current);
  };
  const acknowledgeTutorial=()=>{const e=engineRef.current;if(!guideReading.current||!e||e.state.gameOver||exitOpen||fleetGuide||menuOpen||detailOpen||e.rewardOptions)return;const opening=tutorialCurrent.current===INTRO,bossDemo=tutorialCurrent.current===ONBOARDING[2],firstBuy=tutorialCurrent.current===ONBOARDING[1];guideReading.current=false;tutorialCurrent.current='';setTutorial('');
  if(opening){introStage.current=1;presentGuideMessage(ONBOARDING[0]);return;}if(firstBuy){startFirstUpgrade(e);return;}if(bossDemo){introStage.current=4;introUntil.current=e.state.elapsedTime+2*e.speed;e.planning=false;e.resume();return;}if(!tutorialQueue.current.length&&!trialId){try{localStorage.setItem('super-rush-v30-guide-'+stageNumber,'1');}catch{}setGuideRunUsed(true);guideSkipped.current=true;}if(guideAction.current){e.planning=true;setTutorial(({buy:'하단 강화 버튼을 눌러 주세요.',boss:'상단 보스 우선 버튼을 눌러 주세요.',stats:'상단 통계 버튼을 눌러 주세요.',swipe:'안내된 조작을 해 주세요.'})[guideAction.current]||'');return;}if(introStage.current===1){introStage.current=2;introAimUsed.current=false;introUntil.current=e.state.elapsedTime+5*e.speed;setTutorial('화면을 누른 채 움직여 수동으로 조준해 보세요. · 5초');e.planning=false;e.resume();return;}e.planning=false;e.resume();};
  const finishGuide=()=>{const e=engineRef.current;if(!guideAction.current||guideReading.current)return;const completed=guideAction.current;guideAction.current=null;tutorialCurrent.current='';setTutorial('');if(e&&!e.state.gameOver&&!e.rewardOptions){e.planning=false;e.resume();}if(guideSkipped.current)return;if(completed==='buy'){const next=tutorialQueue.current.shift();if(next)presentGuideMessage(next.msg);}if(completed==='boss')showTutorial('잘하셨습니다! 보스 우선 공격이 설정되었습니다. 이번에는 보스에 집중해서 전투해 보겠습니다.');if(completed==='stats')showTutorial('잘하셨습니다! 전투 통계를 확인했습니다. 이번에는 통계를 참고해 더 강하게 성장해 보겠습니다.');};
  const confirmTutorialEnd=()=>{
    const before=tutorialEndPause.current;
    if(!before)return;
    tutorialEndPause.current=null;setTutorialEndOpen(false);
    const reading=guideReading.current;
    guideSkipped.current=true;guideReading.current=false;introUntil.current=0;introStage.current=0;
    finishGuide();clearTimeout(tutorialTimer.current);tutorialTimer.current=null;tutorialQueue.current=[];tutorialCurrent.current='';
    setTutorial('');setGuideEnded(true);
    try{localStorage.setItem('super-rush-v30-guide-'+stageNumber,'1');}catch{}
    const e=engineRef.current;
    if(e===before.engine&&(reading||before.running)&&!e.state.gameOver&&!e.rewardOptions&&!exitOpen&&!fleetGuide&&!menuOpen&&!detailOpen){
      e.planning=false;e.resume();
    }
  };
  const pauseGuide=(action,msg)=>{const e=engineRef.current;if(!e||e.state.paused||e.state.gameOver||guideSkipped.current||tutorialCurrent.current)return false;aimPointer.current=null;e.manualAim=false;guideAction.current=action;guideReading.current=false;tutorialCurrent.current=msg;e.pause();e.planning=true;setTutorial(msg);return true;};
  const atPointer=ev=>{const e=engineRef.current,canvas=canvasRef.current;if(!e||!canvas)return null;const el=document.elementFromPoint(ev.clientX,ev.clientY),store=el?.closest('[data-storage-index]');if(store)return {kind:'storage',index:Number(store.dataset.storageIndex)};const r=canvas.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)return null;if(!(r.width>0&&r.height>0))return null;const {x,y}=canvasToBattle(e.camera,(ev.clientX-r.left)*e.width/r.width,(ev.clientY-r.top)*e.height/r.height);const port=Array.from({length:e.slotCapacity},(_,i)=>({i,...portPosition(e,i)})).find(p=>Math.hypot(p.x-x,p.y-y)<=48);return port?{kind:'active',index:port.i}:null;};
  const beginDrag=(ev,from)=>{const e=engineRef.current;if(!e?.fleet.canMove()||fleetGuide||menuOpen||detailOpen||exitOpen||rewardOptions)return false;const unit=e.fleet.getAt(from);if(from.kind==='rainbow'?!e.fleet.rainbow:!unit)return false;ev.preventDefault();ev.currentTarget.setPointerCapture?.(ev.pointerId);const data={from,unit,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY,active:false};dragRef.current=data;data.timer=setTimeout(()=>{if(dragRef.current===data){data.active=true;setDragGhost({...data});}},300);return true;};
  const moveDrag=ev=>{const d=dragRef.current;if(!d||d.pointer!==ev.pointerId)return false;if(d.active)setDragGhost({...d,x:ev.clientX,y:ev.clientY});return true;};
  const finishDrag=(ev,cancel=false)=>{const d=dragRef.current;if(!d||d.pointer!==ev.pointerId)return false;clearTimeout(d.timer);dragRef.current=null;setDragGhost(null);const e=engineRef.current;if(cancel||!e)return true;if(d.active){const to=atPointer(ev);if(to&&(d.from.kind==='rainbow'||e.fleet.getAt(d.from)===d.unit)&&e.fleet.moveUnit(d.from,to,true)){syncFleet(e);syncLife(e);safeSave();}}else if(d.from.kind==='storage'){selectStorage(d.from.index);}else if(d.from.kind==='active'){const i=e.fleet.units.findIndex(u=>u.slot===d.from.index);if(i>=0){e.fleet.selected=i;syncFleet(e);e.pause();setDetailOpen(true);}}return true;};
  const toggleBetaRelic=id=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||!e.betaMode)return;e.betaUsed=true;if(e.lifeClaims.has(id)){e.lifeClaims.delete(id);e.betaDisabled.add(id);}else{e.betaDisabled.delete(id);e.lifeClaims.add(id);}e.speed=e.setSpeed(e.speed);setSpeed(e.speed);syncLife(e);setShop(e.getShop());safeSave();};
  useEffect(()=>()=>{clearTimeout(tutorialTimer.current);clearTimeout(dragRef.current?.timer);clearTimeout(detailOpenTimer.current);},[]);
  const selectStorage=i=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||fleetGuide||rewardOptions||exitOpen||menuOpen||detailOpen||(e.state.paused&&!e.planning))return;if(!e.recruitmentUnlocked){showLock('강화 합계 Lv.50부터 해금됩니다.');return;}cancelMerge();cancelDiscard();e.fleet.selectStorage(i);syncFleet(e);};
  const guideSteps=useRef(new Set());
  const controlMode=1;const controlsCollapsed=true;const setControlsCollapsed=()=>{};const [trialExpanded,setTrialExpanded]=useState(false);
  const [recruitUnlocked,setRecruitUnlocked]=useState(false);
  const [bossKills,setBossKills]=useState(0);const [unlockToast,setUnlockToast]=useState(null);const bossSeen=useRef(0);
  useEffect(()=>{if(!unlockToast)return;const timer=setTimeout(()=>setUnlockToast(null),3200);return()=>clearTimeout(timer);},[unlockToast]);
  const [bossCountdown,setBossCountdown]=useState(null),[bossColor,setBossColor]=useState('red');
  const detailTap=useRef(null),detailOpenTimer=useRef(null);
  const [exitOpen,setExitOpen]=useState(false),[rewardOptions,setRewardOptions]=useState(null),[result,setResult]=useState(null),[collection,setCollection]=useState(profile.collection||[]),[detailOpen,setDetailOpen]=useState(false);
  const resumeRef=useRef(resumeData),lastSave=useRef(0),lastProfile=useRef(""),profileBest=useRef(profile.best||0),resultRecorded=useRef(false),runKey=useRef(null);
  const saveRef=useRef(onSave);saveRef.current=onSave;
  const safeSave=()=>{const e=engineRef.current;if(e?.running&&!e.state.gameOver&&saveRef.current)Promise.resolve(saveRef.current({campaignTrial:e.campaignTrial,growthRun:e.growthRun,bestHitDamage:e.bestHitDamage})).catch(()=>setScreenHint('저장 실패 · 연결을 확인해 주세요.'));};
  const exitOpenRef=useRef(false),exitReturnMenu=useRef(false);const requestExit=()=>{if(exitBusy.current||restartLock.current)return;if(restartOpen){setRestartOpen(false);return;}if(exitOpenRef.current){closeExit();return;}const e=engineRef.current;if(e?.running&&!e.state.gameOver){exitReturnMenu.current=menuOpen;e.pause();e.planning=false;setFleetGuide(false);setGuidePlaying(false);setSettingsOpen(false);setMenuOpen(false);setUpgradeOrderOpen(false);setDetailOpen(false);cancelDiscard();exitOpenRef.current=true;setBetaAchievementsOpen(false);setExitOpen(true);}else onExit();};
  const closeExit=()=>{if(exitBusy.current)return;exitOpenRef.current=false;setExitOpen(false);const backToMenu=exitReturnMenu.current;exitReturnMenu.current=false;setMenuOpen(backToMenu);setUpgradeOrderOpen(false);setSettingsOpen(false);setDetailOpen(false);if(backToMenu)return;setManualPause(false);const e=engineRef.current;if(e){e.planning=false;if(!e.rewardOptions&&!e.state.gameOver){if(guideReading.current||(guideAction.current&&guideAction.current!=='buyWait')){e.pause();e.planning=!guideReading.current;}else e.resume();}}};
  const exitBusy=useRef(false),[savingExit,setSavingExit]=useState(false);
  const recordAbandonedMissionTime=engine=>{
    if(engine?.running&&!engine.state.gameOver&&!engine.betaUsed&&!engine.campaign.betaV76){
      onProfile?.({campaignRun:{id:engine.runId,stage:engine.campaignStage,trialId:engine.campaignTrial,missionTimeOnly:true,seconds:engine.state.elapsedTime}});
    }
  };
  const confirmExit=async()=>{if(exitBusy.current)return;exitBusy.current=true;setSavingExit(true);setScreenHint('');const e=engineRef.current;if(e?.running&&!e.state.gameOver&&onSave){try{await onSave({campaignTrial:e.campaignTrial,growthRun:e.growthRun,bestHitDamage:e.bestHitDamage});}catch{setScreenHint("저장 실패 · 다시 시도하세요.");exitBusy.current=false;setSavingExit(false);return;}}recordAbandonedMissionTime(e);(trialId?(onDungeonExit||onExit):onExit)();};

  const [selectedSlot, setSelectedSlot] = useState(-1);
  const [synergies, setSynergies] = useState([]);
  const [abilities, setAbilities] = useState([]);
  const [abilitiesExpanded, setAbilitiesExpanded] = useState(false);
  const [fleetGuide, setFleetGuide] = useState(false);
  const openGuideRef = useRef(false), battleMenuGuide=useRef(false);
  openGuideRef.current = fleetGuide;
  const [guidePlaying,setGuidePlaying]=useState(false);
  const musicVolume=audio.music,effectVolume=audio.effects;
  const changeAudio=(kind,value)=>{onAudio?.(kind,value);if(kind==='projectileSfx')engineRef.current?.setProjectileSfx(value);else if(kind==='battleMusic')engineRef.current?.setBattleMusicTrack(value);else if(kind==='music'||kind==='effects')engineRef.current?.setAudioVolume(kind,value);};
  useEffect(()=>{engineRef.current?.setAudioVolume('music',audio.music);engineRef.current?.setAudioVolume('effects',audio.effects);engineRef.current?.setProjectileSfx(audio.projectileSfx);engineRef.current?.setBattleMusicTrack(audio.battleMusic);},[audio.music,audio.effects,audio.projectileSfx,audio.battleMusic]);
  useEffect(()=>{engineRef.current?.setBattleNumberDisplay(battleNumberDisplay);},[battleNumberDisplay]);
  const pauseMusicInBackground = audio.pauseMusicInBackground !== false;
  const appBackground=useRef(document.hidden);
  useEffect(() => watchAppBackground({doc:document,win:window,app:nativeAndroidApp,nativeAudioBlur:true}, hidden=>{
    appBackground.current=hidden;
    engineRef.current?.setMusicInBackground(pauseMusicInBackground && hidden);
  }), [pauseMusicInBackground]);
  useEffect(() => watchAppBackground({doc:document,win:window,app:nativeAndroidApp}, hidden=>{
    if(!hidden&&engineRef.current?.campaignTrial)engineRef.current.updateTrials();
  }), []);
  const [autoMerge, setAutoMerge] = useState(false);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeTarget, setMergeTarget] = useState(-1);
  const [discardTarget, setDiscardTarget] = useState(null);
  const [replacementArmed,setReplacementArmed]=useState(false);
  const combinePreview=(a,b)=>{const color=relicMergeColor(a,b,engineRef.current?.lifeClaims);return color?{relic:color}:mergeResult(a,b);};
  const compatible = fleet.map((u,i)=>recruitUnlocked&&i!==selectedSlot && Boolean(combinePreview(fleet[selectedSlot],u)));
  const preview = mergeMode && selectedSlot>=0 && mergeTarget>=0 ? combinePreview(fleet[selectedSlot],fleet[mergeTarget]) : null;
  const cancelMerge = () => {setMergeMode(false);setMergeTarget(-1);};
  const confirmMerge = () => {const engine=engineRef.current;if(!preview||engine?.fleet.selected!==selectedSlot||!engine?.fleet.merge(selectedSlot,mergeTarget))return;cancelMerge();syncFleet(engine);syncLife(engine);safeSave();};
  const tryEvolution=()=>{const e=engineRef.current;if(!e||e.fleet.selected!==selectedSlot)return;const result=e.fleet.tryEvolution(selectedSlot);if(!result)return;cancelMerge();cancelDiscard();setGold(e.gold);syncFleet(e);syncLife(e);safeSave();};
  const syncFleet = (engine) => {
    engine.fleet.ensureSlots();setFleet(engine.fleet.units.map(u => ({slot:u.slot,shape:u.shape,colorId:u.colorId,attackType:DEFAULT_ATTACK[u.colorId],details:engine.fleet.unitDetails(u),combat:engine.fleet.combatStats(u),nextCombat:engine.fleet.combatStats(u,Math.min(10,(u.level||1)+1)),level:u.level||1,xp:u.xp||0,goal:engine.fleet.levelGoal(u),evolutionFailures:u.evolutionFailures||0})));
    setStorage(engine.fleet.storage.map(u=>u?{...u}:null));setRainbow(engine.fleet.rainbow);setStorageSelected(engine.fleet.storageSelected);
    setSelectedSlot(engine.fleet.selected);
    setReplacementArmed(Boolean(engine.fleet.replaceTarget));
    setSynergies(engine.fleet.activeSynergies);
    setAbilities(engine.fleet.activeAbilities);
  };
  const requestDiscard = () => {
    const engine=engineRef.current, index=engine?.fleet.selected;
    const unit=engine?.fleet.units[index];
    if(!engine?.running||(engine.state.paused&&!engine.planning)||!unit||mergeMode)return;
    engine.fleet.replaceTarget=null;setReplacementArmed(false);
    setDiscardTarget({index,unit});
  };
  const cancelDiscard = () => setDiscardTarget(null);
  const confirmDiscard = () => {
    const engine=engineRef.current;
    if(!discardTarget||!engine?.running||(engine.state.paused&&!engine.planning))return;
    engine.fleet.discard(discardTarget.index,discardTarget.unit);
    cancelDiscard();cancelMerge();syncFleet(engine);
  };
  const toggleAutoMerge = () => {
    const engine=engineRef.current;if(!engine?.running||(engine.state.paused&&!engine.planning))return;
    const next=!engine.fleet.autoMergeEnabled;engine.fleet.autoMergeEnabled=next;setAutoMerge(next);cancelMerge();cancelDiscard();
    engine.fleet.replaceTarget=null;engine.fleet.notify(`자동합성 ${next?'ON':'OFF'}`);if(next)engine.fleet.autoCombine();safeSave();
    syncFleet(engine);
  };
  const beginAim = (event) => {
    const engine = engineRef.current;
    if (!engine?.running || (engine.state.paused&&!engine.planning)||detailOpen||menuOpen||exitOpen||fleetGuide||rewardOptions||detailTap.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if(arenaPve){if(aimPointer.current!==null)return;aimPointer.current=event.pointerId;event.currentTarget.setPointerCapture?.(event.pointerId);engine.aimAtScreen(event.clientX,event.clientY,rect);return;}
    const scaleX = rect.width / engine.width, scaleY = rect.height / engine.height;
    if (!(scaleX > 0 && scaleY > 0)) return;
    const {x,y}=canvasToBattle(engine.camera,(event.clientX-rect.left)/scaleX,(event.clientY-rect.top)/scaleY);
    if(engine.recruitmentUnlocked&&engine.fleet.storageSelected>=0){const port=Array.from({length:engine.slotCapacity},(_,i)=>({i,...portPosition(engine,i)})).find(p=>Math.hypot(p.x-x,p.y-y)<=47);if(port){engine.fleet.swapStorage(engine.fleet.storageSelected,port.i);syncFleet(engine);syncLife(engine);safeSave();return;}}
    const ref=atPointer(event);if(ref?.kind==='active'){const u=engine.fleet.units.find(u=>u.slot===ref.index);if(u){event.preventDefault();event.stopPropagation();detailTap.current={pointer:event.pointerId,slot:u.slot,x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture?.(event.pointerId);return;}}
    if(aimPointer.current!==null&&aimPointer.current!==event.pointerId)return;engine.aimAt(x,y);engine.manualAim=true;if(introStage.current===2)introAimUsed.current=true;aimPointer.current=event.pointerId;event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const moveAim=event=>{const tap=detailTap.current;if(tap?.pointer===event.pointerId){if(Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>12)tap.cancelled=true;return;}if(moveDrag(event))return;const e=engineRef.current;if(!e||aimPointer.current!==event.pointerId)return;const r=event.currentTarget.getBoundingClientRect();if(arenaPve){e.aimAtScreen(event.clientX,event.clientY,r);return;}if(r.width&&r.height){const p=canvasToBattle(e.camera,(event.clientX-r.left)*e.width/r.width,(event.clientY-r.top)*e.height/r.height);e.aimAt(p.x,p.y);}};
  const releaseAim=event=>{const tap=detailTap.current;if(tap?.pointer===event.pointerId){detailTap.current=null;event.preventDefault();event.stopPropagation();if(event.type==='pointerup'&&!tap.cancelled){clearTimeout(detailOpenTimer.current);detailOpenTimer.current=setTimeout(()=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||e.rewardOptions)return;const i=e.fleet.units.findIndex(u=>u.slot===tap.slot);if(i>=0){e.fleet.selected=i;syncFleet(e);e.pause();setDetailOpen(true);}},60);}return;}if(finishDrag(event,event.type!=='pointerup'))return;if(aimPointer.current!==event.pointerId)return;aimPointer.current=null;if(engineRef.current)engineRef.current.manualAim=false;};
  const selectSlot = (index) => {
    const engine = engineRef.current;
    if (!engine?.running || (engine.state.paused&&!engine.planning)) return;
    cancelDiscard();
    if(mergeMode && selectedSlot>=0){if(index===selectedSlot)setMergeTarget(-1);else if(compatible[index])setMergeTarget(index);return;}
    engine.fleet.select(index); syncFleet(engine);
  };
  const toggleGuide = () => {
    const engine = engineRef.current;
    if (!engine || guideReading.current || (guideAction.current && !(guideAction.current === 'stats' && fleetGuide === 'stats'))) return;
    cancelDiscard();
    cancelMerge();
    if (guideAction.current === 'stats' && fleetGuide === 'stats') {
      setFleetGuide(false);
      setGuidePlaying(false);
      finishGuide();
      return;
    }
    if (fleetGuide) {
      setFleetGuide(false);
      setGuidePlaying(false);
      if(battleMenuGuide.current){battleMenuGuide.current=false;engine.pause();engine.planning=false;setMenuOpen(true);return;}
      if (!engine.rewardOptions && !exitOpen && !detailOpen) {
        if (manualPause) engine.planning = true;
        else if (!engine.state.gameOver) engine.resume();
      }
      return;
    }

    aimPointer.current = null;
    engine.manualAim = false;
    if (!engine.state.paused && !engine.state.gameOver) engine.pause();
    engine.planning = false;
    setGuidePlaying(false);
    setFleetGuide(true);
  };
  const menuGuideBack=useRef(toggleGuide);menuGuideBack.current=toggleGuide;
  const openMenuGuide=()=>{battleMenuGuide.current=true;setMenuOpen(false);toggleGuide();};
  const openStats=()=>{const e=engineRef.current;if(guideReading.current||(guideAction.current&&guideAction.current!=='stats')||!e?.running||e.state.gameOver||fleetGuide||menuOpen||rewardOptions||exitOpen||detailOpen||manualPause)return;e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('stats');};
  const openTrialHelp=()=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||e.state.paused||guideAction.current||fleetGuide||menuOpen||rewardOptions||exitOpen||detailOpen)return;e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('trialHelp');};
  const openBuffs=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.gameOver||fleetGuide||menuOpen||rewardOptions||exitOpen||detailOpen||(e.state.paused&&!e.planning))return;e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('buffs');syncLife(e);};
  const openCollection=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||(e.state.paused&&!e.planning)||e.state.gameOver)return;cancelMerge();cancelDiscard();e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('collection');};
  const toggleGuidePlay=()=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||e.rewardOptions||exitOpen||detailOpen)return;if(e.state.paused){setManualPause(false);e.planning=false;e.resume();setGuidePlaying(true);}else{e.pause();setGuidePlaying(false);safeSave();}};
  const [maxHp, setMaxHp] = useState(100);
  const [wave, setWave] = useState(1);

  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  useLayoutEffect(() => {
    const arena=arenaRef.current,canvas=canvasRef.current,dock=battleDockRef.current;
    if(!arena||!canvas)return;
    const edge=dock?.querySelector('.sr144-upgrade-edge');
    const fit=()=>{
      if(edge&&dock){
        const overlap=Math.max(0,Math.floor(edge.getBoundingClientRect().top-dock.getBoundingClientRect().top-5));
        const lift=`${overlap}px`;
        if(dock.style.getPropertyValue('--sr144-viewport-lift')!==lift)dock.style.setProperty('--sr144-viewport-lift',lift);
      }
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w<1||h<1)return;
      const width=960,height=Math.max(120,Math.round(width*h/w));
      if(engineRef.current)engineRef.current.resize(width,height);
      else if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    };
    fit();
    const observer=new ResizeObserver(fit);
    observer.observe(arena);
    if(dock)observer.observe(dock);
    if(edge?.parentElement)observer.observe(edge.parentElement);
    return ()=>observer.disconnect();
  }, [gameOver]);
  const togglePause=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.gameOver||fleetGuide||exitOpen||menuOpen||rewardOptions||detailOpen)return;if(manualPause){setManualPause(false);e.planning=false;e.resume();}else if(!e.state.paused){aimPointer.current=null;e.manualAim=false;e.pause();e.planning=false;setManualPause(true);safeSave();}};
  const openMenu=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.gameOver||fleetGuide||rewardOptions||detailOpen)return;e.pause();e.planning=false;setMenuOpen(true);};
  const closeMenu=()=>{setRestartOpen(false);setMenuOpen(false);setUpgradeOrderOpen(false);setSettingsOpen(false);setManualPause(false);const e=engineRef.current;if(e){e.planning=false;if(!e.rewardOptions)e.resume();}};
  const closeUnitDetails=()=>{setDetailOpen(false);if(!manualPause)engineRef.current?.resume();};
  const openBattleUpgradeOrder=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.paused||e.state.gameOver||fleetGuide||rewardOptions||detailOpen||exitOpen)return;e.pause();e.planning=false;setMenuOpen(true);setUpgradeOrderOpen(true);};
  useEffect(()=>{if(!started)return;const save=()=>{try{safeSave();}catch{}};const hide=()=>{if(document.hidden)save();};window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',hide);return()=>{window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',hide);};},[started,accountId]);
  const exitRef=useRef(requestExit);exitRef.current=requestExit;
  const lastBack=useRef({time:0,source:''});
  const handleBack=source=>{if(tutorialEndPause.current){cancelTutorialEnd();return;}if(entranceRunning.current)return;const now=Date.now(),last=lastBack.current;if(now-last.time<180&&last.source!==source)return;lastBack.current={time:now,source};const skillTip=document.querySelector('[data-skill-inspect]');if(skillTip){skillTip.dispatchEvent(new Event('dismiss-skill-tip'));return;}const slotDetail=document.querySelector('.sr60-guide dialog[open]');if(slotDetail){slotDetail.dispatchEvent(new Event('cancel',{cancelable:true}));return;}if(battleMenuGuide.current){menuGuideBack.current();return;}exitRef.current();};
  useEffect(()=>{if(!started||nativeAndroidApp)return;const marker={...history.state,starRushGuard:true,starRushRun:engineRef.current?.runId};const arm=()=>{try{history.pushState(marker,'',location.href);}catch{}};arm();const back=()=>{arm();handleBack('history');};const key=ev=>{if(ev.key==='Escape'&&(menuLayerRef.current==='upgrade'||document.querySelector('.sr60-guide dialog[open]')))return;if((ev.key==='Escape'||ev.key==='BrowserBack'||ev.key==='GoBack')&&!ev.repeat){ev.preventDefault();ev.stopPropagation();handleBack('key');}};window.addEventListener('popstate',back);window.addEventListener('keydown',key,true);return()=>{window.removeEventListener('popstate',back);window.removeEventListener('keydown',key,true);};},[started]);
  const [autoReward,setAutoReward]=useState(false),[rewardSeconds,setRewardSeconds]=useState(1);const [selectedReward,setSelectedReward]=useState(null);const rewardSelectionLock=useRef(false);const chooseReward=(id,automatic=false)=>{const e=engineRef.current;if(rewardSelectionLock.current||!e?.rewardOptions?.includes(id))return;rewardSelectionLock.current=true;setSelectedReward({id,automatic});setTimeout(()=>{if(engineRef.current!==e){rewardSelectionLock.current=false;setSelectedReward(null);return;}if(e.chooseReward(id)){setRewardOptions(null);setManualPause(false);e.planning=false;setHp(Math.ceil(e.player.hp));setMaxHp(Math.ceil(e.player.maxHp));setShop(e.getShop());syncFleet(e);syncLife(e);if(!exitOpen&&!fleetGuide)e.resume();safeSave();}rewardSelectionLock.current=false;setSelectedReward(null);},150);};
  const [rewardPriority,setRewardPriority]=useState(()=>{try{const a=JSON.parse(localStorage.getItem('star-rush-reward-priority')||'[]');return [0,1,2].map(i=>Object.hasOwn(BOSS_BUFFS,a[i])?a[i]:'');}catch{return ['','',''];}});const [priorityPicker,setPriorityPicker]=useState(null);const priorityRef=useRef(rewardPriority);priorityRef.current=rewardPriority;const changePriority=(i,id)=>{const next=rewardPriority.map((v,j)=>j===i?id:id&&v===id?'':v);setRewardPriority(next);try{localStorage.setItem('star-rush-reward-priority',JSON.stringify(next));}catch{}};const rewardChooseRef=useRef(chooseReward);rewardChooseRef.current=chooseReward;const rewardKey=rewardOptions?.join('|')||'';
  useEffect(()=>{setRewardSeconds(1);if(!started||!autoReward||!rewardKey||exitOpen||priorityPicker!==null)return;let left=1;const timer=setInterval(()=>{if(document.hidden)return;left--;setRewardSeconds(left);if(left<=0){clearInterval(timer);const opts=engineRef.current?.rewardOptions;if(opts?.length)rewardChooseRef.current(priorityRef.current.find(id=>opts.includes(id))||opts[Math.floor(Math.random()*opts.length)],true);}},1000);return()=>clearInterval(timer);},[started,autoReward,rewardKey,exitOpen,priorityPicker]);useEffect(()=>{setPriorityPicker(null);},[rewardKey]);
  useAndroidBack(60,()=>{
    const e=engineRef.current;
    if(entranceRunning.current||exitBusy.current||restartLock.current)return true;
    if(arenaPve&&arenaLesson<2)return true;
    if(arenaPve&&e?.state.gameOver){arenaPve.onClose(result);return true;}
    if(exitOpen){closeExit();return true;}
    if(restartOpen){setRestartOpen(false);return true;}
    if(settingsOpen){setSettingsOpen(false);return true;}
    if(betaAchievementsOpen){setBetaAchievementsOpen(false);return true;}
    if(upgradeOrderOpen){if(trialId)setUpgradeOrderOpen(false);else closeMenu();return true;}
    if(menuOpen){closeMenu();return true;}
    if(priorityPicker!==null){setPriorityPicker(null);return true;}
    if(fleetGuide){toggleGuide();return true;}
    if(detailOpen){closeUnitDetails();return true;}
    if(discardTarget!==null){cancelDiscard();return true;}
    if(mergeMode){cancelMerge();return true;}
    if(!e?.running||e.state.gameOver){(trialId?(onDungeonExit||onExit):onExit)();return true;}
    if(guideReading.current||guideAction.current||rewardOptions){requestExit();return true;}
    openMenu();
    return true;
  });
  const quickBoss = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const guidedSummon = guideAction.current === 'summon';
    if (guidedSummon) engine.resume();
    if (!engine.quickBoss()) {
      if (guidedSummon) engine.pause();
      return;
    }
    setBossCountdown(engine.bossSpawnCount<7?BOSS_INTERVAL:null);
    setBossColor(BOSS_COLOR_ORDER[engine.bossSpawnCount%BOSS_COLOR_ORDER.length]);
    if (guidedSummon) {
      finishGuide();
      presentGuideMessage(AUTO_BOSS_GUIDE);
    }
    safeSave();
  };


  // Prevent browser scroll/refresh gestures only while the game is active.
  useEffect(() => {
    if (!started) return;
    const root = document.documentElement;
    root.classList.add("star-breaker-playing");
    const preventPageGesture = (event) => {
      if (event.cancelable && !event.target.closest?.(".fleet-guide,.v20-modal,.v20-overlay,.v20-result,.fleet-controls-panels,.game-guide,.queue-editor,.v46-achievements,.fleet-ability-hud,.tower-actions")) event.preventDefault();
    };
    document.addEventListener("touchmove", preventPageGesture, { passive: false });
    return () => {
      document.removeEventListener("touchmove", preventPageGesture);
      root.classList.remove("star-breaker-playing");
    };
  }, [started]);

  const supplyUsed=useRef(false);
  const startGameNow = (event,{restart=false,savedProfile=null}={}) => {
    event?.preventDefault?.();
    if (startLockRef.current || (started&&!gameOver&&!restart)) return;
    startLockRef.current = true;
    if (engineRef.current) {
      engineRef.current.destroy();
    }

    const canvas = canvasRef.current;
    if (!canvas) { startLockRef.current = false; return; }

    const testProfile={achievements:[],achievementLevels:{},starShards:BETA_START_SHARDS};if(betaMode){betaProfileRef.current=testProfile;setBetaProfile(testProfile);setBetaAchievementsOpen(false);}const runProfile=betaMode?testProfile:(savedProfile||profile);
    const engine = arenaPve?new ArenaPveCombat(canvas,{campaign:runProfile.campaign,seed:arenaPve.seed,numberDisplay:battleNumberDisplay}):new GameEngine(canvas, {...GAME_CONFIG,betaMode:false,publicBetaAllSpeeds:PUBLIC_BETA_ALL_SPEEDS,campaignStage:stageNumber,campaignTrial:trialId,battleNumberDisplay,campaign:runProfile.campaign,betaStartingGold,achievements:runProfile.achievements||[],achievementLevels:runProfile.achievementLevels||{},onAchievements:(ids,gained)=>{if(trialId)return;onProfile?.({achievements:ids});if(gained.length)enqueueLife({kind:'achievement',id:gained.map(a=>a.id).join(':'),names:gained.map(a=>a.name)});}});

    engineRef.current = engine;engine.locale=locale;engine.autoSkills=runProfile.autoSkillsEnabled===true;
    autoClock.current.lastAttempt=null;stopUpgradeHold();suppressHoldClick.current=false;
    aimPointer.current=null;clearTimeout(toastTimer.current);setLockToast('');setSelectedReward(null);setPriorityPicker(null);
    setSpeed(engine.setSpeed(1));setManualPause(false);setMenuOpen(false);setUpgradeOrderOpen(false);setSettingsOpen(false);setControlsCollapsed(false);
    seenHitRef.current=-Infinity;
    engine.fleet.autoMergeEnabled=autoMerge;

    engine.musicMuted = musicMuted;engine.setMusicInBackground(pauseMusicInBackground && appBackground.current);engine.setAudioVolume('music',musicVolume);engine.setAudioVolume('effects',effectVolume);engine.setProjectileSfx(audio.projectileSfx);engine.setBattleMusicTrack(audio.battleMusic);battleMenuGuide.current=false;setFleetGuide(false);setGuidePlaying(false);
    let guidedSeen=false;try{guidedSeen=localStorage.getItem('super-rush-v59-tutorial-seen')==='1';}catch{}
    const firstGuide=guided&&stageNumber===1&&!trialId&&!guideRunStarted.current&&!resumeRef.current&&!guidedSeen;
    const continuing=Boolean(resumeRef.current);if(resumeRef.current){try{engine.restore(resumeRef.current);}catch(err){engine.destroy();engineRef.current=null;startLockRef.current=false;setScreenHint(err.message);return;}resumeRef.current=null;}
    if(!continuing)engine.setSpeed(battleOpeningSpeed(runProfile.campaign,{guided:firstGuide,trial:Boolean(trialId)}));
    engine.autoBossSummon=false;
    if(!firstGuide){engine.autoBossSummon=readBossAutoPreference();engine.bossPriority=(readBossPriorityPreference()??engine.bossPriority); }
    if(!continuing&&!trialId&&battleBoost&&(restart||!supplyUsed.current)){supplyUsed.current=true;engine.gold+=battleBoost.gold||0;}
    engine.start(trialId?takeDungeonAudio?.():null);if(arenaPve){setArenaScore(engine.snapshot());if(arenaPve.tutorial)engine.pause();}shieldSeen.current=!!engine.shieldHintSeen;if(continuing){engine.pause();engine.planning=true;setManualPause(true);}setSpeed(engine.speed);if(engine.rewardOptions)engine.pause();lifeSeen.current={relicCount:engine.lifeProgress.relicCount,ids:[...engine.lifeClaims]};setLifeEvents([]);setLife(engine.lifeProgress);
    resultRecorded.current=false;lastSave.current=Date.now();setRewardOptions(engine.rewardOptions);setRecruitUnlocked(engine.recruitmentUnlocked);setBossKills(engine.bossKills);bossSeen.current=engine.bossKills;setUnlockToast(null);setAutoMerge(engine.fleet.autoMergeEnabled);

    setTime(Math.floor(engine.state.elapsedTime));
    setBossCountdown(!trialId&&engine.bossSpawnCount<7?engine.bossSummonGaugeSeconds:null);
    setBossColor(BOSS_COLOR_ORDER[engine.bossSpawnCount%BOSS_COLOR_ORDER.length]);
    setKills(engine.state.kills);
    setHp(Math.ceil(engine.player.hp));
    cancelMerge();
    cancelDiscard();
    setGold(engine.gold);
    syncFleet(engine);
    setFleetGuide(false);
    setShop(engine.getShop());
    setMaxHp(Math.ceil(engine.player.maxHp));
    setWave(1+Math.floor(engine.state.elapsedTime/30));

    clearTimeout(threatTimer.current);threatTimer.current=null;setThreatNotice(null);
    clearTimeout(introEnemyTimer.current);setIntroEnemies(null);
    clearTimeout(tutorialTimer.current);tutorialTimer.current=null;tutorialQueue.current=[];tutorialCurrent.current='';guideReading.current=false;setTutorial('');guideSteps.current.clear();guideAction.current=null;
    guideSkipped.current=!firstGuide;setGuideRunUsed(!firstGuide);guideRunStarted.current=true;setGuideEnded(false);
    introUntil.current=0;introStage.current=0;introAimUsed.current=false;
    if(firstGuide){
      try{localStorage.setItem('super-rush-v59-tutorial-seen','1');}catch{}
      presentGuideMessage(INTRO);
      tutorialQueue.current=[...ONBOARDING.slice(1,4),AUTO_SUMMON_INTRO,...ONBOARDING.slice(4),AUTO_UPGRADE_INTRO].map(msg=>({msg,duration:3000,interactive:true}));
    }
    const practiceId=arenaPve||skillPracticeUsed.current?null:battleSkillPracticeId(runProfile.campaign,stageNumber,Boolean(trialId));
    skillPracticeTarget.current=practiceId;
    const castAlready=Boolean(practiceId&&continuing&&hasCastBattleSkill(engine.skills,practiceId));
    if(castAlready&&engine.autoSkills){
      skillPracticeUsed.current=true;setSkillPractice(null);onProfile?.({completedSkillPractice:true});
    }else{
      engine.skillPracticeBlocksAuto=Boolean(practiceId&&!castAlready);
      setSkillPractice(practiceId?(castAlready?'auto':'cast'):null);
    }
    setStatus("PLAYING");
    setStarted(true);
    setGameOver(false);
    setResult(null);setRestartOpen(false);setRestartError('');setExitOpen(false);setDetailOpen(false);
    startLockRef.current=false;
  };

  const startGame=(event,options={})=>{
    event?.preventDefault?.();
    if(entranceRunning.current||startLockRef.current||(started&&!gameOver&&!options.restart))return;
    if(resumeRef.current){startGameNow(null,options);return;}
    entranceRunning.current=true;
    setEntrance('title');
    setRestartOpen(false);
    const openAfter=trialInfo?SHUTTER_OPEN_MS:STAGE_REVEAL_DELAY_MS;
    const finishAfter=trialInfo?SHUTTER_END_MS:openAfter+STAGE_REVEAL_MS;
    entranceTimers.current=[
      setTimeout(()=>{startGameNow(null,options);setEntrance('open');},openAfter),
      setTimeout(()=>{entranceRunning.current=false;setEntrance(null);},finishAfter)
    ];
  };

  const confirmRestart=async()=>{
    const engine=engineRef.current;
    if(trialId||!restartOpen||restartLock.current||!engine?.running||engine.state.gameOver)return;
    restartLock.current=true;setRestartBusy(true);setRestartError('');
    try{
      const savedProfile=await saveRef.current?.({campaignTrial:0,growthRun:engine.growthRun});
      if(engineRef.current===engine){recordAbandonedMissionTime(engine);startGame(null,{restart:true,savedProfile});}
    }catch{
      setRestartError('저장 실패 · 다시 시도하세요.');
    }finally{
      restartLock.current=false;setRestartBusy(false);
    }
  };

  useEffect(() => {
    if (autoStart) startGame();
  }, [autoStart]);

  const toggleMusic = () => {
    const next = !musicMuted;
    setMusicMuted(next);
    engineRef.current?.setMusicMuted(next);
  };

  // Mobile browsers may require a direct gesture before unlocking audio.
  const unlockMusic = () => {
    const engine = engineRef.current;
    if (engine?.running && !engine.musicInBackground && engine.audioContext?.state !== "running") engine.initAudio();
  };

  const buyUpgrade = (id) => {
    const engine = engineRef.current;
    if (guideReading.current||guideAction.current==='buyWait'||menuOpen||detailOpen||exitOpen||fleetGuide||!engine?.buyUpgrade(id)) return false;
    setGold(engine.gold);
    setShop(engine.getShop());
    setHp(Math.ceil(engine.player.hp));
    setMaxHp(Math.ceil(engine.player.maxHp));if(guideAction.current==='buy')finishGuide();return true;
  };

  // Start a repeat only after a deliberate hold; ordinary/keyboard clicks remain one purchase.
  function stopUpgradeHold(pointer){
    const hold=upgradeHold.current;
    if(!hold||(pointer!==undefined&&hold.pointer!==pointer))return;
    clearTimeout(hold.timer);
    upgradeHold.current=null;
    if(hold.bought)safeSave();
  }
  const repeatUpgrade=useRef(null);
  repeatUpgrade.current=buyUpgrade;
  const holdUpgrade=(event,id)=>{
    if(event.button!==0||event.isPrimary===false||upgradeHold.current)return;
    suppressHoldClick.current=false;
    const engine=engineRef.current;
    if(!engine?.running)return;
    manualUpgradePointer.current=event.pointerId;
    manualUpgradeUntil.current=performance.now()+MANUAL_UPGRADE_GRACE_MS;
    const hold={pointer:event.pointerId,engine,bought:false,timer:null};
    upgradeHold.current=hold;
    const repeat=()=>{
      if(upgradeHold.current!==hold)return;
      suppressHoldClick.current=true;
      if(document.hidden||engineRef.current!==engine||!repeatUpgrade.current(id)){
        stopUpgradeHold();return;
      }
      hold.bought=true;
      if(aiMode)autoTick.current?.(engine);
      hold.timer=setTimeout(repeat,85);
    };
    hold.timer=setTimeout(repeat,360);
  };
  function finishManualUpgrade(pointer){
    if(manualUpgradePointer.current!=null&&(pointer===undefined||pointer===manualUpgradePointer.current)){
      manualUpgradePointer.current=null;
      manualUpgradeUntil.current=performance.now()+MANUAL_UPGRADE_GRACE_MS;
    }
    stopUpgradeHold(pointer);
  }
  const releaseUpgrade=event=>finishManualUpgrade(event.pointerId);
  const pressUpgrade=(event,id)=>{
    manualUpgradeUntil.current=performance.now()+MANUAL_UPGRADE_GRACE_MS;
    if(event.detail>0&&suppressHoldClick.current){suppressHoldClick.current=false;return;}
    if(buyUpgrade(id)){
      if(aiMode)autoTick.current?.(engineRef.current);
      safeSave();
    }
  };
  useEffect(()=>{
    const release=event=>finishManualUpgrade(event.pointerId);
    const cancel=()=>finishManualUpgrade();
    const visibility=()=>{if(document.hidden)cancel();};
    window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
    window.addEventListener('blur',cancel);window.addEventListener('pagehide',cancel);
    document.addEventListener('visibilitychange',visibility);
    return ()=>{
      window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);
      window.removeEventListener('blur',cancel);window.removeEventListener('pagehide',cancel);
      document.removeEventListener('visibilitychange',visibility);
      clearTimeout(upgradeHold.current?.timer);upgradeHold.current=null;
    };
  },[]);
  useEffect(()=>{
    if(!started||gameOver||manualPause||menuOpen||fleetGuide||exitOpen||detailOpen||rewardOptions||upgradeOrderOpen||settingsOpen)finishManualUpgrade();
  },[started,gameOver,manualPause,menuOpen,fleetGuide,exitOpen,detailOpen,rewardOptions,upgradeOrderOpen,settingsOpen]);

  const canAutoUpgrade=(engine)=>Boolean(engine?.running&&!engine.state.gameOver&&!engine.state.paused&&
    !engine.planning&&!engine.rewardOptions&&!manualPause&&!menuOpen&&!fleetGuide&&!exitOpen&&!detailOpen&&
    !upgradeOrderOpen&&!settingsOpen&&!restartOpen&&!appBackground.current&&
    !guideReading.current&&!guideAction.current&&(!guided||guideSkipped.current)&&!document.hidden);
  autoTick.current=engine=>{
    if(!autoUpgradeOn||!canAutoUpgrade(engine))return;
    if(aiMode){
      if(aiObservation.current?.engine!==engine||aiObservation.current?.profile!==upgradeSettings.profile){
        aiObservation.current={engine,profile:upgradeSettings.profile,data:freshAiUpgradeObservation()};
      }
      const signal=observeAiUpgradeBattle(engine,aiObservation.current.data,upgradeSettings.profile);
      const decide=()=>decideAiUpgrade({shop:engine.getShop(),gold:engine.gold,profile:upgradeSettings.profile,signal,sharedEmergency:upgradeSettings.sharedEmergency});
      let decision=decide();
      if(!isManualUpgradeActive(manualUpgradePointer.current,manualUpgradeUntil.current,performance.now())&&
         decision.item&&engine.buyUpgrade(decision.item.id)){
        decision=decide();
      }
      setAiTarget(decision.target?.id??null);
      return;
    }
    const decision=upgradePlanDecision(upgradeOrder,engine.getShop(),engine.gold);
    if(decision.kind==='buy')engine.buyUpgrade(decision.item.id);
  };
  useEffect(()=>{
    if(!aiMode||!started||gameOver){aiObservation.current=null;setAiTarget(null);}
  },[aiMode,started,gameOver]);
  // Keep the HUD at its existing update rate; high battle speed only advances auto purchases.
  useEffect(()=>{
    if(!started||!autoUpgradeOn)return;
    return startAutoUpgradeClock(autoClock.current,
      ()=>engineRef.current?.speed,
      ()=>autoTick.current?.(engineRef.current)
    );
  },[started,accountId,speed,autoUpgradeOn]);

  useEffect(() => {
    if (!started || !engineRef.current) return;

    const timer = setInterval(() => {
      const engine = engineRef.current;

      if (!engine) return;
      if(arenaPve)setArenaScore(engine.snapshot());
      if(guideReading.current&&!engine.state.paused&&!engine.state.gameOver){engine.pause();engine.planning=false;}
      if(!openGuideRef.current&&!guideReading.current){
        const level=engine.takeFinalThreatWarning();
        if(level){
          setThreatNotice({level,purpleAlive:engine.enemies.some(v=>v.alive&&v.isBoss&&v.colorId==='purple')});
          clearTimeout(threatTimer.current);
          threatTimer.current=setTimeout(()=>setThreatNotice(null),3600);
        }
      }
      if(!openGuideRef.current&&guided&&!guideSkipped.current&&introStage.current===2&&!engine.state.paused&&!engine.state.gameOver){const left=(introUntil.current-engine.state.elapsedTime)/engine.speed;if(left<=0){introStage.current=3;tutorialCurrent.current='';setTutorial('');}else setTutorial('화면을 누른 채 움직여 수동으로 조준해 보세요. · '+Math.ceil(left)+'초');}
      if(introStage.current===4&&engine.state.elapsedTime>=introUntil.current)introStage.current=3;
      if(!engine.state.gameOver&&!engine.state.paused&&!openGuideRef.current){
        const opening=engine.takeOpeningEnemyNotice();
        if(opening){
          setIntroEnemies(opening);
          clearTimeout(introEnemyTimer.current);
          introEnemyTimer.current=setTimeout(()=>setIntroEnemies(null),opening.length>1?4600:3500);
        }
      }
      // The separate daily-dungeon shield hint remains unchanged.
      if(engine.campaignTrial&&!shieldSeen.current&&(engine.shieldEncountered||engine.enemies.some(v=>v.alive&&v.trialArmor>0))){shieldSeen.current=true;engine.shieldHintSeen=true;showTutorial('🛡 보호막 적! 공격 1회마다 보호막 1 감소. 보호막을 없애야 체력이 줄어듭니다.',4500,false);}
      if(!openGuideRef.current&&!engine.state.gameOver&&!engine.state.paused&&introStage.current!==2&&introStage.current!==4&&!guideAction.current&&!tutorialCurrent.current&&tutorialQueue.current.length){const next=tutorialQueue.current.shift();if(next.msg===ONBOARDING[1]&&guided&&!guideSkipped.current)startFirstUpgrade(engine);else showTutorial(next.msg,next.duration,next.interactive);}
      if(guideAction.current==='buyWait'&&!engine.state.gameOver&&!engine.state.paused&&readyForFirstUpgrade(engine))startFirstUpgrade(engine);
      for(const enemy of engine.enemies)if(enemy.isBoss){enemy.bossLabel=regularBossLabel(locale);if(enemy.trialId)enemy.trialLabel=trialBossLabel(locale);}setTime(Math.floor(engine.state.elapsedTime));syncLife(engine);setBossKills(engine.bossKills);if(engine.bossKills>bossSeen.current){const label=engine.campaignWon?'클리어!':null;if(label)setUnlockToast(label);bossSeen.current=engine.bossKills;}
      setKills(engine.state.kills);
      setHp(Math.ceil(engine.player.hp));
      if(engine.lastHitTime>seenHitRef.current){seenHitRef.current=engine.lastHitTime;damageFlashRef.current?.animate?.([{opacity:0.72},{opacity:0}],{duration:320,easing:"ease-out"});}
      setGold(engine.gold);
      syncFleet(engine);
      setShop(engine.getShop());
      setMaxHp(Math.ceil(engine.player.maxHp));
      setWave(1 + Math.floor(engine.state.elapsedTime / 30));
      setRecruitUnlocked(engine.recruitmentUnlocked);const left=engine.bossSummonGaugeSeconds;setBossCountdown(!trialId&&engine.bossSpawnCount<7?Math.max(0,left):null);setBossColor(BOSS_COLOR_ORDER[engine.bossSpawnCount%BOSS_COLOR_ORDER.length]);
      if(engine.rewardOptions){setRewardOptions(engine.rewardOptions);setFleetGuide(false);setGuidePlaying(false);}
      // V43 no persistent collection UI or collection profile writes.
      if(engine.running&&!engine.state.gameOver&&Date.now()-lastSave.current>=30000){lastSave.current=Date.now();safeSave();}
      if (engine.state.gameOver) {
        setRestartOpen(false);
        setManualPause(false);setMenuOpen(false);setUpgradeOrderOpen(false);setSettingsOpen(false);battleMenuGuide.current=false;setFleetGuide(false);setGuidePlaying(false);cancelDiscard();cancelMerge();setRewardOptions(null);setExitOpen(false);setDetailOpen(false);
        if(!resultRecorded.current&&arenaPve){
          resultRecorded.current=true;
          const score={...engine.snapshot(),actions:engine.controls};
          setResult(score);arenaPve.onResult?.(score);
        }else if(!resultRecorded.current){
          resultRecorded.current=true;
          const trial=Boolean(engine.campaignTrial), progress=trial?engine.trialProgress:null;
          const won=engine.campaignWon, elapsed=Math.floor(engine.state.elapsedTime);
          if(!engine.betaUsed&&!trial)profileBest.current=Math.max(profileBest.current,engine.state.score);
          const patch={
            ...(!trial?{best:profileBest.current}:{}),
            finishedRun:{id:engine.runId,shards:0},
            campaignRun:{id:engine.runId,stage:engine.campaignStage,trialId:engine.campaignTrial,won,
              kills:trial?0:engine.state.kills,bosses:trial?0:engine.bossKills,bestHitDamage:engine.bestHitDamage,
              seconds:elapsed,
              modules:trial?[]:[...engine.moduleSeen],combos:trial?[]:[...engine.comboSeen],growthRun:trial?null:engine.growthRun}
          };
          const receipt=!engine.betaUsed&&(!trial||won||!engine.campaign.betaV76)?onProfile?.(patch):null;
          setResult({won,stage:engine.campaignStage,firstResearchClear:Boolean(receipt?.replayTutorial)||Boolean(onProfile&&!engine.campaign.betaV76&&isFirstDailyDungeonClear(engine.campaign,patch.campaignRun))||isFirstResearchStageClear(engine.campaign,engine.campaignStage,won,trial)||Boolean(onProfile&&isFirstSkillResearchStageClear(engine.campaign,engine.campaignStage,won,trial)),trialProgress:progress,
            stageDrawRewards:receipt?.stageDrawRewards,trialFailure:progress?.failure||(engine.player.hp<=0?'destroyed':'incomplete'),dungeonRewarded:Boolean(receipt?.dungeonRewarded),dungeonReward:receipt?.dungeonReward});
          onClear?.();

        }
            setStatus(engine.campaignWon?"CLEAR":"GAME OVER");
        setGameOver(true);
        setStarted(false);
        startLockRef.current = false;
      }
    }, 100);

    return () => clearInterval(timer);
  }, [started,accountId]);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
      // React StrictMode replays effects in development. Allow a fresh engine.
      startLockRef.current = false;
    };
  }, []);

  const amount=value=>displayAmount(value,locale);
  const exact=value=>walletAmount(value,locale).exact;

  const trialInfo=dungeonInfo(trialId);
  const showStageResult=gameOver&&result&&!arenaPve;
  const shownTime=arenaPve?Math.ceil(arenaScore?.seconds??PVE_TEST_RULES.seconds):time;
  const canAutoSummonHere=!trialId||trialInfo?.kind===0||trialInfo?.kind===1;
  const bossAutoOn=canAutoSummonHere&&Boolean(engineRef.current?.autoBossSummon);
  const trialProgress=trialInfo&&engineRef.current?.trialProgress;
  const trialArmor=trialInfo?engineRef.current?.enemies.find(enemy=>enemy.alive&&enemy.trialId===trialId&&enemy.trialArmor>0)?.trialArmor:0;
  const upgradeCap=Math.max(10,...shop.map(item=>item.battleMax??item.max));
  const capLabel=translate('강화 상한 Lv.{0}',locale).replace(/\s*[^\s]+\s*\{0\}.*$/,'').trim()||'MAX';
  const upgradeControlsUnavailable=!started||gameOver||guideReading.current||!!(manualPause||fleetGuide||menuOpen||rewardOptions||exitOpen||detailOpen);
  return localizeTree(
    <main data-dungeon-kind={trialInfo?.kind} ref={screenRef} onPointerDown={unlockMusic} className={`tower-screen sr100-battle sr122-thumb-fan sr139-metallic-hud ${started ? "tower-active" : ""}`}>
      <div ref={damageFlashRef} className="tower-damage-flash" aria-hidden="true"/>
      {started&&!entrance&&!gameOver&&!trialId&&skillPractice&&!manualPause&&!menuOpen&&!fleetGuide&&!exitOpen&&!detailOpen&&!rewardOptions&&
        <aside className="sr185-skill-training" role="status" data-skill-practice={skillPractice}>{firstSkillBattleCopy(locale,skillPractice,skillPracticeTarget.current)}{skillPractice==='cast'&&<small data-skill-hold-hint>{firstSkillHoldCopy(locale)}</small>}</aside>}
      <div className="tower-shell" data-stage-result={showStageResult?true:undefined} inert={entrance||showStageResult?true:undefined}>
        <header className="tower-top" data-tutorial-reading={guideReading.current||undefined} lang={locale}>
          {trialInfo&&<div className="sr93-dungeon-line"><DungeonIdentityV51 info={trialInfo} size={20}/></div>}
          {screenHint && <div className="screen-hint" role="status">{screenHint}<button onClick={()=>setScreenHint("")}>×</button></div>}
          {started&&trialProgress&&<DungeonCombatHudV64 progress={trialProgress} armor={trialArmor} locale={locale}/>}
          <div className="tower-vitals sr93-vitals"><div className="sr93-hp-time"><div className="tower-hp" role="meter" aria-label="체력" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={hp}><div style={{width:`${Math.max(0,Math.min(100,hp/maxHp*100))}%`}}/><span className="v52-hp-value" title={exact(hp)+"/"+exact(maxHp)}>♥ {amount(hp)}/{amount(maxHp)} <small>+{amount(engineRef.current?.healRate)}/s</small></span></div>{!trialInfo&&!gameOver&&<div className="sr-battle-clock-line"><time>{String(Math.floor(shownTime/60)).padStart(2,"0")}:{String(shownTime%60).padStart(2,"0")}</time><span className="sr-battle-stage-label" aria-label={`${translate('스테이지',locale)} ${chapterStageLabel(stageNumber)}`}>{arenaPve?"PvE":<>STAGE {chapterStageLabel(stageNumber)}</>}</span></div>}</div><div className="tower-speed" role="group" aria-label={locale==='ko'?'전투 메뉴':'Battle controls'}><button className="sr32-pause-compact" type="button" onClick={togglePause} aria-label={manualPause?'전투 계속하기':'일시정지'} aria-pressed={manualPause} disabled={!started||fleetGuide||menuOpen||Boolean(rewardOptions||exitOpen||detailOpen)}>{manualPause?'▶':'Ⅱ'}</button>{guideVisible('buff')&&<button type="button" className="v51-buff-toggle v52-stats-toggle v56-hud-cell" data-onboarding-focus={tutorial===ONBOARDING[4]||undefined} data-boss-guide={guided&&!guideSkipped.current&&(guideAction.current==='stats'||(guideReading.current&&tutorial.includes("전투 통계")))?"true":undefined} onClick={openStats} disabled={!started||!!(fleetGuide||menuOpen||rewardOptions||exitOpen||detailOpen||manualPause)} aria-label="전투 통계"><span>전투 통계</span></button>}</div>            <button type="button" className="tower-pause-button sr89-top-button sr93-menu-button" onClick={openMenu} disabled={!started||fleetGuide||Boolean(rewardOptions||exitOpen||detailOpen)} aria-label="메뉴">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h14"/></svg>
            </button>
          </div>
          {<div className="tower-life compact-life v56-status-grid sr72-battle-controls" style={{display:"grid",gridTemplateColumns:`${guideVisible('boss')?'minmax(0,1fr) ':''}minmax(0,1fr) minmax(0,1.5fr) minmax(0,.83fr)`,gap:4,padding:4,alignItems:"stretch",background:"transparent",border:0}}><style>{` .v56-status-grid > .v56-hud-cell{box-sizing:border-box;min-width:0;width:100%;min-height:31px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:2px 2px;border:1px solid #52647d;border-radius:6px;background:#192538;color:#b9c9df;font-size:10px;line-height:1.1;white-space:nowrap;font-weight:700} .v56-status-grid > .v56-hud-cell > b{font-size:12px;font-weight:900;color:#edf4ff;line-height:1.15} .v56-status-grid > strong.v56-hud-cell > b{color:#d7b7ff} .v56-status-grid > b.v56-hud-cell > b{color:#ffe1a0} .v56-status-grid > button.v43-toggle[aria-pressed=true]{background:#51213f;border-color:#eb70ac;color:#ffd0e8;box-shadow:inset 0 0 10px #db528b30,0 0 7px #db528b35} .v56-status-grid > button.v43-toggle[aria-pressed=true] > b{color:#ff9dcc} .v56-status-grid > button.v43-toggle[aria-pressed=false]{background:#292330;border-color:#695568;color:#ba9eb1;box-shadow:none} .v56-status-grid > button.v43-toggle[aria-pressed=false] > b{color:#a78b9f} .v56-status-grid > button.v56-hud-cell:active{transform:scale(.96)} .v56-status-grid > .v56-hud-cell small{font-size:8px} .v56-status-grid > button.v58-auto-summon[aria-pressed=true]{background:#183c35;border-color:#5ee2ae;color:#baf8db;box-shadow:0 0 7px #5ee2ae35}.v56-status-grid > button.v58-auto-summon[aria-pressed=true]>b{color:#7df4bd}.v56-status-grid > button.v58-auto-summon[aria-pressed=false]{background:#25322f;border-color:#52665c;color:#9cb9ab}.v56-status-grid > button.v58-auto-summon[aria-pressed=false]>b{color:#9cb9ab}.v56-status-grid > button:disabled{opacity:.65}`}</style>{guideVisible('boss')&&<button className="v43-toggle v56-hud-cell" data-boss-guide={guideAction.current==='boss'?'true':undefined} aria-pressed={!!engineRef.current?.bossPriority} onClick={()=>{const e=engineRef.current;if(e&&!guideReading.current){e.bossPriority=guideAction.current==='boss'?true:!e.bossPriority;if(!tutorialPreview&&guideAction.current!=='boss')writeBossPriorityPreference(e.bossPriority);syncLife(e);if(guideAction.current==='boss')finishGuide();safeSave();}}}>{engineRef.current?.bossPriority&&<HudOrbitLight ink="#ff575e"/>}<span>보스 우선</span><b>{engineRef.current?.bossPriority?"ON":"OFF"}</b></button>}<button type="button" className="v43-toggle v56-hud-cell v58-auto-summon" data-onboarding-focus={tutorial===AUTO_SUMMON_INTRO||undefined} aria-pressed={bossAutoOn} aria-label="보스 자동 소환" disabled={!canAutoSummonHere||!started||gameOver} onClick={()=>{const e=engineRef.current;if(e&&canAutoSummonHere){e.autoBossSummon=tutorialPreview?!e.autoBossSummon:writeBossAutoPreference(!e.autoBossSummon);syncLife(e);safeSave();}}}>{bossAutoOn&&<HudOrbitLight ink="#43aaff"/>}<span>보스 자동 소환</span><b>{bossAutoOn?'ON':'OFF'}</b></button><div className="sr72-auto-upgrade-group" data-onboarding-focus={tutorial===AUTO_UPGRADE_INTRO||undefined} data-auto-on={autoUpgradeOn} data-upgrade-mode={upgradeSettings.mode} role="group" aria-label={upgradeCopy.settings}>
  <button type="button" className="sr72-auto-upgrade-toggle" aria-label={upgradeCopy.modeLabel+' · '+upgradeCopy.status} aria-pressed={autoUpgradeOn} disabled={upgradeControlsUnavailable}
    onClick={()=>saveUpgradeSettings({...upgradeSettings,mode:nextUpgradeMode(upgradeSettings.mode)})}>
    <span className="sr-upgrade-dial-copy"><span>{locale==='ko'&& !autoUpgradeOn?'자동 강화':upgradeCopy.modeLabel} <b>{upgradeCopy.status}</b></span>
    {autoUpgradeOn&&<small>{aiMode?upgradeCopy.profiles[AI_PROFILES.indexOf(upgradeSettings.profile)]:(locale==='ko'?'강화 순서':upgradeCopy.order)}</small>}</span>
  </button>
  <button type="button" className="sr72-auto-upgrade-settings" aria-haspopup="dialog" aria-expanded={upgradeOrderOpen} aria-label={!autoUpgradeOn?upgradeCopy.settings:aiMode?upgradeCopy.styles:(locale==='ko'?'순서 설정':upgradeCopy.order)} disabled={upgradeControlsUnavailable} onClick={openBattleUpgradeOrder}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3.5h6l.8 2.8 2 .9 2.7-1 2 3.5-2 2.1v2.4l2 2-2 3.4-2.8-1-2 .9L15 22H9l-.7-2.5-2-.9-2.8 1-2-3.4 2-2v-2.4l-2-2.1 2-3.5 2.7 1 2-.9z"/><circle cx="12" cy="12.5" r="3"/></svg></button>
  {autoUpgradeOn&&<HudOrbitLight ink={aiMode?"#d6a1fe":"#45dd97"}/>}
</div><div className="sr121-speed-block"><button type="button" className="sr100-speed-cycle" aria-label={translate('게임 배속',locale)+' ×'+speed} disabled={!started||gameOver||manualPause||fleetGuide||menuOpen||life.speeds.length<2||Boolean(rewardOptions||exitOpen||detailOpen)} onClick={changeSpeed}><span>×{speed.toLocaleString(locale)}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6a4.7 4.7 0 0 1 8.2-1L13 6.5m0 0V3m0 3.5H9.5M12.5 10a4.7 4.7 0 0 1-8.2 1L3 9.5m0 0V13m0-3.5h3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2"/></svg></button></div></div>}

          {started && abilities.length > 0 && <div className="v61-left-hud sr175-ability-anchor"><aside className="fleet-ability-hud" aria-label="활성 부하 특수능력"><button type="button" className="ability-hud-toggle" aria-expanded={abilitiesExpanded} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setAbilitiesExpanded(value=>!value);}}><span>특수 능력 {abilities.length}개 {abilitiesExpanded?'접기':'보기'}</span></button>{abilitiesExpanded&&<div className="ability-hud-list">{abilities.map(a=><div key={a.id+':'+a.slot} style={{color:a.id==='black'?'#c4c7e3':COLORS[a.id]?.hex||'#ffd66b'}}><span className="ability-dot">●</span> {a.label}</div>)}</div>}</aside></div>}
        </header>
        <div ref={arenaRef} className="tower-arena">
        {arenaPve&&started&&arenaScore&&<section className="sr207-pve-ring-status" aria-label={regularBossLabel(locale)}>
          <div className="sr208-pve-ring-label">
            <strong>{regularBossLabel(locale)} {arenaScore.cleared+1}</strong>
            <b>{amount(arenaScore.hp)} / {amount(arenaScore.maxHp)}</b>
            <span>{(100*arenaScore.hp/arenaScore.maxHp).toLocaleString(locale,{maximumFractionDigits:1})}%</span>
          </div>
          <div className="sr208-pve-ring-fill" role="meter" aria-label={regularBossLabel(locale)}
               aria-valuemin={0} aria-valuemax={arenaScore.maxHp} aria-valuenow={arenaScore.hp}>
            <i style={{width:100*arenaScore.hp/arenaScore.maxHp+'%'}}/>
          </div>
        </section>}
          {started&&introEnemies&&!gameOver&&!menuOpen&&!fleetGuide&&!exitOpen&&
            <aside className="sr-opening-enemy-notice" role="status" data-opening-enemy-notice={introEnemies.join(' ')}>
              {introEnemies.map(kind=>{const [name,line]=guideEnemyEntry(locale,kind);return <div key={kind}><strong>{name}</strong><span>{line}</span></div>;})}
            </aside>}
          {threatNotice&&!gameOver&&<><span className="sr90-threat-tint" aria-hidden="true"/><div className="sr90-threat-warning" role="status">{finalThreatWarning(locale,threatNotice.level,threatNotice.purpleAlive)}</div></>}
          {started&&guided&&!guideRunUsed&&!guideSkipped.current&&<button type="button" className="sr155-tutorial-end" data-reading={guideReading.current||undefined} onClick={askTutorialEnd}>튜토리얼 종료</button>}{started&&tutorial&&<div className="v42-tutorial sr60-tutorial" role={guideReading.current?'button':'status'} tabIndex={guideReading.current?0:undefined} onClick={guideReading.current?acknowledgeTutorial:undefined} onKeyDown={ev=>{if(guideReading.current&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();acknowledgeTutorial();}}} style={{pointerEvents:guideReading.current?'auto':'none',cursor:guideReading.current?'pointer':'default',touchAction:'manipulation',fontSize:17,fontWeight:800,lineHeight:1.5,background:'#07111dee',whiteSpace:'pre-line',wordBreak:'keep-all',overflowWrap:'break-word',textWrap:'pretty',maxHeight:'none',overflow:'visible'}}><div className="sr60-tutorial-body">{(()=>{const message=tutorial;if(locale!=='ko')return translate(message,locale);const lines=message.replace(/([.!?])\s+/g,'$1\n').replace('다음 목표: ','다음 목표:\n');const keywords=/(잘하셨습니다!|화면을 누른 채 움직여|화면을 누른 채 움직이면|수동으로 조준|자동으로 적을 공격|골드를 모아|‘보스 우선’ 버튼|보스 우선 공격|즉시 소환 버튼|하단 강화 버튼|강화 한 번|모듈 획득|최대 3개|체력과 제한 시간|공격 1회마다 보호막 1 감소|보호막을 없애야|전투 통계|골드를 얻습니다)/g;return lines.split(keywords).map((part,i)=>i%2?<span key={i} style={{color:'#ffdf82',fontWeight:800}}>{part}</span>:part);})()}</div>{guideReading.current&&<span className="sr60-tutorial-next">화면 어디든 터치하여 계속</span>}</div>}
          {false&&started&&guideAction.current==='summon'&&<div role="button" aria-label="화면 아무 곳이나 터치하여 즉시 소환하고 계속하기" onClick={quickBoss} style={{position:'fixed',inset:0,zIndex:9000,background:'transparent',touchAction:'manipulation'}}/>}{started&&lockToast&&<div className="v37-lock-toast" role="status">{lockToast}</div>}


          {started&&unlockToast&&<div className="boss-unlock-toast" role="status">✦ {unlockToast}</div>}
          {started&&lifeEvent&&<EquipmentUnlockToast key={lifeEvent.id??lifeEvent.relics[0].id} event={lifeEvent} locale={locale}/>}
          <canvas ref={canvasRef} width={GAME_CONFIG.width} height={GAME_CONFIG.height} onPointerDown={beginAim} onPointerMove={moveAim} onPointerUp={releaseAim} onPointerCancel={releaseAim} onLostPointerCapture={releaseAim} style={{touchAction:'none'}} aria-label="전투 화면: 화면을 누르고 움직여 수동 조준" />

          {!started && !showStageResult && (
            <div className={trialInfo?"sr51-dungeon-result-layer":undefined} style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              background: "rgba(8,11,24,0.82)"
            }}>
              {!entrance&&<>
                <h2 style={{color:"#8cecff",letterSpacing:"3px"}}>READY TO FIGHT?</h2>
                <button type="button" onClick={startGame} style={{marginTop:15,background:'#8cecff',color:'#080b18',border:'none',borderRadius:10,padding:'14px 32px',fontSize:16,fontWeight:'bold',cursor:'pointer'}}>START GAME</button>
              </>}
            </div>
          )}
        </div>
        {!gameOver&&<div ref={battleDockRef} className={`fleet-controls ${controlsCollapsed?"fleet-controls-collapsed":""} ${controlMode===1?"v54-mid":controlMode===2?"v54-mini":""}`}>

          <div className="sr122-fan-deck">
          <div className="sr89-battle-dock" data-skills={started&&!gameOver||undefined}>
            <div className="sr122-funds">
            <div className="sr89-cap" aria-label={translate('강화 상한 Lv.{0}',locale).replace('{0}',upgradeCap)}>
              <span>{capLabel}</span><strong>Lv.{upgradeCap}</strong>
            </div>
            <div className="sr89-gold"><span><CurrencyIcon kind="gold"/> GOLD</span><strong title={exact(gold)}>{amount(gold)}</strong><small>+{amount(engineRef.current?.goldRate)}/s</small></div>
            </div>
          {started&&!trialId&&guideVisible('summon')&&bossCountdown!==null&&!exitOpen&&(()=>{
            const e=engineRef.current,color=BOSS_COLORS[bossColor]?.hex||BOSS_COLORS.red.hex;
            const ratio=1-Math.max(0,Math.min(1,bossCountdown/(e?.bossSpawnCount?BOSS_INTERVAL:FIRST_BOSS_TIME)));
            const summonGuide=guideAction.current==='summon';
            const bossLesson=tutorial===ONBOARDING[2]||tutorial===ONBOARDING[3];
            // Show the real ready-state art while the tutorial pauses gameplay for reading.
            const bossPreview=guideReading.current&&bossLesson;
            return <button type="button" className="sr32-boss-ring" data-next-boss={bossColor}
              data-ready={Boolean(e?.canQuickBoss)} data-boss-preview={bossPreview||undefined}
              data-onboarding-focus={bossLesson||introStage.current===4||undefined}
              style={{color}} title={BOSS_COLORS[bossColor]?.name+' 보스 즉시 소환'}
              aria-label={BOSS_COLORS[bossColor]?.name+' 보스 즉시 소환 · '+Math.ceil(bossCountdown)+'초'}
              disabled={manualPause||!!(menuOpen||fleetGuide||detailOpen)||(!e?.canQuickBoss&&!summonGuide)}
              data-summon-guide={summonGuide||undefined} onClick={quickBoss}>
              <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="none" stroke={color} strokeOpacity=".28" strokeWidth="2.5"/><circle cx="24" cy="24" r="21" fill="none" stroke={color} strokeWidth="2.5" pathLength="100" strokeDasharray={(100*ratio)+' 100'} transform="rotate(-90 24 24)"/><polygon points="24,7 33,12 33,22 24,27 15,22 15,12" fill="#22273c" stroke={color}/><path d="M26 10L19 18H24L22 24L29 16H24Z" fill={color}/><text x="24" y="36" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#e4d9e9">즉시 소환</text></svg>
            </button>;
          })()}
          {started&&<SkillPanelV88 engine={engineRef.current} locale={locale} practice={skillPractice} practiceSkill={skillPracticeTarget.current}
            onActivate={id=>{
              if(skillPractice!=='cast'||id!==skillPracticeTarget.current)return;
              const e=engineRef.current;if(!e)return;
              e.skillPracticeBlocksAuto=false;
              if(e.autoSkills){skillPracticeUsed.current=true;setSkillPractice(null);onProfile?.({completedSkillPractice:true});}
              else setSkillPractice('auto');
            }}
            onAutoToggle={on=>{
              const finish=skillPractice==='auto'&&on;
              if(finish){skillPracticeUsed.current=true;setSkillPractice(null);}
              onProfile?.({autoSkillsEnabled:on,...(finish?{completedSkillPractice:true}:{})});
            }} disabled={upgradeControlsUnavailable||Boolean(guided&&!guideRunUsed&&!guideSkipped.current)}/>}
          </div>
          {controlsCollapsed&&<div className="v48-compact-upgrades" data-tutorial-upgrades={guided&&!guideRunUsed&&!guideSkipped.current||undefined} data-onboarding-focus={(guideAction.current==='buy'&&tutorial===ONBOARDING[1])||undefined} role="group" aria-label={started?"빠른 강화":undefined}><span className="sr144-upgrade-edge" aria-hidden="true" style={upgradeArchStyle('attackSpeed')}/>{started&&<><BattleUpgradeArch/><style>{`
@keyframes upgrade-guide-orbit{to{transform:rotate(360deg)}}
.v48-compact-orb[data-guide=true]::after{content:'';position:absolute;inset:-4px;border:2px solid #ffdf82;border-right-color:transparent;border-bottom-color:#ffbd5260;border-radius:50%;box-shadow:0 0 7px #ffce65a0;pointer-events:none;animation:upgrade-guide-orbit 1.1s linear infinite;z-index:2}
@media(prefers-reduced-motion:reduce){.v48-compact-orb[data-guide=true]::after{animation:none;border-color:#ffdf82}}
`}</style>{manualShop.map(item=><button type="button" key={item.id} className="v48-compact-button" style={upgradeArchStyle(item.id)} data-upgrade-node={item.id} aria-label={item.name+' Lv.'+item.level+' '+upgradeBreakdown(item,locale)+' · '+item.level+'/'+item.max+' · 터치 강화'+(aiMode&&aiTarget===item.id?(locale==='ko'?' · 자동 강화 목표':' · AI upgrade target'):'')} data-locked={item.locked?'true':undefined} data-capped={item.capped?'true':undefined} disabled={!started||guideReading.current||guideAction.current==='buyWait'||manualPause||item.locked||item.capped||gold<item.cost||!!(fleetGuide||menuOpen||detailOpen||exitOpen||rewardOptions)} onContextMenu={ev=>ev.preventDefault()} onPointerDown={event=>holdUpgrade(event,item.id)} onPointerUp={releaseUpgrade} onPointerCancel={releaseUpgrade} onPointerLeave={releaseUpgrade} onClick={event=>pressUpgrade(event,item.id)}><span className="v48-compact-orb" data-auto={aiMode&&aiTarget===item.id&&!item.capped&&!item.locked&&!gameOver||undefined} data-guide={guided&&!guideRunUsed&&!guideSkipped.current&&guideAction.current==='buy'&&!item.locked&&!item.capped&&Number.isFinite(item.cost)&&gold>=item.cost&&!(fleetGuide||menuOpen||detailOpen||exitOpen||rewardOptions)?'true':undefined} data-affordable={!item.locked&&!item.capped&&gold>=item.cost?'true':'false'} ref={node=>{if(node&&item.pulse&&node.dataset.lastPulse!==String(item.pulse)){node.dataset.lastPulse=String(item.pulse);node.animate?.([{transform:'scale(1)'},{transform:'scale(1.2)',offset:.45},{transform:'scale(1)'}],{duration:200,easing:'ease-out'});}}}><UpgradeArchFace id={item.id}/>{item.locked&&<span className="v48-lock">🔒</span>}<span className="sr114-upgrade-badge" data-research-split={!item.capped&&item.researchLevel>0||undefined} aria-hidden="true" title={upgradeBreakdown(item,locale)}>{item.capped?'MAX':item.researchLevel>0?`(${item.researchLevel}+${item.battleLevel})`:'L'+item.level.toLocaleString(locale)}</span></span><span className="v48-compact-name">{locale==='ko'?COMPACT_UPGRADE_NAMES_KO[item.id]:SHORT_UPGRADE_NAMES[item.id]}</span><small className="v54-upgrade-value" title={item.exactValue===undefined?String(item.value):exact(item.exactValue)}>{item.value}</small>{controlMode===1&&!item.capped&&<small><span style={{color:'#ffdc73'}}>◆</span><span style={{color:gold<item.cost?'#ff626b':'#ffdc73'}} title={exact(item.cost)}>{amount(item.cost)}</span></small>}</button>)}</>}</div>}
          </div>
          <div id="fleet-controls-panels" className="fleet-controls-panels" hidden={controlsCollapsed}>
        <section data-onboarding-focus={(guideAction.current==='buy'&&tutorial===ONBOARDING[1])||undefined} className={`command-dock ${recruitUnlocked?"":"early-upgrades"}`} aria-label="실시간 강화">
          <div className="command-caption"><strong>강화</strong></div>
          <div className="v39-console">
            <img className="v39-art" src="/upgrade-cockpit.svg" alt="" draggable="false"/>
            {manualShop.map((item,i,arr)=>{const split=Math.ceil(arr.length/2),left=i<split,n=left?split:arr.length-split,j=left?split-1-i:i-split,f=n>1?j/(n-1):.5;const selected=(manualShop.find(v=>v.id===upgradeChoice)||arr[0])?.id===item.id;return <button key={item.id} className="v39-orb" ref={node=>{if(node&&item.pulse&&node.dataset.lastPulse!==String(item.pulse)){node.dataset.lastPulse=String(item.pulse);node.animate?.([{transform:"translate(-50%,-50%) scale(1)"},{transform:"translate(-50%,-50%) scale(1.2)",offset:.45},{transform:"translate(-50%,-50%) scale(1)"}],{duration:200,easing:"ease-out"});}}} onContextMenu={ev=>ev.preventDefault()} style={{left:(50+(left?-1:1)*(24+20*f))+'%',top:(14+68*f)+'%'}} aria-label={`${item.name} Lv.${item.level} ${upgradeBreakdown(item,locale)}`} data-locked={item.locked?'true':undefined} aria-pressed={selected} disabled={!started||fleetGuide} onClick={()=>setUpgradeChoice(item.id)}><span className="v43-orb-icon"><UpgradeGlyph id={item.id}/></span><span key={item.pulse} className="v44-pulse-ring" aria-hidden="true"/><small className="v41-orb-level" data-max={item.capped?'true':undefined}>{item.capped?'Lv.'+item.max+' MAX':item.level}</small></button>;})}
            {(()=>{const item=manualShop.find(v=>v.id===upgradeChoice)||manualShop[0];return item&&<div className="v39-content"><div className="v39-main-icon"><UpgradeGlyph id={item.id}/></div><strong>{item.name} 강화</strong><div className="v39-divider"/><span>Lv. {item.level} <em>→ Lv. {item.capped?item.level:item.level+1}</em></span><small className="sr114-upgrade-detail-source">{upgradeBreakdown(item,locale)}</small><span><span title={item.exactValue===undefined?undefined:exact(item.exactValue)}>{item.value}</span> <em title={item.exactNext===undefined?undefined:exact(item.capped?item.exactValue:item.exactNext)}>→ {item.capped?item.value:item.next}</em></span><button className="v39-buy" disabled={!started||fleetGuide||item.locked||item.capped} onPointerDown={event=>holdUpgrade(event,item.id)} onPointerUp={releaseUpgrade} onPointerCancel={releaseUpgrade} onPointerLeave={releaseUpgrade} onClick={event=>pressUpgrade(event,item.id)}>{item.locked?'🔒 유물 해금':item.capped?'Lv.'+item.max+' MAX':<><span style={{color:'#ffdc73'}}>◆</span> <span style={{color:gold<item.cost?'#ff626b':'#ffdc73'}} title={exact(item.cost)}>{amount(item.cost)}</span> <b>강화</b></>}</button></div>;})()}
          </div>
        </section>
          </div>

        </div>}
      </div>
      {started&&manualPause&&!gameOver&&!fleetGuide&&!menuOpen&&!exitOpen&&!rewardOptions&&!detailOpen&&<button type="button" className="v52-pause-screen" aria-label="화면 아무 곳이나 터치하여 계속하기" onPointerDown={ev=>ev.stopPropagation()} onPointerUp={ev=>ev.stopPropagation()} onClick={ev=>{ev.stopPropagation();togglePause();}}><span className="v52-pause-icon">Ⅱ</span><strong>일시정지</strong><small>{trialInfo?dungeonCombatText('unpaused',locale):'화면 아무 곳이나 터치하여 계속하기'}</small></button>}
      {exitOpen?<div key="battle-exit-confirmation" className="v20-overlay" {...backdropDismiss(closeExit)}>
        <div className="v20-modal sr93-battle-menu" data-exit-confirm="true" role="dialog" aria-modal="true"
          aria-label={arenaPve?"아레나 나가기":trialId?"던전 나가기":"메인 메뉴로 이동"}>
          <h2>{arenaPve?"아레나를 나가시겠습니까?":trialId?"던전을 나가시겠습니까?":"메인 메뉴로 이동하시겠습니까?"}</h2>
          <p className="sr93-exit-message">{arenaPve?(arenaPve.practice?"이 연습 전투는 티켓을 쓰지 않습니다.":"정식 PvE에서 전투 중 나가면 즉시 포기 처리되고 티켓 1장이 소모됩니다."):trialId?"던전 도전을 종료합니다. 보상 횟수는 유지됩니다.":"전투 진행은 종료됩니다. 획득 부하와 성장 기록은 유지됩니다."}{screenHint&&<span role="status">{screenHint}</span>}</p>
          <button type="button" className="sr77-main-menu-return" disabled={savingExit} onClick={confirmExit}>{savingExit?'저장 중…':arenaPve?'나가기':trialId?'던전 나가기':'메인 메뉴 가기'}</button>
          <button type="button" className="sr93-exit-cancel" disabled={savingExit} onClick={closeExit}>취소</button>
        </div>
      </div>:menuOpen&&!restartOpen&&!settingsOpen&&!upgradeOrderOpen&&!betaAchievementsOpen&&started&&
        <div key="battle-options-menu" className="v20-overlay" {...backdropDismiss(closeMenu)}>
          <div className="v20-modal sr93-battle-menu" role="dialog" aria-modal="true" aria-label="메뉴">
            <h2>메뉴</h2>
            {trialInfo&&<p className="sr93-battle-menu-slot">{dungeonCombatText('unpaused',locale)}</p>}
            <button className="sr93-battle-menu-slot" type="button" onClick={closeMenu}>▶ 게임 계속하기</button>
            {!!trialId&&<button className="sr93-battle-menu-slot" type="button" onClick={()=>setUpgradeOrderOpen(true)}>강화 순서 설정</button>}
            <button className="sr93-battle-menu-slot" type="button" onClick={openMenuGuide}>게임 가이드</button>
            {!trialId&&!arenaPve&&<button className="sr93-battle-menu-slot" type="button" onClick={()=>{setRestartError('');setRestartOpen(true);}}>스테이지 재시작</button>}
            {betaMode&&<button className="sr93-battle-menu-slot" type="button" onClick={()=>setBetaAchievementsOpen(true)}>🏆 베타 업적 · ✦ {amount(betaProfile.starShards)}</button>}
            <button className="sr93-battle-menu-slot" type="button" onClick={()=>setSettingsOpen(true)}>⚙ 설정</button>
            <button type="button" className="sr77-main-menu-return" onClick={requestExit}>{arenaPve?"나가기":"메인 메뉴"}</button>
          </div>
        </div>}

      {restartOpen&&menuOpen&&started&&!trialId&&!exitOpen&&<div className="v20-overlay" {...backdropDismiss(()=>{if(!restartLock.current)setRestartOpen(false);})}>
        <div className="v20-modal sr-battle-restart-dialog" role="dialog" aria-modal="true" aria-labelledby="sr-battle-restart-title" aria-describedby="sr-battle-restart-note">
          <span className="sr-battle-restart-emblem" aria-hidden="true">↻</span>
          <h2 id="sr-battle-restart-title">스테이지 재시작</h2>
          <p id="sr-battle-restart-note">이번 전투의 골드와 강화 레벨만 초기화됩니다.<br/>영구 성장 기록은 그대로 유지됩니다.</p>
          {restartError&&<p role="alert">{restartError}</p>}
          <div className="sr-battle-restart-actions">
            <button type="button" disabled={restartBusy} onClick={()=>setRestartOpen(false)}>취소</button>
            <button type="button" data-action="restart" disabled={restartBusy} onClick={confirmRestart}>{restartBusy?'저장 중…':'재시작'}</button>
          </div>
        </div>
      </div>}
      {betaMode&&betaAchievementsOpen&&menuOpen&&!exitOpen&&<Achievements ids={betaProfile.achievements} levels={betaProfile.achievementLevels} shards={betaProfile.starShards} onToggle={id=>changeBetaAchievements(id)} onUpgrade={id=>changeBetaAchievements(id,true)} onClose={()=>setBetaAchievementsOpen(false)}/>}
      {menuOpen&&upgradeOrderOpen&&!exitOpen&&<UpgradeOrderV62 order={upgradeOrder} onChange={tutorialPreview?()=>{}:saveUpgradeOrder} onClose={trialId?()=>setUpgradeOrderOpen(false):closeMenu} maxLevel={Math.max(10,...shop.map(item=>item.max))} locale={locale}/>}
      {settingsOpen&&<SettingsPanel returnToBattleMenu onBattleMusicPreview={active=>engineRef.current?.setBattleMusicPreviewing(active)} researchNotifications={researchNotifications} locale={locale} onLanguage={onLanguage} audio={audio} onAudio={changeAudio} battleNumberDisplay={battleNumberDisplay} onBattleNumberDisplay={onBattleNumberDisplay} onClose={()=>setSettingsOpen(false)}/>}
      {fleetGuide==='stats'&&started&&!exitOpen&&<BattleStats trial={Boolean(trialId)} stats={engineRef.current?.battleStats} onClose={toggleGuide} onTogglePlay={toggleGuidePlay} playing={!engineRef.current?.state.paused} locale={locale}/>}
      {fleetGuide==='trialHelp'&&started&&!exitOpen&&<div className="v20-overlay" {...backdropDismiss(toggleGuide)}><div className="v20-modal" role="dialog" aria-modal="true" aria-label="시련 안내" style={{maxHeight:'85dvh',overflowY:'auto',textAlign:'left'}}><h2 style={{textAlign:'center'}}>시련 안내</h2><p>시련은 영구 업적을 해금하며 성장한 뒤 도전하는 고난도 콘텐츠입니다. 각 시련은 한 판에 한 번만 도전할 수 있습니다.</p><button type="button" onClick={toggleGuidePlay}>{guidePlaying?"전투 일시정지":"설명 보며 전투 재개"}</button><div style={{display:'grid',gap:7}}>{(life.trials||[]).map(t=><div key={t.id} style={{padding:'8px 10px',border:'1px solid #40526b',borderRadius:8,background:'#172337'}}><strong style={{color:BOSS_COLORS[t.color].hex}}>{t.id}. {t.name}</strong><div style={{fontSize:12,color:'#c6d8ed',marginTop:4}}>마감 {t.deadline/60}분 · 제한 {t.duration}초</div><div style={{fontSize:12,color:'#ffe0a0'}}>HP {amount(t.hp)}{t.armor?' · 보호막 '+t.armor+'회':''}</div><small style={{color:'#b7c8de'}}>{['강력한 공격력','보호막은 공격 1회당 1 감소','초당 최대 체력 1.2% 회복','추가 적 소환','강력한 체력과 보호막'][t.id-1]}</small></div>)}</div><p style={{fontSize:12}}>업적 보너스와 본체 강화, 보스 버프, 부하 조합을 충분히 갖춘 뒤 도전하세요. 실패하거나 도전 기한이 지나면 다음 판에서 다시 도전할 수 있습니다.</p><button onClick={toggleGuide}>닫기</button></div></div>}
      {fleetGuide&&fleetGuide!=='buffs'&&fleetGuide!=='stats'&&fleetGuide!=='trialHelp'&&started&&<GameGuide onClose={toggleGuide} growth={guideGrowth??profile.campaign?.growth} initialTab={fleetGuide==="collection"?"collection":"start"} inGame playing={guidePlaying} onTogglePlay={toggleGuidePlay} locale={locale}/>}

      {!exitOpen&&!rewardOptions&&detailOpen&&fleet[selectedSlot]&&started&&<div className="v20-overlay" {...backdropDismiss(closeUnitDetails)}><div className="v20-modal" role="dialog" aria-modal="true"><h2>{COLORS[fleet[selectedSlot].colorId].name}</h2><p>{fleet[selectedSlot].details}</p><p>같은 능력의 부하를 모아 최대 2단계까지 승급할 수 있습니다.</p><button onClick={closeUnitDetails}>닫기</button></div></div>}
      <FacilityQuickDialog open={tutorialEndOpen&&started&&!gameOver} onClose={cancelTutorialEnd}
        title={translate('튜토리얼을 종료하시겠습니까?',locale)} locale={locale} hideHeaderClose backPriority={75}>
        <div className="sr156-tutorial-confirm">
          <p>전투는 계속됩니다.</p>
          <div><button type="button" onClick={cancelTutorialEnd} autoFocus>취소</button>
            <button type="button" data-tutorial-end-confirm onClick={confirmTutorialEnd}>종료</button></div>
        </div>
      </FacilityQuickDialog>
      {started&&!gameOver&&guideReading.current&&!tutorialEndOpen&&!exitOpen&&!fleetGuide&&!menuOpen&&!detailOpen&&!rewardOptions&&<div className="sr121-tutorial-tap-sheet" role="button" aria-label="화면을 터치하여 튜토리얼 계속" tabIndex={0} style={{position:'fixed',inset:0,zIndex:9000,background:'transparent',touchAction:'manipulation',cursor:'pointer'}} onPointerDown={ev=>{ev.stopPropagation();}} onClick={ev=>{ev.stopPropagation();acknowledgeTutorial();}} onKeyDown={ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();acknowledgeTutorial();}}}/>}
      {arenaPve?.tutorial&&started&&arenaLesson<2&&<ArenaGuideV204 locale={locale} onDismiss={dismissArenaLesson}
       message={arenaLesson===0?"제한 시간 안에 링 보스를 최대한 많이 처치하세요.\n처치 수가 같으면 마지막 보스에게 준 피해 비율이 높은 쪽이 앞섭니다."
       :"정식 PvE에서 전투 중 나가면 즉시 포기 처리되고 티켓 1장이 소모됩니다.\n이 연습 전투는 티켓을 쓰지 않으며 랭킹에 반영되지 않습니다."}/>}
      {arenaPve&&gameOver&&result&&arenaPve.renderResult(result,arenaPve.onClose)}
      {showStageResult&&<StageResultV125 stage={result.stage} won={result.won} drawRewards={result.stageDrawRewards}
       dungeon={trialInfo?{info:trialInfo,failure:result.trialFailure,failureDetail:result.trialFailure==='interrupted'?dungeonCombatText('unpaused',locale):undefined,rewarded:result.dungeonRewarded,reward:result.dungeonReward,progress:result.trialProgress}:null}
       onDungeonExit={onDungeonExit?()=>onDungeonExit(result.won):onExit}
       lobbyOnly={result.won&&(firstBattleResult||result.firstResearchClear)} onNext={result.won&&result.stage<STAGE_COUNT&&!firstBattleResult&&!result.firstResearchClear?onNextStage:undefined} onRetry={startGame} onExit={onExit}/>}
      {entrance&&<BattleEntranceV118 trial={trialInfo} open={entrance==='open'}/>}
    </main>,locale
  );
}
