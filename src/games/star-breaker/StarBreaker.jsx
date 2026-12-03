import {BETA_START_SHARDS,AUTO_UPGRADE_LEVEL,RECRUIT_UPGRADE_LEVEL} from './core/betaConfig.js';
import BattleStats from './BattleStats.jsx';
import Achievements from './Achievements.jsx';
import {BOSS_BUFFS,bossBuffLabel,bossBuffGain,bossBuffLevel,bossBuffMaxLevel} from './core/bossBuffs.js';
import {runShardReward,upgradeAchievement,toggleBetaAchievement} from './core/achievements.js';

import SettingsPanel from '../../SettingsPanel.jsx';
import {RECRUIT_TIME,REVIVE_INVULNERABILITY,relicMergeColor} from './core/runProgress.js';
import {portPosition} from './core/StationaryBase.js';
import RevivalPanel from "./RevivalPanel.jsx";
import {localizeTree} from "../../i18n.jsx";
import GameGuide from "./GameGuide.jsx";
import { bodyDamageBonus, SYNERGY_LEVEL, chapterNumber, chapterProgress, chapterLabel } from "./core/balance.js";

import React, { useEffect, useRef, useState } from "react";
import GameEngine, { BOSS_COLOR_ORDER, BOSS_COLORS } from "./core/GameEngine.js";
import { ATTACK_TYPES,SUPPORT_TYPES,DEFAULT_ATTACK,DEFAULT_SUPPORT,fusionColor, SHAPES, COLORS, CAPTURE_COST, CAPTURE_INCREMENT, RAINBOW_CAPTURE_COST, MAX_FLEET, START_GOLD, mergeResult, SHOT_COUNT, EVOLUTION, attackInterval, evolutionOffer, featureUnlocked } from "./core/Fleet.js";
import { isTestReward, prepareReward } from "./core/rewardedAds.js";
const GAME_CONFIG = {
  title: "STAR RUSH",
  duration: Infinity,
  width: 960,
  height: 1440,
};

const SHORT_UPGRADE_NAMES={damage:'기본공격력',attackSpeed:'공속',critDamage:'치피',crit:'치확',piercing:'관통',maxHp:'체력',regen:'체력회복',goldRate:'골드생산'};
function UpgradeGlyph({id}){const shapes={damage:<path d="M19 3 16 12 8 20 4 16 12 8 19 3ZM4 11l9 9M3 21l4-4"/>,attackSpeed:<path d="m14 2-9 12h7l-2 8 9-12h-7z"/>,critDamage:<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7z"/>,crit:<><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></>,piercing:<path d="m3 5 18 7-18 7 4-7z"/>,maxHp:<path d="M12 21 3.5 12.5C-2 6 6 1 12 7c6-6 14-1 8.5 5.5Z"/>,goldRate:<><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/></>,regen:<><path d="M12 21 3.5 12.5C-2 6 6 1 12 7c6-6 14-1 8.5 5.5Z"/><path d="M12 9v7m-3.5-3.5h7"/></>};return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[id]||shapes.damage}</svg>;}
const QUICK_BOSS_GUIDE = '두 번째 보스에 도전할 차례입니다. 남은 시간을 건너뛰고 바로 도전하려면 ‘즉시 소환’ 버튼을 눌러 보세요.';
const REVIVAL_CORE_GUIDE = `부활 코어는 오래 살아남고 강해지는 데 아주 중요합니다. 체력이 0이 되면 코어 1개를 자동으로 사용해 체력을 모두 회복하고 ${REVIVE_INVULNERABILITY}초 동안 무적이 됩니다. 부활할 때마다 공격력이 두 배로 누적됩니다.`;
const AUTO_BOSS_GUIDE = '잘하셨습니다! 두 번째 보스를 소환했습니다. 이번에는 ‘보스 자동소환’입니다. 상단에서 켜 두면 보스 처치 후 버프 선택을 마칠 때마다 다음 일반 보스가 바로 등장합니다. 같은 버튼을 눌러 끌 수 있습니다.';

export default function StarBreaker({ onExit, autoStart = false, guided=false, betaMode=false, resumeData=null, onSave, onClear, onProfile, profile={}, accountId=null, locale='ko', onLanguage, audio={music:.65,effects:.7},onAudio }) {
  const canvasRef = useRef(null);
  const damageFlashRef=useRef(null);
  const seenHitRef=useRef(-Infinity);
  const screenRef = useRef(null);
  const arenaRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);const fullWanted=useRef(Boolean(document.fullscreenElement||document.webkitFullscreenElement));const fullRequest=useRef(false),fullManual=useRef(false),fullAway=useRef(false),fullReturnAt=useRef(0),fullLost=useRef(false);
  const [clock,setClock]=useState('');
  useEffect(()=>{const update=()=>setClock(new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()));update();const timer=setInterval(update,1000);return()=>clearInterval(timer);},[locale]);
  const [speed,setSpeed]=useState(1);
  const [recruitQueue,setRecruitQueue]=useState([]),[queueActive,setQueueActive]=useState(false);
  const syncQueue=e=>{setRecruitQueue([...e.recruitQueue]);setQueueActive(e.enemies.some(v=>v.alive&&v.reservedRecruit&&v.recruitShield>0));};
  const changeQueue=next=>{const e=engineRef.current;if(!e?.running||e.state.gameOver)return;e.setRecruitQueue(next);syncQueue(e);safeSave();};
  const [manualPause,setManualPause]=useState(false);const [menuOpen,setMenuOpen]=useState(false),[settingsOpen,setSettingsOpen]=useState(false);const [betaAchievementsOpen,setBetaAchievementsOpen]=useState(false);const [betaProfile,setBetaProfile]=useState(()=>({achievements:[],achievementLevels:{},starShards:BETA_START_SHARDS}));const betaProfileRef=useRef(betaProfile);const changeBetaAchievements=(id,upgrade=false)=>{const e=engineRef.current;if(!betaMode||!e?.betaMode)return;const next=upgrade?upgradeAchievement(betaProfileRef.current,id):toggleBetaAchievement(betaProfileRef.current,id);if(!next||!e.applyBetaAchievements(next))return;betaProfileRef.current=next;setBetaProfile(next);setHp(Math.ceil(e.player.hp));setMaxHp(Math.round(e.player.maxHp));setShop(e.getShop());syncLife(e);};const aimPointer=useRef(null);
  const [life,setLife]=useState({lives:0,earned:0,used:0,multiplier:1,sets:[],collected:0,invulnerable:0,speeds:[.5,1,2],trials:[],relicCount:0});
  const relicButton = useRef(null);
  const relicButtonPulse = useRef(null);
  const lifeSeen=useRef({earned:0,used:0,relicCount:0,ids:[]});const [lifeEvents,setLifeEvents]=useState([]);const lifeEvent=lifeEvents[0]||null;const enqueueLife=event=>setLifeEvents(q=>[...q,event]);
  useEffect(()=>{if(!lifeEvent)return;const t=window.setTimeout(()=>setLifeEvents(q=>q.slice(1)),4000);return()=>window.clearTimeout(t);},[lifeEvent]);
  const syncLife=e=>{const next=e.lifeProgress,prev=lifeSeen.current;if(next.used>prev.used)enqueueLife({kind:"revive",value:next.multiplier});if(next.earned>prev.earned)enqueueLife({kind:"earned",value:next.earned-prev.earned});const acquired=next.sets.filter(v=>v.claimed&&!prev.ids?.includes(v.id));for(const relic of acquired)enqueueLife({kind:'relic',value:1,relics:[relic]});if(acquired.length){relicButtonPulse.current?.cancel();relicButtonPulse.current=relicButton.current?.animate?.([
      {boxShadow:'0 0 0 0 #d998ff00'},
      {boxShadow:'0 0 0 2px #eed0ff, 0 0 15px #d998ffbb',backgroundColor:'#4b3268',offset:.22},
      {boxShadow:'0 0 0 0 #d998ff00'},
    ],{duration:1000,easing:'ease-out'});}lifeSeen.current={earned:next.earned,used:next.used,relicCount:next.relicCount,ids:next.sets.filter(v=>v.claimed).map(v=>v.id)};setLife(next);};
  const speedUnlockText=n=>({3:'3배속 해금: 서로 다른 6가지 색상의 부하를 동시에 편성하세요.',4:'4배속 해금: 서로 다른 6색의 오각형 부하 6기 또는 육각형 부하 6기를 편성하세요.',5:'5배속 해금: 서로 다른 6색의 육각형 부하 6기를 동시에 편성하세요.'})[n]||'배속 해금 조건을 확인하세요.';
  const changeSpeed = next => {
    const engine = engineRef.current;
    if (!engine?.running || engine.state.gameOver) return;
    if (!engine.availableSpeeds.includes(next)) {
      showLock(speedUnlockText(next), true);
      return;
    }
    if (engine.state.paused && !guideReading.current && !guideAction.current) return;
    if (introStage.current === 2) {
      const elapsed = engine.state.elapsedTime;
      const remaining = Math.max(0, introUntil.current - elapsed) / engine.speed;
      introUntil.current = elapsed + remaining * next;
    }
    setSpeed(engine.setSpeed(next));
  };
  const [screenHint, setScreenHint] = useState("");
  const [lockToast,setLockToast]=useState(''),toastAt=useRef(-Infinity),toastTimer=useRef(null);
  const showLock=(message,force=false)=>{if(!force&&performance.now()-toastAt.current<3000)return;toastAt.current=performance.now();setLockToast(message);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setLockToast(''),2000);};
  useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
  const [upgradeChoice,setUpgradeChoice]=useState('damage');
  const availableShop=shop=>shop;
  const isFull=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement);
  const restoreFullscreen=async()=>{if(!fullWanted.current||isFull()||fullRequest.current||document.hidden)return;const root=document.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;if(!request)return;fullRequest.current=true;try{await request.call(root);setScreenHint('');}catch{}finally{fullRequest.current=false;}};
  const toggleFullscreen=async()=>{if(fullRequest.current)return;try{if(isFull()){fullWanted.current=false;fullManual.current=true;const exit=document.exitFullscreen||document.webkitExitFullscreen;await exit.call(document);}else{fullWanted.current=true;await restoreFullscreen();}setScreenHint('');}catch{setScreenHint('전체화면 미지원 · 외부 브라우저 또는 홈 화면 앱에서 실행하세요.');}};
  const fullExitHandler=useRef(null);
  useEffect(()=>{const sync=()=>{const active=isFull();setFullscreen(active);if(active){fullWanted.current=true;fullLost.current=false;return;}if(fullManual.current){fullManual.current=false;return;}if(!fullWanted.current)return;if(document.hidden||fullAway.current||Date.now()-fullReturnAt.current<1000){fullLost.current=true;return;}fullExitHandler.current?.();};
    const away=()=>{fullAway.current=true;};const returned=()=>{fullAway.current=false;fullReturnAt.current=Date.now();if(fullWanted.current&&!isFull()){fullLost.current=true;void restoreFullscreen();}};const visibility=()=>{if(document.hidden)away();else returned();};const touch=()=>{if(fullLost.current&&fullWanted.current&&!isFull())void restoreFullscreen();};
    document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',away);window.addEventListener('focus',returned);window.addEventListener('pageshow',returned);window.addEventListener('pointerdown',touch,true);window.addEventListener('touchend',touch,true);sync();return()=>{document.removeEventListener('fullscreenchange',sync);document.removeEventListener('webkitfullscreenchange',sync);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',away);window.removeEventListener('focus',returned);window.removeEventListener('pageshow',returned);window.removeEventListener('pointerdown',touch,true);window.removeEventListener('touchend',touch,true);};},[]);
  const engineRef = useRef(null);
  useEffect(() => {
    const arena=arenaRef.current,canvas=canvasRef.current;
    if(!arena||!canvas)return;
    const fit=()=>{const w=arena.clientWidth,h=arena.clientHeight;if(w<1||h<1)return;const width=960,height=Math.max(120,Math.round(width*h/w));if(engineRef.current)engineRef.current.resize(width,height);else if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}};
    fit();const observer=new ResizeObserver(fit);observer.observe(arena);return ()=>observer.disconnect();
  }, []);
  const startLockRef = useRef(false);
  const rewardAction = useRef(null);
  const [musicMuted, setMusicMuted] = useState(false);
  const [rewardStatus, setRewardStatus] = useState("idle");
  const [testSeconds, setTestSeconds] = useState(5);
  const [revived, setRevived] = useState(false);
  const [rewardAttempt, setRewardAttempt] = useState(0);

  const [status, setStatus] = useState("READY");
  const [time, setTime] = useState(0);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [hp, setHp] = useState(100);
  const [gold, setGold] = useState(START_GOLD);
  const [shop, setShop] = useState([]);
  const [fleet, setFleet] = useState([]);
  const [storage,setStorage]=useState(Array(4).fill(null)),[storageSelected,setStorageSelected]=useState(-1);
  const [rainbow,setRainbow]=useState(0),[dragGhost,setDragGhost]=useState(null),[tutorial,setTutorial]=useState('');
  const dragRef=useRef(null),holdRef=useRef(null),tutorialTimer=useRef(null),tutorialQueue=useRef([]),tutorialCurrent=useRef(''),shieldSeen=useRef(false);
  const [guideRunUsed,setGuideRunUsed]=useState(false);const guideRunStarted=useRef(false);const introUntil=useRef(0),introStage=useRef(0),introAimUsed=useRef(false);const [,setGuideEnded]=useState(false);const guideVisible=id=>!guided||guideRunUsed||guideSkipped.current||guideSteps.current.has(id);const guideAction=useRef(null),guideSkipped=useRef(false);const guideReading=useRef(false);
  const presentGuideMessage=msg=>{const e=engineRef.current;if(!e||e.state.gameOver)return;stopHold(null,true);aimPointer.current=null;e.manualAim=false;guideReading.current=true;tutorialCurrent.current=msg;e.pause();e.planning=false;setTutorial(msg);};
  const showTutorial=(msg,duration=5000,interactive=true)=>{if(!msg||msg===tutorialCurrent.current||tutorialQueue.current.some(v=>v.msg===msg))return;const e=engineRef.current,needsTap=interactive&&guided&&!guideSkipped.current;if(introStage.current===2||guideAction.current||tutorialCurrent.current||(needsTap&&(e?.state.paused||openGuideRef.current))){tutorialQueue.current.push({msg,duration,interactive});return;}if(needsTap){presentGuideMessage(msg);return;}tutorialCurrent.current=msg;setTutorial(msg);tutorialTimer.current=setTimeout(()=>{tutorialTimer.current=null;tutorialCurrent.current='';setTutorial('');},duration);};
  const acknowledgeTutorial=()=>{const e=engineRef.current;if(!guideReading.current||!e||e.state.gameOver||exitOpen||fleetGuide||menuOpen||detailOpen||e.rewardOptions||e.unlockNotice)return;guideReading.current=false;tutorialCurrent.current='';setTutorial('');if(guideAction.current){e.planning=true;setTutorial(({buy:'하단 강화 버튼을 눌러 주세요.',auto:'강화 아이콘을 길게 눌러 주세요.',boss:'상단 보스 우선 버튼을 눌러 주세요.',stats:'상단 통계 버튼을 눌러 주세요.',swipe:'안내된 조작을 해 주세요.'})[guideAction.current]||'');return;}if(introStage.current===1){introStage.current=2;introAimUsed.current=false;introUntil.current=e.state.elapsedTime+5*e.speed;setTutorial('화면을 누른 채 움직여 수동으로 조준해 보세요. · 5초');e.planning=false;e.resume();return;}e.planning=false;e.resume();};
  const finishGuide=()=>{const e=engineRef.current;if(!guideAction.current||guideReading.current)return;const completed=guideAction.current;guideAction.current=null;tutorialCurrent.current='';setTutorial('');if(e&&!e.state.gameOver&&!e.unlockNotice&&!e.rewardOptions){e.planning=false;e.resume();}if(!guideSkipped.current&&completed==='buy'){guideSteps.current.add(5);showTutorial('잘하셨습니다! 첫 강화에 성공했습니다. 이번에는 강화를 이어가며 자동 강화를 해금해 보겠습니다. 강화 합계 Lv.15가 목표입니다.');}if(!guideSkipped.current&&completed==='swipe')showTutorial('잘하셨습니다! 이번에는 강화 합계 Lv.15까지 성장해 자동 강화를 해금해 보겠습니다.');if(!guideSkipped.current&&completed==='boss')showTutorial('잘하셨습니다! 보스 우선 공격이 설정되었습니다. 이번에는 보스에 집중해서 전투해 보겠습니다.');if(!guideSkipped.current&&completed==='stats')showTutorial('잘하셨습니다! 전투 통계를 확인했습니다. 이번에는 통계를 참고해 더 강하게 성장해 보겠습니다.');if(!guideSkipped.current&&completed==='auto')showTutorial('잘하셨습니다! 자동 강화 설정에 성공했습니다. 이번에는 강화 합계 Lv.50을 달성해 첫 부하를 영입해 보겠습니다.');};
  const pauseGuide=(action,msg)=>{const e=engineRef.current;if(!e||e.state.paused||e.state.gameOver||guideSkipped.current||tutorialCurrent.current)return false;stopHold(null,true);aimPointer.current=null;e.manualAim=false;guideAction.current=action;guideReading.current=false;tutorialCurrent.current=msg;e.pause();e.planning=true;setTutorial(msg);return true;};
  const atPointer=ev=>{const e=engineRef.current,canvas=canvasRef.current;if(!e||!canvas)return null;const el=document.elementFromPoint(ev.clientX,ev.clientY),store=el?.closest('[data-storage-index]');if(store)return {kind:'storage',index:Number(store.dataset.storageIndex)};const r=canvas.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)return null;const x=(ev.clientX-r.left)*e.width/r.width,y=(ev.clientY-r.top)*e.height/r.height;const port=Array.from({length:e.slotCapacity},(_,i)=>({i,...portPosition(e,i)})).find(p=>Math.hypot(p.x-x,p.y-y)<=48);return port?{kind:'active',index:port.i}:null;};
  const beginDrag=(ev,from)=>{const e=engineRef.current;if(!e?.fleet.canMove()||fleetGuide||menuOpen||detailOpen||exitOpen||rewardOptions)return false;const unit=e.fleet.getAt(from);if(from.kind==='rainbow'?!e.fleet.rainbow:!unit)return false;ev.preventDefault();ev.currentTarget.setPointerCapture?.(ev.pointerId);const data={from,unit,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY,active:false};dragRef.current=data;data.timer=setTimeout(()=>{if(dragRef.current===data){data.active=true;setDragGhost({...data});}},300);return true;};
  const moveDrag=ev=>{const d=dragRef.current;if(!d||d.pointer!==ev.pointerId)return false;if(d.active)setDragGhost({...d,x:ev.clientX,y:ev.clientY});return true;};
  const finishDrag=(ev,cancel=false)=>{const d=dragRef.current;if(!d||d.pointer!==ev.pointerId)return false;clearTimeout(d.timer);dragRef.current=null;setDragGhost(null);const e=engineRef.current;if(cancel||!e)return true;if(d.active){const to=atPointer(ev);if(to&&(d.from.kind==='rainbow'||e.fleet.getAt(d.from)===d.unit)&&e.fleet.moveUnit(d.from,to,true)){syncFleet(e);syncLife(e);safeSave();}}else if(d.from.kind==='storage'){selectStorage(d.from.index);}else if(d.from.kind==='active'){const i=e.fleet.units.findIndex(u=>u.slot===d.from.index);if(i>=0){e.fleet.selected=i;syncFleet(e);e.pause();setDetailOpen(true);}}return true;};
  const toggleBetaRelic=id=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||!e.betaMode)return;e.betaUsed=true;if(e.lifeClaims.has(id)){e.lifeClaims.delete(id);e.betaDisabled.add(id);}else{e.betaDisabled.delete(id);e.lifeClaims.add(id);}e.speed=e.setSpeed(e.speed);setSpeed(e.speed);syncLife(e);setShop(e.getShop());safeSave();};
  const stopHold=(ev,cancel=false)=>{const h=holdRef.current;if(!h||(ev&&ev.pointerId!==h.pointer))return;clearTimeout(h.timer);clearInterval(h.interval);holdRef.current=null;if(!cancel&&!h.long&&h.orb){if(h.orb==='compact'){if(buyUpgrade(h.id))safeSave();}else setUpgradeChoice(h.id);}};
  const startHold=(ev,id,orb=false)=>{if(ev.button!==0||guideReading.current)return;ev.preventDefault();ev.currentTarget.setPointerCapture?.(ev.pointerId);stopHold(null,true);const h={id,orb,long:false,pointer:ev.pointerId};holdRef.current=h;if(!orb)buyUpgrade(id);h.timer=setTimeout(()=>{if(holdRef.current!==h)return;h.long=true;if(!orb){h.interval=setInterval(()=>{if(holdRef.current===h)buyUpgrade(id);},100);return;}const e=engineRef.current;if(!e?.autoUpgradeUnlocked){showLock('강화 합계 Lv.15부터 자동 강화 가능');return;}if(!e.autoUpgrades.has(id)&&e.autoUpgrades.size>=3){showLock('자동 강화는 3개까지만 가능합니다.');return;}if(e.toggleAutoUpgrade(id)){setShop(e.getShop());if(guideAction.current==='auto')finishGuide();safeSave();}},orb?500:400);};
  useEffect(()=>()=>{stopHold(null,true);clearTimeout(tutorialTimer.current);clearTimeout(dragRef.current?.timer);clearTimeout(detailOpenTimer.current);},[]);
  const selectStorage=i=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||fleetGuide||notice||rewardOptions||exitOpen||menuOpen||detailOpen||(e.state.paused&&!e.planning))return;if(!e.recruitmentUnlocked){showLock('강화 합계 Lv.50부터 해금됩니다.');return;}cancelMerge();cancelDiscard();e.fleet.selectStorage(i);syncFleet(e);};
  const [controlTab,setControlTab]=useState("upgrade");
  const guideSteps=useRef(new Set());
  const controlMode=1;const controlsCollapsed=true;const setControlsCollapsed=()=>{};const [trialExpanded,setTrialExpanded]=useState(false);
  const [recruitUnlocked,setRecruitUnlocked]=useState(false);
  const [bossKills,setBossKills]=useState(0);const [unlockToast,setUnlockToast]=useState(null);const bossSeen=useRef(0);
  useEffect(()=>{if(!unlockToast)return;const timer=setTimeout(()=>setUnlockToast(null),3200);return()=>clearTimeout(timer);},[unlockToast]);
  const [level,setLevel]=useState(1),[xpProgress,setXpProgress]=useState(0),[bossCountdown,setBossCountdown]=useState(null),[bossColor,setBossColor]=useState('red');
  const detailTap=useRef(null),detailOpenTimer=useRef(null);
  const [notice,setNotice]=useState(null),[exitOpen,setExitOpen]=useState(false),[rewardOptions,setRewardOptions]=useState(null),[result,setResult]=useState(null),[collection,setCollection]=useState(profile.collection||[]),[detailOpen,setDetailOpen]=useState(false);
  const resumeRef=useRef(resumeData),lastSave=useRef(0),lastProfile=useRef(""),profileBest=useRef(profile.best||0),resultRecorded=useRef(false),runKey=useRef(null);
  const saveRef=useRef(onSave);saveRef.current=onSave;
  const safeSave=()=>{const e=engineRef.current;if(e?.running&&!e.state.gameOver&&saveRef.current)Promise.resolve(saveRef.current(e.snapshot())).catch(()=>setScreenHint('저장 실패 · 연결을 확인해 주세요.'));};
  const exitOpenRef=useRef(false);const requestExit=()=>{if(exitBusy.current)return;if(exitOpenRef.current){closeExit();return;}const e=engineRef.current;if(e?.running&&!e.state.gameOver){stopHold(null,true);e.pause();e.planning=false;setFleetGuide(false);setGuidePlaying(false);setSettingsOpen(false);setMenuOpen(false);setDetailOpen(false);cancelDiscard();exitOpenRef.current=true;setBetaAchievementsOpen(false);setExitOpen(true);}else onExit();};
  const closeExit=()=>{if(exitBusy.current)return;exitOpenRef.current=false;setExitOpen(false);setMenuOpen(false);setSettingsOpen(false);setManualPause(false);setDetailOpen(false);const e=engineRef.current;if(e){e.planning=false;if(!e.unlockNotice&&!e.rewardOptions&&!e.state.gameOver){if(guideReading.current||guideAction.current){e.pause();e.planning=!guideReading.current;}else e.resume();}}};
  const exitBusy=useRef(false),[savingExit,setSavingExit]=useState(false);
  const confirmExit=async()=>{if(exitBusy.current)return;exitBusy.current=true;setSavingExit(true);setScreenHint('');const e=engineRef.current;if(e?.running&&!e.state.gameOver&&onSave){try{await onSave(e.snapshot());}catch{setScreenHint("저장 실패 · 다시 시도하세요.");exitBusy.current=false;setSavingExit(false);return;}}onExit();};

  const [captureCost, setCaptureCost] = useState(CAPTURE_COST);
  const [fleetNote, setFleetNote] = useState("전투 화면의 색상 도형을 터치해 영입");
  const [selectedSlot, setSelectedSlot] = useState(-1);
  const [synergies, setSynergies] = useState([]);
  const [abilities, setAbilities] = useState([]);
  const [abilitiesExpanded, setAbilitiesExpanded] = useState(false);
  const [fleetGuide, setFleetGuide] = useState(false);
  const openGuideRef = useRef(false);
  openGuideRef.current = fleetGuide;
  const [guidePlaying,setGuidePlaying]=useState(false);
  const musicVolume=audio.music,effectVolume=audio.effects;
  const changeAudio=(kind,value)=>{onAudio?.(kind,value);if(kind==='music'||kind==='effects')engineRef.current?.setAudioVolume(kind,value);};
  useEffect(()=>{engineRef.current?.setAudioVolume('music',audio.music);engineRef.current?.setAudioVolume('effects',audio.effects);},[audio.music,audio.effects]);
  const pauseMusicInBackground = audio.pauseMusicInBackground !== false;
  useEffect(() => {
    const syncMusic = () => engineRef.current?.setMusicInBackground(
      pauseMusicInBackground && (document.hidden || !document.hasFocus())
    );
    const hideMusic = () => engineRef.current?.setMusicInBackground(pauseMusicInBackground);
    document.addEventListener('visibilitychange', syncMusic);
    window.addEventListener('focus', syncMusic);
    window.addEventListener('blur', hideMusic);
    window.addEventListener('pageshow', syncMusic);
    window.addEventListener('pagehide', hideMusic);
    syncMusic();
    return () => {
      document.removeEventListener('visibilitychange', syncMusic);
      window.removeEventListener('focus', syncMusic);
      window.removeEventListener('blur', hideMusic);
      window.removeEventListener('pageshow', syncMusic);
      window.removeEventListener('pagehide', hideMusic);
    };
  }, [pauseMusicInBackground]);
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
    setFleetNote(engine.fleet.message);
    setCaptureCost(engine.fleet.cost);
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
  const switchControlTab = (tab) => {
    if(fleetGuide)return;if((tab==='capture'||tab==='revival')&&!recruitUnlocked){showLock('강화 합계 Lv.50부터 해금됩니다.');return;}setControlsCollapsed(false);if(tab===controlTab)return;
    cancelMerge();cancelDiscard();
    const engine=engineRef.current;
    if(engine?.fleet.replaceTarget){engine.fleet.cancelReplacement();syncFleet(engine);}
    setControlTab(tab);
  };
  const captureEnemy = (event) => {
    const engine = engineRef.current;
    if (!engine?.running || (engine.state.paused&&!engine.planning)||detailOpen||menuOpen||exitOpen||fleetGuide||notice||rewardOptions||detailTap.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const scaleX = rect.width / engine.width, scaleY = rect.height / engine.height;
    if (!(scaleX > 0 && scaleY > 0)) return;
    const x = (event.clientX - rect.left) / scaleX;
    const y = (event.clientY - rect.top) / scaleY;
    if (x < 0 || x > engine.width || y < 0 || y > engine.height) return;
    if(engine.recruitmentUnlocked&&engine.fleet.storageSelected>=0){const port=Array.from({length:engine.slotCapacity},(_,i)=>({i,...portPosition(engine,i)})).find(p=>Math.hypot(p.x-x,p.y-y)<=47);if(port){engine.fleet.swapStorage(engine.fleet.storageSelected,port.i);syncFleet(engine);syncLife(engine);safeSave();return;}}
    const ref=atPointer(event);if(ref?.kind==='active'){const u=engine.fleet.units.find(u=>u.slot===ref.index);if(u){event.preventDefault();event.stopPropagation();detailTap.current={pointer:event.pointerId,slot:u.slot,x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture?.(event.pointerId);return;}}
    if(aimPointer.current!==null&&aimPointer.current!==event.pointerId)return;engine.aimAt(x,y);engine.manualAim=true;if(introStage.current===2)introAimUsed.current=true;aimPointer.current=event.pointerId;event.currentTarget.setPointerCapture?.(event.pointerId);
    const captured=engine.recruitmentUnlocked&&!mergeMode&&!discardTarget&&engine.fleet.captureAt(x,y,Math.min(18, 6/Math.min(scaleX,scaleY)));
    setGold(engine.gold); syncFleet(engine);syncQueue(engine);if(captured){if(guided&&!guideRunUsed&&!guideSkipped.current&&!guideSteps.current.has('recruitDone')){guideSteps.current.add('recruitDone');showTutorial('잘하셨습니다! 첫 부하를 영입했습니다. 이번에는 같은 색상의 부하를 성장시키고 다른 색상의 부하도 모아 보겠습니다.');}else showTutorial(engine.fleet.message,5000,false);safeSave();}
  };
  const moveAim=event=>{const tap=detailTap.current;if(tap?.pointer===event.pointerId){if(Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>12)tap.cancelled=true;return;}if(moveDrag(event))return;const e=engineRef.current;if(!e||aimPointer.current!==event.pointerId)return;const r=event.currentTarget.getBoundingClientRect();if(r.width&&r.height)e.aimAt((event.clientX-r.left)*e.width/r.width,(event.clientY-r.top)*e.height/r.height);};
  const releaseAim=event=>{const tap=detailTap.current;if(tap?.pointer===event.pointerId){detailTap.current=null;event.preventDefault();event.stopPropagation();if(event.type==='pointerup'&&!tap.cancelled){clearTimeout(detailOpenTimer.current);detailOpenTimer.current=setTimeout(()=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||e.unlockNotice||e.rewardOptions)return;const i=e.fleet.units.findIndex(u=>u.slot===tap.slot);if(i>=0){e.fleet.selected=i;syncFleet(e);e.pause();setDetailOpen(true);}},60);}return;}if(finishDrag(event,event.type!=='pointerup'))return;if(aimPointer.current!==event.pointerId)return;aimPointer.current=null;if(engineRef.current)engineRef.current.manualAim=false;};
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
      if (!engine.unlockNotice && !engine.rewardOptions && !exitOpen && !detailOpen) {
        if (manualPause) engine.planning = true;
        else if (!engine.state.gameOver) engine.resume();
      }
      return;
    }
    stopHold(null, true);
    aimPointer.current = null;
    engine.manualAim = false;
    if (!engine.state.paused && !engine.state.gameOver) engine.pause();
    engine.planning = false;
    setGuidePlaying(false);
    setFleetGuide(true);
  };
  const openStats=()=>{const e=engineRef.current;if(guideReading.current||(guideAction.current&&guideAction.current!=='stats')||!e?.running||e.state.gameOver||fleetGuide||menuOpen||notice||rewardOptions||exitOpen||detailOpen||manualPause)return;stopHold(null,true);e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('stats');};
  const openTrialHelp=()=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||e.state.paused||guideAction.current||fleetGuide||menuOpen||notice||rewardOptions||exitOpen||detailOpen)return;stopHold(null,true);e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('trialHelp');};
  const openBuffs=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.gameOver||fleetGuide||menuOpen||notice||rewardOptions||exitOpen||detailOpen||(e.state.paused&&!e.planning))return;stopHold(null,true);e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('buffs');syncLife(e);};
  const openRelics=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.gameOver||fleetGuide||menuOpen||notice||rewardOptions||exitOpen||detailOpen||(e.state.paused&&!e.planning))return;cancelMerge();cancelDiscard();e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('relics');};
  const openCollection=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||(e.state.paused&&!e.planning)||e.state.gameOver)return;cancelMerge();cancelDiscard();e.pause();e.planning=false;setGuidePlaying(false);setFleetGuide('collection');};
  const toggleGuidePlay=()=>{const e=engineRef.current;if(!e?.running||e.state.gameOver||e.unlockNotice||e.rewardOptions||exitOpen||detailOpen)return;if(e.state.paused){setManualPause(false);e.planning=false;e.resume();setGuidePlaying(true);}else{e.pause();setGuidePlaying(false);safeSave();}};
  const [maxHp, setMaxHp] = useState(100);
  const [wave, setWave] = useState(1);

  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const togglePause=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.gameOver||fleetGuide||exitOpen||menuOpen||notice||rewardOptions||detailOpen)return;if(manualPause){setManualPause(false);e.planning=false;e.resume();}else if(!e.state.paused){stopHold(null,true);aimPointer.current=null;e.manualAim=false;e.pause();e.planning=false;setManualPause(true);safeSave();}};
  const openMenu=()=>{const e=engineRef.current;if(guideReading.current||guideAction.current||!e?.running||e.state.gameOver||fleetGuide||notice||rewardOptions||detailOpen)return;e.pause();e.planning=false;setMenuOpen(true);};
  const closeMenu=()=>{setMenuOpen(false);setSettingsOpen(false);setManualPause(false);const e=engineRef.current;if(e){e.planning=false;if(!e.unlockNotice&&!e.rewardOptions)e.resume();}};
  useEffect(()=>{if(!started)return;const save=()=>{try{safeSave();}catch{}};const hide=()=>{if(document.hidden)save();};window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',hide);return()=>{window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',hide);};},[started,accountId]);
  const exitRef=useRef(requestExit);exitRef.current=requestExit;
  const lastBack=useRef({time:0,source:''});
  const handleBack=source=>{const now=Date.now(),last=lastBack.current;if(now-last.time<180&&last.source!==source)return;lastBack.current={time:now,source};exitRef.current();};
  fullExitHandler.current=()=>{if(started){fullLost.current=true;handleBack('fullscreen');}};
  useEffect(()=>{if(!started)return;const marker={...history.state,starRushGuard:true,starRushRun:engineRef.current?.runId};const arm=()=>{try{history.pushState(marker,'',location.href);}catch{}};arm();const back=()=>{arm();handleBack('history');};const key=ev=>{if((ev.key==='Escape'||ev.key==='BrowserBack'||ev.key==='GoBack')&&!ev.repeat){ev.preventDefault();ev.stopPropagation();handleBack('key');}};window.addEventListener('popstate',back);window.addEventListener('keydown',key,true);return()=>{window.removeEventListener('popstate',back);window.removeEventListener('keydown',key,true);};},[started]);
  const acknowledgeUnlock=()=>{const e=engineRef.current;if(!e?.recruitmentUnlocked)return;e.unlockNotice=false;e.unlockShown=true;e.ensureFirstRecruit();setNotice(null);setControlTab('upgrade');setControlsCollapsed(false);if(!exitOpen&&!e.rewardOptions)e.resume();safeSave();};
  const [autoReward,setAutoReward]=useState(false),[rewardSeconds,setRewardSeconds]=useState(1);const [selectedReward,setSelectedReward]=useState(null);const rewardSelectionLock=useRef(false);const chooseReward=(id,automatic=false)=>{const e=engineRef.current;if(rewardSelectionLock.current||!e?.rewardOptions?.includes(id))return;rewardSelectionLock.current=true;setSelectedReward({id,automatic});setTimeout(()=>{if(engineRef.current!==e){rewardSelectionLock.current=false;setSelectedReward(null);return;}if(e.chooseReward(id)){setRewardOptions(null);setManualPause(false);e.planning=false;setHp(Math.ceil(e.player.hp));setMaxHp(Math.ceil(e.player.maxHp));setShop(e.getShop());syncFleet(e);syncLife(e);if(!exitOpen&&!e.unlockNotice&&!fleetGuide)e.resume();safeSave();}rewardSelectionLock.current=false;setSelectedReward(null);},150);};
  const [rewardPriority,setRewardPriority]=useState(()=>{try{const a=JSON.parse(localStorage.getItem('star-rush-reward-priority')||'[]');return [0,1,2].map(i=>Object.hasOwn(BOSS_BUFFS,a[i])?a[i]:'');}catch{return ['','',''];}});const [priorityPicker,setPriorityPicker]=useState(null);const priorityRef=useRef(rewardPriority);priorityRef.current=rewardPriority;const changePriority=(i,id)=>{const next=rewardPriority.map((v,j)=>j===i?id:id&&v===id?'':v);setRewardPriority(next);try{localStorage.setItem('star-rush-reward-priority',JSON.stringify(next));}catch{}};const rewardChooseRef=useRef(chooseReward);rewardChooseRef.current=chooseReward;const rewardKey=rewardOptions?.join('|')||'';
  useEffect(()=>{setRewardSeconds(1);if(!started||!autoReward||!rewardKey||exitOpen||notice||priorityPicker!==null)return;let left=1;const timer=setInterval(()=>{if(document.hidden)return;left--;setRewardSeconds(left);if(left<=0){clearInterval(timer);const opts=engineRef.current?.rewardOptions;if(opts?.length)rewardChooseRef.current(priorityRef.current.find(id=>opts.includes(id))||opts[Math.floor(Math.random()*opts.length)],true);}},1000);return()=>clearInterval(timer);},[started,autoReward,rewardKey,exitOpen,notice,priorityPicker]);useEffect(()=>{setPriorityPicker(null);},[rewardKey]);
  const quickBoss = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const guidedSummon = guideAction.current === 'summon';
    if (guidedSummon) engine.resume();
    if (!engine.quickBoss()) {
      if (guidedSummon) engine.pause();
      return;
    }
    setBossCountdown(null);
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
      if (event.cancelable && !event.target.closest?.(".fleet-guide,.v20-modal,.v20-result,.fleet-controls-panels,.game-guide,.queue-editor,.v46-achievements")) event.preventDefault();
    };
    document.addEventListener("touchmove", preventPageGesture, { passive: false });
    return () => {
      document.removeEventListener("touchmove", preventPageGesture);
      root.classList.remove("star-breaker-playing");
    };
  }, [started]);

  const startGame = (event) => {
    event?.preventDefault?.();
    if (startLockRef.current || (started&&!gameOver)) return;
    startLockRef.current = true;
    if(event&&!document.fullscreenElement&&!document.webkitFullscreenElement)void toggleFullscreen();
    if (engineRef.current) {
      engineRef.current.destroy();
    }

    const canvas = canvasRef.current;
    if (!canvas) { startLockRef.current = false; return; }

    const testProfile={achievements:[],achievementLevels:{},starShards:BETA_START_SHARDS};if(betaMode){betaProfileRef.current=testProfile;setBetaProfile(testProfile);setBetaAchievementsOpen(false);}const runProfile=betaMode?testProfile:profile;
    const engine = new GameEngine(canvas, {...GAME_CONFIG,betaMode,achievements:runProfile.achievements||[],achievementLevels:runProfile.achievementLevels||{},onAchievements:(ids,gained)=>{onProfile?.({achievements:ids});showTutorial('🏆 업적 달성! '+gained.map(a=>a.name).join(' · '),5000,false);}});

    engineRef.current = engine;engine.locale=locale;
    setSpeed(engine.setSpeed(1));setManualPause(false);setMenuOpen(false);setSettingsOpen(false);setControlsCollapsed(false);
    seenHitRef.current=-Infinity;
    engine.fleet.autoMergeEnabled=autoMerge;

    engine.musicMuted = musicMuted;engine.setMusicInBackground(pauseMusicInBackground && (document.hidden || !document.hasFocus()));engine.setAudioVolume('music',musicVolume);engine.setAudioVolume('effects',effectVolume);setFleetGuide(false);setGuidePlaying(false);
    const continuing=Boolean(resumeRef.current);if(resumeRef.current){try{engine.restore(resumeRef.current);}catch(err){engine.destroy();engineRef.current=null;startLockRef.current=false;setScreenHint(err.message);return;}resumeRef.current=null;}
    engine.start();shieldSeen.current=!!engine.shieldHintSeen;if(continuing){engine.pause();engine.planning=true;setManualPause(true);}syncQueue(engine);setSpeed(engine.speed);if(engine.unlockNotice||engine.rewardOptions)engine.pause();lifeSeen.current={earned:engine.livesEarned,used:engine.livesUsed,relicCount:engine.lifeProgress.relicCount,ids:[...engine.lifeClaims]};setLifeEvents([]);setLife(engine.lifeProgress);
    resultRecorded.current=false;lastSave.current=Date.now();setNotice(engine.unlockNotice?'unlock':null);setRewardOptions(engine.rewardOptions);setLevel(engine.state.level);setXpProgress(engine.state.xp/engine.state.xpToNextLevel);setRecruitUnlocked(engine.recruitmentUnlocked);setBossKills(engine.bossKills);bossSeen.current=engine.bossKills;setUnlockToast(null);setAutoMerge(engine.fleet.autoMergeEnabled);

    setTime(Math.floor(engine.state.elapsedTime));
    setScore(engine.state.score);
    setKills(engine.state.kills);
    setHp(Math.ceil(engine.player.hp));
    cancelMerge();
    cancelDiscard();
    setGold(engine.gold);
    syncFleet(engine);
    setFleetGuide(false);
    setControlTab('upgrade');
    setShop(engine.getShop());
    setMaxHp(Math.ceil(engine.player.maxHp));
    setWave(1+Math.floor(engine.state.elapsedTime/30));

    clearTimeout(tutorialTimer.current);tutorialTimer.current=null;tutorialQueue.current=[];tutorialCurrent.current='';guideReading.current=false;setTutorial('');guideSteps.current.clear();guideAction.current=null;const firstGuide=guided&&!guideRunStarted.current&&!continuing;guideSkipped.current=!firstGuide;setGuideRunUsed(!firstGuide);guideRunStarted.current=true;setGuideEnded(false);introUntil.current=0;introStage.current=0;introAimUsed.current=false;if(firstGuide){introStage.current=1;presentGuideMessage('자동으로 적을 공격합니다. 화면을 누른 채 움직이면 수동으로 조준할 수 있습니다. 이번에는 5초 동안 수동 조준을 체험해 보겠습니다.');}
    setStatus("PLAYING");
    setStarted(true);
    setGameOver(false);
    setRevived(engine.revived);setResult(null);setExitOpen(false);setDetailOpen(false);
    setRewardStatus("idle");startLockRef.current=false;
  };

  useEffect(() => {
    if (autoStart) startGame();
  }, [autoStart]);

  const applyRevive = (engine) => {
    if (engineRef.current !== engine || !engine?.revive()) return false;
    startLockRef.current = true;
    setRevived(true);resultRecorded.current=false;safeSave();
    setRewardStatus("idle");
    setGameOver(false);
    setTime(Math.floor(engine.state.elapsedTime));
    setHp(Math.ceil(engine.player.hp));setMaxHp(Math.ceil(engine.player.maxHp));setLife(engine.lifeProgress);
    setStatus("PLAYING");
    setStarted(true);
    return true;
  };

  useEffect(() => {
    if (!gameOver || revived || !engineRef.current?.lives) return;
    const engine = engineRef.current;
    if (!engine || engine.revived) return;
    let active = true;
    rewardAction.current = null;
    if (isTestReward) {
      setRewardStatus("available");
    } else {
      setRewardStatus("loading");
      prepareReward({
        onAvailable: (show) => {
          if (!active) return;
          rewardAction.current = show;
          setRewardStatus("available");
        },
        onFinished: (viewed) => {
          if (!active || engineRef.current !== engine) return;
          rewardAction.current = null;
          if (viewed) applyRevive(engine);
          else setRewardStatus("unavailable");
        },
      });
    }
    return () => { active = false; rewardAction.current = null; };
  }, [gameOver, revived, rewardAttempt]);

  useEffect(() => {
    if (rewardStatus !== "test") return;
    const timer = window.setInterval(() => setTestSeconds((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [rewardStatus]);

  const watchReward = () => {
    if (rewardStatus !== "available") return;
    if (isTestReward) {
      setTestSeconds(5);
      setRewardStatus("test");
    } else if (rewardAction.current) {
      const show = rewardAction.current;
      rewardAction.current = null;
      setRewardStatus("watching");
      show();
    }
  };

  const toggleMusic = () => {
    const next = !musicMuted;
    setMusicMuted(next);
    engineRef.current?.setMusicMuted(next);
  };

  // Mobile browsers may require a direct gesture before unlocking audio.
  const unlockMusic = () => {
    const engine = engineRef.current;
    if (engine?.running && !musicMuted && engine.audioContext?.state === "suspended") engine.initAudio();
  };

  const buyUpgrade = (id) => {
    const engine = engineRef.current;
    if (guideReading.current||!engine?.buyUpgrade(id)) return false;
    setGold(engine.gold);
    setShop(engine.getShop());
    setHp(Math.ceil(engine.player.hp));
    setMaxHp(Math.ceil(engine.player.maxHp));if(guideAction.current==='buy')finishGuide();return true;
  };

  useEffect(() => {
    if (!started || !engineRef.current) return;

    const timer = setInterval(() => {
      const engine = engineRef.current;

      if (!engine) return;
      if(guideReading.current&&!engine.state.paused&&!engine.state.gameOver){engine.pause();engine.planning=false;}
      if(!openGuideRef.current&&guided&&!guideSkipped.current&&introStage.current===2&&!engine.state.paused&&!engine.state.gameOver){const left=(introUntil.current-engine.state.elapsedTime)/engine.speed;if(left<=0){introStage.current=3;presentGuideMessage((introAimUsed.current?'잘하셨습니다! 수동 조준을 체험했습니다. ':'수동 조준은 언제든 사용할 수 있습니다. ')+'이번에는 골드를 모아 보겠습니다. 적을 처치하면 골드를 얻습니다. 골드로 본체를 강화할 수 있습니다.');}else setTutorial('화면을 누른 채 움직여 수동으로 조준해 보세요. · '+Math.ceil(left)+'초');}
      if(!openGuideRef.current&&guided&&!guideRunUsed&&!guideSkipped.current&&introStage.current!==2&&!guideAction.current&&!tutorialCurrent.current&&!engine.state.paused&&!engine.state.gameOver){const lv=engine.totalUpgradeLevel,steps=guideSteps.current;if(!steps.has(1)){if(engine.getShop().some(v=>!v.locked&&!v.capped&&Number.isFinite(v.cost)&&engine.gold>=v.cost)){if(pauseGuide('buy','이번에는 모은 골드로 본체를 강화해 보겠습니다. 하단 강화 버튼을 눌러 보세요.')){steps.add(1);introStage.current=0;}}}else if(!steps.has('boss')&&(engine.bossKills>=1||engine.enemies.some(v=>v.alive&&v.isBoss&&!v.trialId))){const msg=(engine.bossKills===0?'첫 보스 등장! ':'')+'보스 우선 공격을 켜면 일반 적보다 보스를 먼저 공격합니다. 상단 ‘보스 우선’ 버튼을 활성화해 보세요.';if(pauseGuide('boss',msg))steps.add('boss');}else if(!steps.has('summon')&&engine.bossKills===1&&engine.bossSpawnCount===1&&engine.canQuickBoss&&!engine.unlockNotice){if(pauseGuide('summon',QUICK_BOSS_GUIDE))steps.add('summon');}else if(steps.has(1)&&!steps.has(5)){steps.add(5);showTutorial('강화를 계속하세요. 강화 합계 Lv.15에서 자동 강화가 열립니다.');}else if(lv>=AUTO_UPGRADE_LEVEL&&!steps.has(AUTO_UPGRADE_LEVEL)){if(pauseGuide('auto','잘하셨습니다! 자동 강화가 해금되었습니다. 이번에는 강화 아이콘을 길게 눌러 자동 강화를 켜 보겠습니다. 최대 3개까지 설정할 수 있습니다.'))steps.add(AUTO_UPGRADE_LEVEL);}else if(lv>=50&&!steps.has(50)){steps.add(50);showTutorial(steps.has('recruitDone')?'잘하셨습니다! 부하 영입을 해금했습니다. 이번에는 함대를 성장시켜 보겠습니다.':'잘하셨습니다! 부하 영입이 해금되었습니다. 이번에는 색깔 도형을 터치해 첫 부하를 영입해 보겠습니다.');}else if(engine.bossKills>=1&&!steps.has('buff')){if(pauseGuide('stats','이번에는 보스 처치로 얻은 버프와 전투 통계를 확인해 보겠습니다. 상단 통계 버튼을 눌러 보세요.'))steps.add('buff');}else if(engine.bossKills>=2&&!steps.has('trial')&&engine.lifeProgress.trials?.some(t=>t.status==='ready'||t.status==='active')&&!tutorialTimer.current){steps.add('trial');showTutorial('시련 보스의 체력과 제한 시간을 확인하세요. 제한 시간 안에 처치하면 부활 코어 1개를 얻습니다. '+REVIVAL_CORE_GUIDE);}}
      if(!shieldSeen.current&&(engine.shieldEncountered||engine.enemies.some(v=>v.alive&&v.trialArmor>0))){shieldSeen.current=true;engine.shieldHintSeen=true;showTutorial('🛡 보호막 적! 공격 1회마다 보호막 1 감소. 보호막을 없애야 체력이 줄어듭니다.');}
      if(!openGuideRef.current&&!engine.state.gameOver&&!engine.state.paused&&introStage.current!==2&&!guideAction.current&&!tutorialCurrent.current&&tutorialQueue.current.length){const next=tutorialQueue.current.shift();showTutorial(next.msg,next.duration,next.interactive);}
      for(const enemy of engine.enemies)if(enemy.trialId)enemy.trialLabel=({ko:'시련 보스',en:'Trial Boss',ja:'試練ボス',zh:'试炼首领',es:'Jefe de prueba',fr:'Boss d’épreuve',de:'Prüfungsboss',pt:'Chefe de desafio'})[locale]||'Trial Boss';setTime(Math.floor(engine.state.elapsedTime));syncLife(engine);syncQueue(engine);setBossKills(engine.bossKills);if(engine.bossKills>bossSeen.current){const labels={7:'챕터 2 진입!',9:'부하 슬롯 2 개방!',11:'부하 슬롯 3 개방!',13:'부하 슬롯 4 개방!',15:'부하 슬롯 5 개방!',17:'부하 슬롯 6 개방!'};const label=(!engine.betaMode&&labels[engine.bossKills])||(engine.bossKills%7===0?chapterLabel(chapterNumber(engine.bossKills),locale):null);if(label)setUnlockToast(label);bossSeen.current=engine.bossKills;}
      setScore(engine.state.score);
      setKills(engine.state.kills);
      setHp(Math.ceil(engine.player.hp));
      if(engine.lastHitTime>seenHitRef.current){seenHitRef.current=engine.lastHitTime;damageFlashRef.current?.animate?.([{opacity:0.72},{opacity:0}],{duration:320,easing:"ease-out"});}
      setGold(engine.gold);
      syncFleet(engine);
      setShop(engine.getShop());
      setMaxHp(Math.ceil(engine.player.maxHp));
      setWave(1 + Math.floor(engine.state.elapsedTime / 30));
      setLevel(engine.state.level);setRecruitUnlocked(engine.recruitmentUnlocked);setXpProgress(engine.state.xp/engine.state.xpToNextLevel);const left=Math.ceil(engine.nextBossTime-engine.state.elapsedTime);setBossCountdown(!engine.enemies.some(v=>v.alive&&v.isBoss&&!v.trialId)?Math.max(0,left):null);setBossColor(BOSS_COLOR_ORDER[engine.bossSpawnCount%BOSS_COLOR_ORDER.length]);
      if(engine.unlockNotice){setNotice('unlock');setFleetGuide(false);setGuidePlaying(false);}if(engine.rewardOptions){setRewardOptions(engine.rewardOptions);setFleetGuide(false);setGuidePlaying(false);}
      // V43 no persistent collection UI or collection profile writes.
      if(engine.running&&!engine.state.gameOver&&Date.now()-lastSave.current>=30000){lastSave.current=Date.now();safeSave();}
      if (engine.state.gameOver) {
        setManualPause(false);setMenuOpen(false);setSettingsOpen(false);setFleetGuide(false);setGuidePlaying(false);cancelDiscard();cancelMerge();setNotice(null);setRewardOptions(null);setExitOpen(false);setDetailOpen(false);
        if(!resultRecorded.current){resultRecorded.current=true;const best=profileBest.current,shards=runShardReward({time:engine.state.elapsedTime,bossKills:engine.bossKills,relicCount:engine.lifeProgress.relicCount,beta:engine.betaUsed});setResult({shards,score:engine.state.score,kills:engine.state.kills,level:engine.state.level,time:Math.floor(engine.state.elapsedTime),bossKills:engine.bossKills,recruits:engine.fleet.captureCount,gold:engine.totalGold,bonusGold:engine.bonusGold,damageStats:{...engine.damageStats},hex:engine.fleet.units.filter(u=>u.shape==='hexagon').length,beta:engine.betaUsed,record:!engine.betaUsed&&engine.state.score>best});if(!engine.betaUsed)profileBest.current=Math.max(best,engine.state.score);if(!engine.betaUsed)onProfile?.({best:profileBest.current,finishedRun:{id:engine.runId,shards}});onClear?.();}
            setStatus("GAME OVER");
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

  const goldParts = new Intl.NumberFormat(locale, {minimumFractionDigits:1,maximumFractionDigits:1}).formatToParts(gold);
  const hideGoldFraction = goldParts.at(-1)?.value === '0';

  return localizeTree(
    <main ref={screenRef} onPointerDown={unlockMusic} className={`tower-screen ${started ? "tower-active" : ""} ${fullscreen?"tower-fullscreen":""}`}>
      <div ref={damageFlashRef} className="tower-damage-flash" aria-hidden="true"/>
      <div className="tower-shell">
        <header className="tower-top" data-tutorial-reading={guideReading.current||undefined}>
          <div className="real-time-clock v53-clock" aria-label="현재 시각">{clock}</div>
          <div className="tower-title v43-title"><button className="tower-guide-button" onClick={toggleGuide} disabled={!started||Boolean(notice||rewardOptions||exitOpen||detailOpen)} aria-label="게임 설명">설명</button><strong className="rush-wordmark">✦ STAR RUSH {betaMode?"BETA":"✦"}</strong><div className="tower-actions"><button type="button" ref={relicButton} className="v41-relic-button" onClick={openRelics} disabled={!started||fleetGuide||menuOpen||Boolean(notice||rewardOptions||exitOpen||detailOpen)} aria-label="유물 현황">✦ 유물 {life.relicCount||0}/11</button><button type="button" className="v49-fullscreen-toggle" onClick={toggleFullscreen} aria-label={fullscreen?'전체화면 해제':'전체화면 전환'} title={fullscreen?'전체화면 해제':'전체화면 전환'} aria-pressed={fullscreen}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{fullscreen?<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>:<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>}</svg></button><button className="tower-pause-button" onClick={openMenu} disabled={!started||fleetGuide||Boolean(notice||rewardOptions||exitOpen||detailOpen)} aria-label="메뉴">☰</button></div></div>
          {screenHint && <div className="screen-hint" role="status">{screenHint}<button onClick={()=>setScreenHint("")}>×</button></div>}
          <div className="compact-status"><span>{chapterLabel(chapterNumber(bossKills),locale)} · {chapterProgress(bossKills)}/7</span><span>{String(Math.floor(time/60)).padStart(2,"0")}:{String(time%60).padStart(2,"0")}</span><b>{score.toLocaleString(locale)} <small>PTS</small></b>{recruitUnlocked&&<span>Lv.{level}</span>}</div>
          <div className="tower-vitals"><div className="tower-hp" role="meter" aria-label="체력" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={hp}><div style={{width:`${Math.max(0,Math.min(100,hp/maxHp*100))}%`}}/><span className="v52-hp-value">♥ {hp}/{maxHp} <small>+{(engineRef.current?.healRate||0).toLocaleString(locale,{maximumFractionDigits:2})}/s</small></span></div><div className="tower-speed" role="group" aria-label="게임 배속"><button type="button" onClick={togglePause} aria-label={manualPause?'전투 계속하기':'일시정지'} aria-pressed={manualPause} disabled={!started||fleetGuide||menuOpen||Boolean(notice||rewardOptions||exitOpen||detailOpen)}>{manualPause?'▶':'Ⅱ'}</button>{[.5,1,2,3,4,5].map(n=><button key={n} type="button" data-speed-choice aria-pressed={speed===n} disabled={!started||manualPause||fleetGuide||menuOpen||Boolean(notice||rewardOptions||exitOpen||detailOpen)} data-locked={!(life.speeds||[.5,1]).includes(n)} title={!(life.speeds||[.5,1]).includes(n)?speedUnlockText(n):'×'+n} onClick={()=>changeSpeed(n)}>×{n}</button>)}</div></div>
          {<div className="tower-life compact-life v56-status-grid" style={{display:"grid",gridTemplateColumns:`repeat(${1+(bossKills>=1?1:0)+(guideVisible("boss")?1:0)+((guideVisible("summon")||engineRef.current?.bossKills>=1)?1:0)+(guideVisible("buff")?2:0)}, minmax(0,1fr))`,gap:4,padding:4,alignItems:"stretch",background:"transparent",border:0}}><style>{` .v56-status-grid > .v56-hud-cell{box-sizing:border-box;min-width:0;width:100%;height:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:2px;border:1px solid #52647d;border-radius:6px;background:#192538;color:#b9c9df;font-size:10px;line-height:1.1;white-space:nowrap;font-weight:700} .v56-status-grid > .v56-hud-cell > b{font-size:12px;font-weight:900;color:#edf4ff;line-height:1.15} .v56-status-grid > strong.v56-hud-cell > b{color:#d7b7ff} .v56-status-grid > b.v56-hud-cell > b{color:#ffe1a0} .v56-status-grid > button.v43-toggle[aria-pressed=true]{background:#51213f;border-color:#eb70ac;color:#ffd0e8;box-shadow:inset 0 0 10px #db528b30,0 0 7px #db528b35} .v56-status-grid > button.v43-toggle[aria-pressed=true] > b{color:#ff9dcc} .v56-status-grid > button.v43-toggle[aria-pressed=false]{background:#292330;border-color:#695568;color:#ba9eb1;box-shadow:none} .v56-status-grid > button.v43-toggle[aria-pressed=false] > b{color:#a78b9f} .v56-status-grid > button.v56-hud-cell:active{transform:scale(.96)} .v56-status-grid > .v56-hud-cell small{font-size:8px} .v56-status-grid > button.v58-auto-summon[aria-pressed=true]{background:#183c35;border-color:#5ee2ae;color:#baf8db;box-shadow:0 0 7px #5ee2ae35}.v56-status-grid > button.v58-auto-summon[aria-pressed=true]>b{color:#7df4bd}.v56-status-grid > button.v58-auto-summon[aria-pressed=false]{background:#25322f;border-color:#52665c;color:#9cb9ab}.v56-status-grid > button.v58-auto-summon[aria-pressed=false]>b{color:#9cb9ab}.v56-status-grid > button:disabled{opacity:.65}`}</style><strong className="v56-hud-cell"><span>✦ 부활 코어</span><b>{life.lives}/5{life.invulnerable>0&&<small> · 🛡{life.invulnerable}s</small>}</b></strong>{bossKills>=1&&<button type="button" className="v43-toggle v56-hud-cell v58-auto-summon" aria-label="버프 자동선택" aria-pressed={autoReward} disabled={!!(selectedReward||rewardOptions||exitOpen||notice||menuOpen||fleetGuide||detailOpen)} onClick={()=>setAutoReward(v=>!v)}><span style={{fontSize:9,whiteSpace:"normal",textAlign:"center",lineHeight:1.05}}>버프 자동선택</span><b>{autoReward?"ON":"OFF"}</b></button>}{guideVisible('boss')&&<button className="v43-toggle v56-hud-cell" data-boss-guide={guideAction.current==='boss'?'true':undefined} aria-pressed={!!engineRef.current?.bossPriority} onClick={()=>{const e=engineRef.current;if(e&&!guideReading.current){e.bossPriority=guideAction.current==='boss'?true:!e.bossPriority;syncLife(e);if(guideAction.current==='boss')finishGuide();safeSave();}}}><span>보스 우선</span><b>{engineRef.current?.bossPriority?"ON":"OFF"}</b></button>}{(guideVisible('summon')||engineRef.current?.bossKills>=1)&&<button type="button" className="v43-toggle v56-hud-cell v58-auto-summon" aria-pressed={!!engineRef.current?.autoBossSummon} aria-label="보스 자동 소환" disabled={!started||!(engineRef.current?.bossKills>=1)} onClick={()=>{const e=engineRef.current;if(e){e.autoBossSummon=!e.autoBossSummon;syncLife(e);safeSave();}}}><span>보스 자동소환</span><b>{engineRef.current?.autoBossSummon?'ON':'OFF'}</b></button>}{guideVisible('buff')&&<button type="button" className="v51-buff-toggle v56-hud-cell" onClick={openBuffs} disabled={!started||!!(fleetGuide||menuOpen||notice||rewardOptions||exitOpen||detailOpen)} aria-label="버프 현황"><span>⚡ 버프</span><b>{Object.values(life.bossBuffs||{}).filter(n=>n>0).length}/6</b></button>}{guideVisible('buff')&&<button type="button" className="v51-buff-toggle v52-stats-toggle v56-hud-cell" data-boss-guide={guided&&!guideSkipped.current&&(guideAction.current==='stats'||(guideReading.current&&tutorial.includes("전투 통계")))?"true":undefined} onClick={openStats} disabled={!started||!!(fleetGuide||menuOpen||notice||rewardOptions||exitOpen||detailOpen||manualPause)} aria-label="전투 통계"><span>▤ 통계</span><b>보기</b></button>}</div>}

        </header>
        <div ref={arenaRef} className="tower-arena">
          {started&&guided&&!guideRunUsed&&!guideSkipped.current&&<button type="button" style={{position:'absolute',bottom:8,right:8,zIndex:guideReading.current?9001:12,padding:'7px 10px',border:'1px solid #8194ad',borderRadius:8,background:'#182638',color:'#fff',fontSize:12}} onClick={()=>{const reading=guideReading.current;guideSkipped.current=true;guideReading.current=false;introUntil.current=0;introStage.current=0;finishGuide();clearTimeout(tutorialTimer.current);tutorialTimer.current=null;tutorialQueue.current=[];tutorialCurrent.current='';setTutorial('');setGuideEnded(true);const e=engineRef.current;if(reading&&e&&!e.state.gameOver&&!e.rewardOptions&&!e.unlockNotice&&!exitOpen&&!fleetGuide&&!menuOpen&&!detailOpen){e.planning=false;e.resume();}}}>튜토리얼 종료</button>}{started&&(tutorial||(guided&&!guideRunUsed&&!guideSkipped.current&&guideSteps.current.has(5)&&!guideSteps.current.has(50)))&&<div className="v42-tutorial" role={guideReading.current?'button':'status'} tabIndex={guideReading.current?0:undefined} onClick={guideReading.current?acknowledgeTutorial:undefined} onKeyDown={ev=>{if(guideReading.current&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();acknowledgeTutorial();}}} style={{pointerEvents:guideReading.current?'auto':'none',cursor:guideReading.current?'pointer':'default',touchAction:'manipulation',fontSize:17,fontWeight:800,lineHeight:1.5,background:'#07111dee',whiteSpace:'pre-line',wordBreak:'keep-all',overflowWrap:'break-word',textWrap:'pretty'}}>{(()=>{const message=tutorial||(guideSteps.current.has(AUTO_UPGRADE_LEVEL)?'다음 목표: 강화 합계 Lv.50 · 부하 영입 해금':'다음 목표: 강화 합계 Lv.15 · 자동 강화 해금');if(!tutorial){return <><span>다음 목표:</span><span style={{display:'block',fontSize:13,lineHeight:1.4,color:'#ffdf82',fontWeight:700}}>{message.replace('다음 목표: ','')}</span></>;}if(locale!=='ko')return message;const lines=message.replace(/([.!?])\s+/g,'$1\n').replace('다음 목표: ','다음 목표:\n');const keywords=/(잘하셨습니다!|화면을 누른 채 움직여|화면을 누른 채 움직이면|수동으로 조준|자동으로 적을 공격|골드를 모아|‘보스 우선’ 버튼|보스 우선 공격|즉시 소환 버튼|하단 강화 버튼|강화 아이콘을 길게|강화 합계 Lv\.\d+|자동 강화|부하 영입|최대 3개|부활 코어|체력과 제한 시간|공격 1회마다 보호막 1 감소|보호막을 없애야|전투 통계|골드를 얻습니다)/g;return lines.split(keywords).map((part,i)=>i%2?<span key={i} style={{color:'#ffdf82',fontWeight:800}}>{part}</span>:part);})()}{guideReading.current&&<span style={{display:'block',fontSize:11,color:'#a6dbef',marginTop:5}}>화면 어디든 터치하여 계속</span>}</div>}
          {started&&guideAction.current==='summon'&&<div role="button" aria-label="화면 아무 곳이나 터치하여 즉시 소환하고 계속하기" onClick={quickBoss} style={{position:'fixed',inset:0,zIndex:9000,background:'transparent',touchAction:'manipulation'}}/>}{started&&lockToast&&<div className="v37-lock-toast" role="status">{lockToast}</div>}

          {started&&guideVisible('trial')&&(()=>{const trials=life.trials||[],won=trials.filter(t=>t.status==='won').length,t=trials.find(t=>t.status==='active')||trials.find(t=>t.status==='ready'),e=engineRef.current,active=t?.status==='active',enemy=active?e?.enemies.find(v=>v.alive&&v.trialId===t.id):null,armor=t?(active?(enemy?.trialArmor||0):t.armor||0):0,blocked=manualPause||!!(fleetGuide||menuOpen||exitOpen||notice||rewardOptions||detailOpen)||!!e?.state.paused||!!e?.enemies.some(v=>v.alive&&v.isBoss),hpNow=t?(active?Math.ceil(enemy?.hp??t.hp):t.hp):0;return <div className="v60-trial-hud" aria-label="시련 현황"><style>{`
.v60-trial-hud{position:absolute;right:5px;top:5px;z-index:5;width:max-content;max-width:calc(100% - 12px);padding:4px 6px;border:1px solid #47617c80;border-radius:7px;background:rgba(16,27,44,.76);color:#dce9f8;font-size:11px;line-height:1.25;font-variant-numeric:tabular-nums}
.v60-trial-hud .v60-trial-top,.v60-trial-hud .v60-trial-info,.v60-trial-hud .v60-trial-extra{display:flex;align-items:center;justify-content:space-between;gap:7px}
.v60-trial-hud .v60-trial-toggle{display:flex;align-items:center;gap:4px;padding:2px 0;background:none;border:0;color:#cbdcf0;font-size:11px;font-weight:700;white-space:nowrap;touch-action:manipulation}
.v60-trial-hud .v60-trial-help{width:20px;height:20px;flex:none;display:grid;place-items:center;padding:0;border:1px solid #6385a9;border-radius:50%;background:#203a54;color:#e0f1ff;font-size:12px;font-weight:800;touch-action:manipulation}.v60-trial-hud .v60-trial-help:disabled{opacity:.45}
.v60-trial-hud .v60-trial-time{color:#e6f1ff;font-weight:800;white-space:nowrap}.v60-trial-hud .v60-trial-time[data-urgent=true]{color:#ff7b86}
.v60-trial-hud .v60-trial-info{margin-top:2px;gap:6px}.v60-trial-hud .v60-trial-hp{font-weight:700;color:#ffe0a0;white-space:nowrap}.v60-trial-hud .v60-trial-armor{color:#a6c9ef;font-size:10px;white-space:nowrap}
.v60-trial-hud .v60-trial-start{border:1px solid #5b8dc3;background:#25496d;color:#e6f3ff;border-radius:4px;padding:4px 8px;font-size:11px;font-weight:700;line-height:1.15;white-space:nowrap;touch-action:manipulation}.v60-trial-hud .v60-trial-start:disabled{opacity:.48}
.v60-trial-hud .v60-trial-active{color:#80d8b0;font-size:10px;white-space:nowrap}
.v60-trial-hud .v60-trial-extra{border-top:1px solid #47617c66;margin-top:4px;padding-top:4px;flex-direction:column;align-items:stretch;gap:4px}
.v60-trial-hud .v53-trial-dots{margin:0}.v60-trial-hud .v53-trial-auto{justify-content:flex-start;font-size:11px}
`}</style><div className="v60-trial-top"><button type="button" className="v60-trial-toggle" onClick={()=>setTrialExpanded(v=>!v)} aria-expanded={trialExpanded} aria-label="시련 상세 정보 및 자동 도전 설정">시련 {won}/5 <span aria-hidden="true">{trialExpanded?'▴':'▾'}</span></button>{t&&<b className="v60-trial-time" data-urgent={t.left<=10} aria-label={active?'전투 남은 시간':'도전 가능 남은 시간'}>{Math.floor(t.left/60)}:{String(t.left%60).padStart(2,'0')}</b>}<button type="button" className="v60-trial-help" aria-label="시련 도움말" disabled={!!(fleetGuide||menuOpen||notice||rewardOptions||exitOpen||detailOpen||manualPause||guideAction.current||e?.state.paused)} onClick={openTrialHelp}>?</button></div>{t?<div className="v60-trial-info"><span className="v60-trial-hp" title={active?'현재 보스 체력':'시련 '+t.id+' 보스 체력'}>HP {hpNow.toLocaleString(locale)}{active?' / '+(enemy?.maxHp??t.hp).toLocaleString(locale):''}</span>{armor>0&&<span className="v60-trial-armor">🛡 {armor}</span>}{active?<span className="v60-trial-active">전투 중</span>:<button type="button" className="v60-trial-start" disabled={blocked} title={blocked?'전투 중에는 도전할 수 없습니다.':'시련 '+t.id+' 도전'} onClick={()=>{const e=engineRef.current;if(e?.startTrial(t.id)){syncLife(e);safeSave();}}}>도전</button>}</div>:<small style={{color:'#9fb1c7'}}>{won===trials.length&&trials.length?'전체 완료':'도전 종료'}</small>}{trialExpanded&&<div className="v60-trial-extra">{t&&<small style={{color:'#a9bed6'}}>시련 {t.id} · {active?'전투 제한':'도전 마감'}</small>}<div className="v53-trial-dots">{trials.map(t=><span key={t.id} data-status={t.status} title={'시련 '+t.id}>{t.id}</span>)}</div><label className="v53-trial-auto"><input type="checkbox" defaultChecked={!!e?.autoTrial} onChange={ev=>{const e=engineRef.current;if(e){e.autoTrial=ev.target.checked;safeSave();}}}/>자동 도전</label></div>}</div>;})()}

          {started&&unlockToast&&<div className="boss-unlock-toast" role="status">✦ {unlockToast}</div>}
          {started&&lifeEvent&&<div className="life-event" role="status"><strong>{lifeEvent.kind==="revive"?"부활 성공!":lifeEvent.kind==='relic'?lifeEvent.relics[0].name+' 유물 해금!':'부활 코어 획득!'}</strong><span>{lifeEvent.kind==="revive"?`DMG ×${lifeEvent.value.toLocaleString(locale)}`:`✦ +${lifeEvent.value}`}</span>{lifeEvent.kind==='relic'&&lifeEvent.relics?.map(r=><small key={r.id}>{r.effect}</small>)}{lifeEvent.kind==='earned'&&<small>사망 시 1회 부활 · 부활 후 모든 공격 피해 ×2</small>}</div>}
          <canvas ref={canvasRef} width={GAME_CONFIG.width} height={GAME_CONFIG.height} onPointerDown={captureEnemy} onPointerMove={moveAim} onPointerUp={releaseAim} onPointerCancel={releaseAim} onLostPointerCapture={releaseAim} style={{touchAction:'none'}} aria-label="전투 화면: 색상 도형을 터치해 영입. 흰색 원형은 영입 불가" />
          {started&&<div className="v61-left-hud">
          {started&&guideVisible('summon')&&bossCountdown!==null&&!rewardOptions&&!exitOpen&&<div className="v50-next-boss"><span style={{color:BOSS_COLORS[bossColor].hex}}>{BOSS_COLORS[bossColor].name} 보스 · {bossCountdown}초</span><button type="button" disabled={manualPause||!!(menuOpen||fleetGuide||detailOpen||notice)} data-summon-guide={guideAction.current==='summon'||undefined} onClick={quickBoss}>⚡ 즉시 소환</button></div>}
          {started && abilities.length > 0 && <aside className="fleet-ability-hud" aria-label="활성 부하 특수능력"><button type="button" className="ability-hud-toggle" aria-expanded={abilitiesExpanded} onClick={()=>setAbilitiesExpanded(value=>!value)}>특수 능력 {abilities.length}개 {abilitiesExpanded?'접기':'보기'}</button>{abilitiesExpanded&&<div className="ability-hud-list">{abilities.map(a=><div key={a.id} style={{color:a.id==='black'?'#c4c7e3':COLORS[a.id]?.hex||'#ffd66b'}}><span className="ability-dot">●</span> {a.label}</div>)}</div>}</aside>}
          </div>}
          {started&&recruitUnlocked&&fleet.length===0&&recruitQueue.length===0&&<div className="recruit-first-hint">{gold<captureCost?`영입 골드 ${captureCost.toLocaleString()} 필요 · 적을 처치하세요`:"전투 화면의 색깔 도형을 직접 터치하세요"}</div>}
          {!started && (
            <div style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              background: "rgba(8,11,24,0.82)"
            }}>
              <h2 style={{
                color: "#8cecff",
                letterSpacing: "3px"
              }}>
                {gameOver ? "MISSION ENDED" : "READY TO FIGHT?"}
              </h2>

              {gameOver&&result&&<div className="v20-result"><strong>{result.score.toLocaleString()} SCORE</strong>{result.record&&<b>개인 최고 기록!</b>}{result.beta&&<b>베타 테스트 · 기록 제외</b>}{!result.beta&&<b className="v47-result-shards">✦ 별의 조각 {result.shards||0}개 획득</b>}<small>생존 {Math.floor(result.time/60)}m {result.time%60}s · Lv.{result.level}</small><small>적 {result.kills} · 보스 {result.bossKills} · 영입 {result.recruits}회</small><small>육각 {result.hex}/6 · 누적 골드 {result.gold.toLocaleString(locale,{maximumFractionDigits:1})}</small><small>추가 골드 {Number((result.bonusGold||0).toFixed(1))}</small><div style={{maxHeight:100,overflowY:'auto'}}>{Object.entries(result.damageStats||{}).sort((a,b)=>b[1]-a[1]).map(([name,d])=><div key={name}>{name} · 피해 {Number(d.toFixed(1))} · DPS {Number((d/Math.max(1,result.time)).toFixed(1))}</div>)}</div><small>부활 코어 {life.lives}개 남음 · 총 획득 {life.earned} · 사용 {life.used}</small><small>DMG ×{life.multiplier.toLocaleString()}</small>{life.lives>0&&<button type="button" className="core-revive-button" onClick={()=>applyRevive(engineRef.current)}>부활 코어 {life.lives}개로 다시 부활</button>}</div>}

              {false && gameOver && !revived && (
                <div style={{display:"grid",gap:"8px",maxWidth:"90%",justifyItems:"center"}}>
                  <p style={{margin:"0",fontSize:"13px",color:"#d6e9ff"}}>한 판에 1회 · 체력 100% 회복 · 10초 무적<br />기존 점수·부하 및 강화 유지</p>
                  {rewardStatus === "available" && <button onClick={watchReward} style={{background:"#ffd66b",color:"#171324",border:0,borderRadius:"10px",padding:"13px 18px",fontWeight:800,cursor:"pointer"}}>{isTestReward ? "▶ 테스트 광고로 부활" : "▶ 광고 보고 부활"}</button>}
                  {rewardStatus === "test" && <div style={{padding:"12px",background:"#20243a",borderRadius:"10px",display:"grid",gap:"8px"}}>
                    <strong>모의 광고 (실제 광고 아님)</strong>
                    <span>{testSeconds > 0 ? `${testSeconds}초 후 부활 가능` : "테스트 시청 완료"}</span>
                    {testSeconds === 0 && <button onClick={() => applyRevive(engineRef.current)}>부활하기</button>}
                    <button onClick={() => setRewardStatus("available")}>광고 취소</button>
                  </div>}
                  {rewardStatus === "unavailable" && <><small>현재 시청 가능한 광고가 없습니다.</small><button onClick={() => setRewardAttempt((n) => n + 1)}>광고 다시 확인</button></>}
                  {rewardStatus === "loading" && <small>광고 확인 중...</small>}
                  {rewardStatus === "watching" && <small>광고 시청 중...</small>}
                </div>
              )}
              <button
                disabled={rewardStatus === "watching" || rewardStatus === "test"}
                onClick={startGame}
                style={{
                  marginTop: "15px",
                  background: "#8cecff",
                  color: "#080b18",
                  border: "none",
                  borderRadius: "10px",
                  padding: "14px 32px",
                  fontSize: "16px",
                  fontWeight: "bold",
                  cursor: "pointer"
                }}
              >
                {gameOver ? "PLAY AGAIN" : "START GAME"}
              </button>
              {gameOver && (
                <button disabled={rewardStatus === "watching" || rewardStatus === "test"} onClick={onExit} style={{
                  marginTop: "10px", background: "#20243a", color: "white",
                  border: "1px solid #566080", borderRadius: "10px",
                  padding: "12px 28px", fontSize: "15px", fontWeight: "bold"
                }}>
                  MAIN MENU
                </button>
              )}
            </div>
          )}
        </div>
        <div className={`fleet-controls ${controlsCollapsed?"fleet-controls-collapsed":""} ${controlMode===1?"v54-mid":controlMode===2?"v54-mini":""}`}>

          <div className="v55-gold-focus" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,padding:'5px 10px',margin:'2px 8px',borderRadius:9,background:'rgba(255,193,64,.10)',border:'1px solid rgba(255,193,64,.45)',color:'#ffdc73',fontVariantNumeric:'tabular-nums'}}><span style={{fontSize:11,fontWeight:700}}>◆ GOLD</span><strong style={{fontSize:23,lineHeight:1.15,color:'#ffe18a',textShadow:'0 0 9px rgba(255,193,64,.35)'}}>{goldParts.map(({ type, value }, index) => (
              <span key={index} style={hideGoldFraction && (type === 'decimal' || type === 'fraction') ? {visibility:'hidden'} : undefined}>{value}</span>
            ))}</strong><small style={{fontSize:11,color:'#e5c87b'}}>+{(engineRef.current?.goldRate||0).toLocaleString(locale,{maximumFractionDigits:2})}/s</small></div><div className="fleet-control-tabs v40-tabs v42-tabs"><span style={{display:'flex',flexDirection:'column',alignItems:'flex-start',gap:3,minWidth:0}}><span>⚡ 강화 {shop.reduce((n,v)=>n+(v.level||0),0)}{recruitUnlocked&&<> · 부하 {fleet.length}/{engineRef.current?.slotCapacity??0}</>}</span>{engineRef.current?.autoUpgradeUnlocked&&(()=>{const used=Math.min(3,engineRef.current.autoUpgrades.size);return <span className="v62-auto-slots" role="status" aria-label={'자동 강화 '+used+'/3 · 빈 슬롯 '+(3-used)+'개'} title="강화 아이콘을 길게 눌러 자동 강화 설정"><style>{`
.v62-auto-slots{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;font-size:10px;line-height:1.2;color:#8ee5d6}
.v62-auto-empty{display:inline-block;flex:none;width:12px;height:12px;box-sizing:border-box;border:1.5px dashed #60e6ce;border-right-color:transparent;border-radius:50%;opacity:.5;animation:v43-spin 4s linear infinite}
@media(prefers-reduced-motion:reduce){.v62-auto-empty{animation:none;border-right-color:#60e6ce}}
`}</style><span>자동 {used}/3</span>{Array.from({length:3-used},(_,i)=><i className="v62-auto-empty" key={i} aria-hidden="true"/>)}</span>;})()}</span><small className="v54-unlock" style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:2,lineHeight:1.3,whiteSpace:'normal',textAlign:'right',fontSize:11}}>{!engineRef.current?.autoUpgradeUnlocked?<><strong style={{color:'#ffe28a'}}>강화 합계 Lv.{AUTO_UPGRADE_LEVEL} 달성 시 자동 강화 해금</strong><span style={{color:'#b5cbe3'}}>현재 {Math.min(AUTO_UPGRADE_LEVEL,engineRef.current?.totalUpgradeLevel||0)}/{AUTO_UPGRADE_LEVEL}</span></>:!recruitUnlocked?<><strong style={{color:'#ffe28a'}}>강화 합계 Lv.{RECRUIT_UPGRADE_LEVEL} 달성 시 부하 영입 해금</strong><span style={{color:'#b5cbe3'}}>현재 {Math.min(RECRUIT_UPGRADE_LEVEL,engineRef.current?.totalUpgradeLevel||0)}/{RECRUIT_UPGRADE_LEVEL}</span></>:<><strong style={{color:'#ffe28a'}}>Lv.{(Math.floor((engineRef.current?.totalUpgradeLevel||0)/100)+1)*100} 달성 시 본체 진화</strong><span style={{color:'#b5cbe3'}}>기본 최대 체력 +100</span></>}</small></div>
          {controlsCollapsed&&started&&<div className="v48-compact-upgrades" style={{paddingBottom:12}} role="group" aria-label="빠른 강화"><style>{`
@keyframes upgrade-guide-orbit{to{transform:rotate(360deg)}}
.v48-compact-orb[data-guide=true]::after{content:'';position:absolute;inset:-4px;border:2px solid #ffdf82;border-right-color:transparent;border-bottom-color:#ffbd5260;border-radius:50%;box-shadow:0 0 7px #ffce65a0;pointer-events:none;animation:upgrade-guide-orbit 1.1s linear infinite;z-index:2}
@media(prefers-reduced-motion:reduce){.v48-compact-orb[data-guide=true]::after{animation:none;border-color:#ffdf82}}
`}</style>{availableShop(shop).map(item=><button type="button" key={item.id} className="v48-compact-button" aria-label={item.name+' Lv.'+item.level+' · 터치 강화, 길게 눌러 자동 강화'} aria-pressed={!!item.auto} data-locked={item.locked?'true':undefined} data-capped={item.capped?'true':undefined} disabled={!started||!!(fleetGuide||menuOpen||detailOpen||exitOpen||notice||rewardOptions)} onContextMenu={ev=>ev.preventDefault()} onPointerDown={ev=>startHold(ev,item.id,'compact')} onPointerUp={stopHold} onPointerCancel={ev=>stopHold(ev,true)} onLostPointerCapture={ev=>stopHold(ev,true)} onClick={ev=>{if(ev.detail===0&&buyUpgrade(item.id))safeSave();}}><span className="v48-compact-orb" data-guide={guided&&!guideRunUsed&&!guideSkipped.current&&guideAction.current==='buy'&&!item.locked&&!item.capped&&Number.isFinite(item.cost)&&gold>=item.cost&&!(fleetGuide||menuOpen||detailOpen||exitOpen||notice||rewardOptions)?'true':undefined} data-affordable={!item.locked&&!item.capped&&gold>=item.cost?'true':'false'} data-auto={item.auto&&!item.capped?'true':undefined} ref={node=>{if(node&&item.pulse&&node.dataset.lastPulse!==String(item.pulse)){node.dataset.lastPulse=String(item.pulse);node.animate?.([{transform:'scale(1)'},{transform:'scale(1.2)',offset:.45},{transform:'scale(1)'}],{duration:200,easing:'ease-out'});}}}><span className="v43-orb-icon"><UpgradeGlyph id={item.id}/></span>{item.locked&&<span className="v48-lock">🔒</span>}</span><span className="v48-compact-name" style={{fontSize:11}}>{SHORT_UPGRADE_NAMES[item.id]}</span><small className="v54-upgrade-value" title={String(item.value)}>{item.value}</small>{controlMode===1&&<small>{item.capped?'MAX':'Lv.'+item.level} · <span style={{color:'#ffdc73'}}>◆</span><span style={{color:!item.capped&&gold<item.cost?'#ff626b':'#ffdc73'}}>{item.cost}</span></small>}</button>)}</div>}
          <div id="fleet-controls-panels" className="fleet-controls-panels" hidden={controlsCollapsed}>
        <section className={`command-dock ${recruitUnlocked?"":"early-upgrades"}`} aria-label="실시간 강화">
          <div className="command-caption"><strong>강화</strong></div>
          <div className="v39-console">
            <img className="v39-art" src="/upgrade-cockpit.svg" alt="" draggable="false"/>
            {availableShop(shop).map((item,i,arr)=>{const split=Math.ceil(arr.length/2),left=i<split,n=left?split:arr.length-split,j=left?split-1-i:i-split,f=n>1?j/(n-1):.5;const selected=(availableShop(shop).find(v=>v.id===upgradeChoice)||arr[0])?.id===item.id;return <button key={item.id} className="v39-orb" data-auto={item.auto&&!item.capped?"true":undefined} ref={node=>{if(node&&item.pulse&&node.dataset.lastPulse!==String(item.pulse)){node.dataset.lastPulse=String(item.pulse);node.animate?.([{transform:"translate(-50%,-50%) scale(1)"},{transform:"translate(-50%,-50%) scale(1.2)",offset:.45},{transform:"translate(-50%,-50%) scale(1)"}],{duration:200,easing:"ease-out"});}}} onContextMenu={ev=>ev.preventDefault()} style={{left:(50+(left?-1:1)*(24+20*f))+'%',top:(14+68*f)+'%'}} aria-label={`${item.name} Lv.${item.level}`} data-locked={item.locked?'true':undefined} aria-pressed={selected} disabled={!started||fleetGuide} onPointerDown={ev=>startHold(ev,item.id,true)} onPointerUp={stopHold} onPointerCancel={ev=>stopHold(ev,true)} onLostPointerCapture={ev=>stopHold(ev,true)} onClick={ev=>{if(ev.detail===0)setUpgradeChoice(item.id);}}><span className="v43-orb-icon"><UpgradeGlyph id={item.id}/></span><span key={item.pulse} className="v44-pulse-ring" aria-hidden="true"/><small className="v41-orb-level" data-max={item.capped?'true':undefined}>{item.capped?'MAX':item.level}</small></button>;})}
            {(()=>{const item=availableShop(shop).find(v=>v.id===upgradeChoice)||availableShop(shop)[0];return item&&<div className="v39-content"><div className="v39-main-icon"><UpgradeGlyph id={item.id}/></div><strong>{item.name} 강화</strong><div className="v39-divider"/><span>Lv. {item.level} <em>→ Lv. {item.capped?item.level:item.level+1}</em></span><span>{item.value} <em>→ {item.capped?item.value:item.next}</em></span><button className="v39-buy" disabled={!started||fleetGuide||item.locked||item.capped} onPointerDown={ev=>startHold(ev,item.id)} onPointerUp={stopHold} onPointerCancel={ev=>stopHold(ev,true)} onLostPointerCapture={ev=>stopHold(ev,true)} onClick={ev=>{if(ev.detail===0)buyUpgrade(item.id);}}>{item.locked?'🔒 유물 해금':item.capped?'MAX':<><span style={{color:'#ffdc73'}}>◆</span> <span style={{color:gold<item.cost?'#ff626b':'#ffdc73'}}>{item.cost.toLocaleString(locale)}</span> <b>강화</b></>}</button></div>;})()}
          </div>
        </section>
          </div>

        </div>
      </div>
      {started&&manualPause&&!gameOver&&!fleetGuide&&!menuOpen&&!exitOpen&&!notice&&!rewardOptions&&!detailOpen&&<button type="button" className="v52-pause-screen" aria-label="화면 아무 곳이나 터치하여 계속하기" onPointerDown={ev=>ev.stopPropagation()} onPointerUp={ev=>ev.stopPropagation()} onClick={ev=>{ev.stopPropagation();togglePause();}}><span className="v52-pause-icon">Ⅱ</span><strong>일시정지</strong><small>화면 아무 곳이나 터치하여 계속하기</small></button>}
      {menuOpen&&!settingsOpen&&!betaAchievementsOpen&&!exitOpen&&started&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>메뉴</h2><button onClick={closeMenu}>▶ 게임 계속하기</button><button onClick={()=>setSettingsOpen(true)}>⚙ 설정</button>{betaMode&&<button onClick={()=>setBetaAchievementsOpen(true)}>🏆 베타 업적 · ✦ {betaProfile.starShards.toLocaleString(locale)}</button>}<button onClick={requestExit}>게임 종료</button></div></div>}
      {betaMode&&betaAchievementsOpen&&menuOpen&&!exitOpen&&<Achievements ids={betaProfile.achievements} levels={betaProfile.achievementLevels} shards={betaProfile.starShards} onToggle={id=>changeBetaAchievements(id)} onUpgrade={id=>changeBetaAchievements(id,true)} onClose={()=>setBetaAchievementsOpen(false)}/>}
      {settingsOpen&&<SettingsPanel locale={locale} onLanguage={onLanguage} audio={audio} onAudio={changeAudio} onClose={()=>setSettingsOpen(false)}/>}
      {fleetGuide==='stats'&&started&&!exitOpen&&<BattleStats stats={engineRef.current?.battleStats} onClose={toggleGuide} locale={locale}/>}
      {fleetGuide==='buffs'&&started&&!exitOpen&&<div className="v20-overlay"><div className="v20-modal v51-buff-panel" role="dialog" aria-modal="true" aria-label="버프 현황"><h2>⚡ 버프 현황</h2><p>이번 판 누적 효과 · 유물 및 영구 업적 별도</p><div className="v51-buff-list">{Object.entries(BOSS_BUFFS).map(([id,b])=>{const n=life.bossBuffs?.[id]||0,max=bossBuffGain(id,1,life.bossBuffs||{})<=1e-9;return <div className="v51-buff-row" key={id} data-active={n>0}><span>{b.name} <small className="v53-buff-level">{bossBuffLevel(id,life.bossBuffs||{})}/{bossBuffMaxLevel(id)}</small></span><strong data-max={max}>+{Math.round(n*100)}%{max?' · MAX':''}</strong></div>;})}</div><button onClick={toggleGuide}>닫기</button></div></div>}
      {fleetGuide==='trialHelp'&&started&&!exitOpen&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true" aria-label="시련 안내" style={{maxHeight:'85dvh',overflowY:'auto',textAlign:'left'}}><h2 style={{textAlign:'center'}}>시련 안내</h2><p>시련은 영구 업적을 해금하며 성장한 뒤 도전하는 고난도 콘텐츠입니다. 각 시련은 한 판에 한 번만 도전할 수 있습니다.</p><p>도전 마감 전에 소환하고 전투 제한 시간 안에 처치하면 부활 코어 1개를 얻습니다. 자동 도전은 마감 직전 보스가 없는 경우에만 시도합니다.</p><p>{REVIVAL_CORE_GUIDE}</p><button type="button" onClick={toggleGuidePlay}>{guidePlaying?"전투 일시정지":"설명 보며 전투 재개"}</button><div style={{display:'grid',gap:7}}>{(life.trials||[]).map(t=><div key={t.id} style={{padding:'8px 10px',border:'1px solid #40526b',borderRadius:8,background:'#172337'}}><strong style={{color:BOSS_COLORS[t.color].hex}}>{t.id}. {t.name}</strong><div style={{fontSize:12,color:'#c6d8ed',marginTop:4}}>마감 {t.deadline/60}분 · 제한 {t.duration}초</div><div style={{fontSize:12,color:'#ffe0a0'}}>HP {t.hp.toLocaleString(locale)}{t.armor?' · 보호막 '+t.armor+'회':''}</div><small style={{color:'#b7c8de'}}>{['강력한 공격력','보호막은 공격 1회당 1 감소','초당 최대 체력 1.2% 회복','추가 적 소환','강력한 체력과 보호막'][t.id-1]}</small></div>)}</div><p style={{fontSize:12}}>업적 보너스와 본체 강화, 보스 버프, 부하 조합을 충분히 갖춘 뒤 도전하세요. 실패하거나 도전 기한이 지나면 다음 판에서 다시 도전할 수 있습니다.</p><button onClick={toggleGuide}>닫기</button></div></div>}
      {fleetGuide&&fleetGuide!=='buffs'&&fleetGuide!=='stats'&&fleetGuide!=='trialHelp'&&started&&<GameGuide onClose={toggleGuide} collection={collection} runSets={life.sets} core={{tier:engineRef.current?.coreTier,upgrades:engineRef.current?.totalUpgradeLevel,livesUsed:life.used,fleetSize:fleet.length}} onToggleRelic={betaMode?toggleBetaRelic:undefined} relicOnly={fleetGuide==="relics"} initialTab={fleetGuide==="collection"?"collection":fleetGuide==="relics"?"relics":"start"} inGame playing={guidePlaying} onTogglePlay={toggleGuidePlay} musicVolume={musicVolume} effectVolume={effectVolume} onAudioChange={changeAudio} locale={locale}/>}
      {exitOpen&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>게임을 종료하시겠습니까?</h2><p>{betaMode?"베타 테스트는 저장하거나 최고 기록에 반영하지 않습니다.":accountId?"진행 상황을 저장하고 메인 화면으로 이동합니다.":"현재 브라우저에 저장됩니다. 브라우저 데이터를 삭제하면 저장 내용이 사라질 수 있습니다. 계정 저장을 원하시면 로그인해 주세요."}</p>{screenHint&&<p role="status">{screenHint}</p>}<button disabled={savingExit} onClick={confirmExit}>{savingExit?'저장 중…':'저장하고 메인 메뉴'}</button><button disabled={savingExit} onClick={requestExit}>취소</button></div></div>}
      {!exitOpen&&notice==="unlock"&&started&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>영입 해금</h2><div className="recruit-tutorial-example" aria-hidden="true"><span style={{color:"#ff526a"}}>△</span><span style={{color:"#ffdf52"}}>△</span><span style={{color:"#56e58a"}}>△</span><span style={{color:"#4aa7ff"}}>△</span></div><p><strong>1. 전투 화면에서 움직이는 색깔 도형을 직접 터치하세요.</strong> 흰색 원형은 영입할 수 없습니다.</p><p><strong>2. 무료로 빈 슬롯에 부하를 장착합니다.</strong> 첫 영입 대상은 5초 동안 보호됩니다.</p><p><strong>3. 같은 색·도형을 영입하면 Lv.1씩 올라갑니다.</strong> 상위 도형을 직접 영입해야 교체됩니다.</p><button onClick={acknowledgeUnlock}>확인 · 첫 영입하기</button></div></div>}
      {!exitOpen&&!notice&&!rewardOptions&&detailOpen&&fleet[selectedSlot]&&started&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>{COLORS[fleet[selectedSlot].colorId].name} {SHAPES[fleet[selectedSlot].shape].name}</h2><p>{fleet[selectedSlot].details}</p><div className="v50-unit-stats"><div><span>현재 본체 강화</span><b>{fleet[selectedSlot].combat.description}</b></div>{fleet[selectedSlot].level<10&&<div><span>다음 레벨</span><strong>{fleet[selectedSlot].nextCombat.description}</strong></div>}</div><p>{fleet[selectedSlot].level>=10?'MAX':'Lv.'+fleet[selectedSlot].level} · 같은 색·도형 영입 시 레벨 +1. 상위 도형을 직접 영입하면 교체됩니다.</p><p className="v49-detail-xp">{fleet[selectedSlot].level>=10?'경험치 MAX':('경험치 '+Math.floor(fleet[selectedSlot].xp)+' / '+Math.ceil(fleet[selectedSlot].goal))}</p>{discardTarget?<><p>이 부하를 방출하시겠습니까?</p><button onClick={()=>{const e=engineRef.current;if(e.fleet.units.includes(discardTarget.unit)){e.fleet.units=e.fleet.units.filter(u=>u!==discardTarget.unit);e.fleet.selected=-1;syncFleet(e);setDetailOpen(false);if(!manualPause)e.resume();safeSave();}cancelDiscard();}}>방출 확정</button><button onClick={cancelDiscard}>취소</button></>:<button onClick={()=>{const e=engineRef.current,u=e.fleet.units[selectedSlot];if(u)setDiscardTarget({index:selectedSlot,unit:u});}}>부하 방출</button>}<button onClick={()=>{cancelDiscard();setDetailOpen(false);if(!manualPause)engineRef.current?.resume();}}>닫기</button></div></div>}
      {!exitOpen&&!notice&&rewardOptions&&started&&<div className="v20-overlay"><div className="v20-modal v50-boss-reward" style={{touchAction:'manipulation'}} data-strong={engineRef.current?.bossReward?.multiplier===3} role="dialog" aria-modal="true"><style>{`@keyframes v55-reward-press{0%{filter:brightness(1);box-shadow:inset 0 0 0 0 #ffd66b00}30%{filter:brightness(1.35);box-shadow:inset 0 0 0 3px #ffd66b}100%{filter:brightness(1);box-shadow:inset 0 0 0 1px #ffd66b}} .v50-boss-reward .v50-buff-choice{touch-action:manipulation;transform:none!important} @media(prefers-reduced-motion:reduce){.v50-buff-choice{animation:none!important}}`}</style><h2>{engineRef.current?.bossReward?.multiplier===3?"✦ 강력 버프 · 3배":"보스 처치 성공!"}</h2><p>이번 전투에 누적 적용할 버프 하나를 선택하세요.</p>{rewardOptions.map(id=><button key={id} className="v50-buff-choice" disabled={!!selectedReward} style={selectedReward?.id===id?{outline:"3px solid #ffd66b",background:"#514323",opacity:1,animation:"v55-reward-press 150ms cubic-bezier(.2,.8,.3,1) both"}:undefined} onClick={()=>chooseReward(id)}><span className="v53-reward-name">{BOSS_BUFFS[id]?.name}<small>Lv. {bossBuffLevel(id,engineRef.current?.bossBuffs||{})}/{bossBuffMaxLevel(id)}</small></span><strong>{ '+'+Math.round(bossBuffGain(id,engineRef.current?.bossReward?.multiplier||1,engineRef.current?.bossBuffs||{})*100)+'%'}</strong></button>)}<span role="status" aria-live="polite" style={{position:'absolute',width:1,height:1,padding:0,margin:-1,overflow:'hidden',clipPath:'inset(50%)',whiteSpace:'nowrap'}}>{selectedReward?(selectedReward.automatic?'자동 선택: ':'선택 완료: ')+BOSS_BUFFS[selectedReward.id]?.name:''}</span><label className="v53-auto-reward" style={{fontSize:15,lineHeight:1.5}}><input type="checkbox" checked={autoReward} disabled={!!selectedReward} onChange={ev=>{const checked=ev.target.checked;setAutoReward(checked);}}/>1초 후 우선순위대로 자동 선택{autoReward&&<b style={{fontSize:17}}>{rewardSeconds}초</b>}</label><p style={{fontSize:13,lineHeight:1.5}}>제시된 보상 중 1~3순위에 해당하는 보상을 먼저 선택합니다. 해당 보상이 없으면 무작위로 선택합니다.</p><div className="v54-priority" style={{fontSize:15}}>{rewardPriority.map((id,i)=><label key={i} style={{fontSize:15}}>{i+1}순위<button type="button" className="v57-priority-button" disabled={!!selectedReward} onClick={()=>setPriorityPicker(i)}>{BOSS_BUFFS[id]?.name||'랜덤'} ▾</button></label>)}</div>{priorityPicker!==null&&<div className="v57-priority-backdrop" onClick={()=>setPriorityPicker(null)}><div className="v57-priority-menu" role="dialog" aria-label={(priorityPicker+1)+'순위 선택'} onClick={ev=>ev.stopPropagation()}><strong>{priorityPicker+1}순위 선택</strong>{[['','랜덤'],...Object.entries(BOSS_BUFFS).filter(([k])=>k===rewardPriority[priorityPicker]||!rewardPriority.includes(k)).map(([k,v])=>[k,v.name])].map(([k,name])=><button type="button" key={k} aria-pressed={rewardPriority[priorityPicker]===k} onClick={()=>{changePriority(priorityPicker,k);setPriorityPicker(null);}}>{name}{rewardPriority[priorityPicker]===k?' ✓':''}</button>)}<button type="button" onClick={()=>setPriorityPicker(null)}>취소</button></div></div>}</div></div>}
      {started&&!gameOver&&guideReading.current&&!exitOpen&&!fleetGuide&&!menuOpen&&!detailOpen&&!notice&&!rewardOptions&&<div role="button" aria-label="화면을 터치하여 튜토리얼 계속" tabIndex={0} style={{position:'fixed',inset:0,zIndex:9000,background:'transparent',touchAction:'manipulation',cursor:'pointer'}} onPointerDown={ev=>{ev.stopPropagation();}} onClick={ev=>{ev.stopPropagation();acknowledgeTutorial();}} onKeyDown={ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();acknowledgeTutorial();}}}/>}
    </main>,locale
  );
}
