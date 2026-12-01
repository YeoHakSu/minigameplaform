
import React, { useEffect, useRef, useState } from "react";
import GameEngine, { BOSS_COLOR_ORDER } from "./core/GameEngine.js";
import { SHAPES, COLORS, CAPTURE_COST, CAPTURE_INCREMENT, RAINBOW_CAPTURE_COST, MAX_FLEET, START_GOLD, mergeResult, SHOT_COUNT, EVOLUTION } from "./core/Fleet.js";
import { isTestReward, prepareReward } from "./core/rewardedAds.js";
const GAME_CONFIG = {
  title: "STAR RUSH",
  duration: Infinity,
  width: 960,
  height: 1440,
};

export default function StarBreaker({ onExit, autoStart = false, resumeData=null, onSave, onClear, onProfile, profile={}, accountId=null }) {
  const canvasRef = useRef(null);
  const screenRef = useRef(null);
  const arenaRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [screenHint, setScreenHint] = useState("");
  useEffect(() => {
    const screen = screenRef.current;
    const sync = () => setFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    sync();
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
      if ((document.fullscreenElement || document.webkitFullscreenElement) === screen) {
        try { const exit = document.exitFullscreen || document.webkitExitFullscreen; Promise.resolve(exit?.call(document)).catch(()=>{}); } catch {}
      }
    };
  }, []);
  const toggleFullscreen = async () => {
    const screen = screenRef.current;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        await exit.call(document);
      } else {
        const root = document.documentElement;
        const request = root.requestFullscreen || root.webkitRequestFullscreen;
        if (!request) throw new Error("unsupported");
        await request.call(root);
      }
      setScreenHint("");
    } catch { setScreenHint("전체화면 미지원 · 외부 브라우저 또는 홈 화면 앱에서 실행하세요."); }
  };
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
  const [controlTab,setControlTab]=useState("upgrade");
  const [level,setLevel]=useState(1),[xpProgress,setXpProgress]=useState(0),[bossCountdown,setBossCountdown]=useState(null),[bossColor,setBossColor]=useState('red');
  const [notice,setNotice]=useState(null),[exitOpen,setExitOpen]=useState(false),[rewardOptions,setRewardOptions]=useState(null),[result,setResult]=useState(null),[collection,setCollection]=useState(profile.collection||[]),[detailOpen,setDetailOpen]=useState(false);
  const resumeRef=useRef(resumeData),lastSave=useRef(0),lastProfile=useRef(""),profileBest=useRef(profile.best||0),resultRecorded=useRef(false),runKey=useRef(null);
  const saveRef=useRef(onSave);saveRef.current=onSave;
  const safeSave=()=>{const e=engineRef.current;if(e?.running&&!e.state.gameOver&&saveRef.current)Promise.resolve(saveRef.current(e.snapshot())).catch(()=>setScreenHint('저장 실패 · 연결을 확인해 주세요.'));};
  const requestExit=()=>{const e=engineRef.current;if(e?.running&&!e.state.gameOver){e.pause();setExitOpen(true);}else onExit();};
  const closeExit=()=>{setExitOpen(false);const e=engineRef.current;if(e&&!e.unlockNotice&&!e.rewardOptions&&!fleetGuide&&!detailOpen)e.resume();};
  const confirmExit=async()=>{const e=engineRef.current;if(e?.running&&!e.state.gameOver&&onSave){try{await onSave(e.snapshot());}catch{setScreenHint("저장 실패 · 다시 시도하세요.");return;}}onExit();};

  const [captureCost, setCaptureCost] = useState(CAPTURE_COST);
  const [fleetNote, setFleetNote] = useState("적을 터치하여 영입 · 50 GOLD");
  const [selectedSlot, setSelectedSlot] = useState(-1);
  const [synergies, setSynergies] = useState([]);
  const [abilities, setAbilities] = useState([]);
  const [fleetGuide, setFleetGuide] = useState(false);
  const [autoMerge, setAutoMerge] = useState(true);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeTarget, setMergeTarget] = useState(-1);
  const [discardTarget, setDiscardTarget] = useState(null);
  const [replacementArmed,setReplacementArmed]=useState(false);
  const compatible = fleet.map((u,i)=>level>=10&&i!==selectedSlot && Boolean(mergeResult(fleet[selectedSlot],u)));
  const preview = mergeMode && selectedSlot>=0 && mergeTarget>=0 ? mergeResult(fleet[selectedSlot],fleet[mergeTarget]) : null;
  const cancelMerge = () => {setMergeMode(false);setMergeTarget(-1);};
  const confirmMerge = () => {const engine=engineRef.current;if(!preview||engine?.fleet.selected!==selectedSlot||!engine?.fleet.merge(selectedSlot,mergeTarget))return;cancelMerge();syncFleet(engine);};
  const syncFleet = (engine) => {
    engine.fleet.ensureSlots();setFleet(engine.fleet.units.map(u => ({slot:u.slot,shape:u.shape,colorId:u.colorId,details:engine.fleet.unitDetails(u),level:u.level||1,xp:u.xp||0,goal:engine.fleet.levelGoal(u)})));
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
    if(!engine?.running||engine.state.paused||!unit||mergeMode)return;
    engine.fleet.replaceTarget=null;setReplacementArmed(false);
    setDiscardTarget({index,unit});
  };
  const cancelDiscard = () => setDiscardTarget(null);
  const confirmDiscard = () => {
    const engine=engineRef.current;
    if(!discardTarget||!engine?.running||engine.state.paused)return;
    engine.fleet.discard(discardTarget.index,discardTarget.unit);
    cancelDiscard();cancelMerge();syncFleet(engine);
  };
  const toggleAutoMerge = () => {
    const engine=engineRef.current;if(!engine?.running||engine.state.paused)return;
    const next=!engine.fleet.autoMergeEnabled;engine.fleet.autoMergeEnabled=next;setAutoMerge(next);cancelMerge();cancelDiscard();
    engine.fleet.replaceTarget=null;engine.fleet.notify(`자동 합성 ${next?'ON':'OFF'} · 새 영입부터 적용`);
    syncFleet(engine);
  };
  const switchControlTab = (tab) => {
    if(tab===controlTab||fleetGuide||(tab==='capture'&&level<5))return;
    cancelMerge();cancelDiscard();
    const engine=engineRef.current;
    if(engine?.fleet.replaceTarget){engine.fleet.cancelReplacement();syncFleet(engine);}
    setControlTab(tab);
  };
  const captureEnemy = (event) => {
    const engine = engineRef.current;
    if (!engine?.running || engine.state.paused || engine.state.level<5 || mergeMode || discardTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const scaleX = rect.width / engine.width, scaleY = rect.height / engine.height;
    if (!(scaleX > 0 && scaleY > 0)) return;
    const x = (event.clientX - rect.left) / scaleX;
    const y = (event.clientY - rect.top) / scaleY;
    if (x < 0 || x > engine.width || y < 0 || y > engine.height) return;
    engine.fleet.captureAt(x,y,Math.min(18, 6/Math.min(scaleX,scaleY)));
    setGold(engine.gold); syncFleet(engine);
  };
  const selectSlot = (index) => {
    const engine = engineRef.current;
    if (!engine?.running || engine.state.paused) return;
    cancelDiscard();
    if(mergeMode && selectedSlot>=0){if(index===selectedSlot)setMergeTarget(-1);else if(compatible[index])setMergeTarget(index);return;}
    engine.fleet.select(index); syncFleet(engine);
  };
  const toggleGuide = () => {
    const engine = engineRef.current;
    if (!engine?.running) return;
    cancelDiscard();cancelMerge();
    if (fleetGuide) engine.resume(); else engine.pause();
    setFleetGuide(!fleetGuide);
  };
  const [maxHp, setMaxHp] = useState(100);
  const [wave, setWave] = useState(1);

  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  useEffect(()=>{if(!started)return;const save=()=>{try{safeSave();}catch{}};const hide=()=>{if(document.hidden)save();};window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',hide);return()=>{window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',hide);};},[started,accountId]);
  const exitRef=useRef(requestExit);exitRef.current=requestExit;
  useEffect(()=>{if(!started)return;const marker={starRushGuard:true};if(!history.state?.starRushGuard)history.pushState(marker,'',location.href);const back=()=>{history.pushState(marker,'',location.href);exitRef.current();};window.addEventListener('popstate',back);return()=>{window.removeEventListener('popstate',back);if(history.state?.starRushGuard)history.back();};},[started]);
  const acknowledgeUnlock=()=>{const e=engineRef.current;if(!e)return;e.unlockNotice=false;e.unlockShown=true;setNotice(null);setControlTab('capture');if(!exitOpen&&!e.rewardOptions)e.resume();safeSave();};
  const chooseReward=id=>{const e=engineRef.current;if(e?.chooseReward(id)){setRewardOptions(null);if(!exitOpen&&!e.unlockNotice&&!fleetGuide)e.resume();safeSave();}};


  // Prevent browser scroll/refresh gestures only while the game is active.
  useEffect(() => {
    if (!started) return;
    const root = document.documentElement;
    root.classList.add("star-breaker-playing");
    const preventPageGesture = (event) => {
      if (event.cancelable && !event.target.closest?.(".fleet-guide,.v20-modal,.v20-result,.fleet-controls-panels")) event.preventDefault();
    };
    document.addEventListener("touchmove", preventPageGesture, { passive: false });
    return () => {
      document.removeEventListener("touchmove", preventPageGesture);
      root.classList.remove("star-breaker-playing");
    };
  }, [started]);

  const startGame = (event) => {
    event?.preventDefault?.();
    if (startLockRef.current || started) return;
    startLockRef.current = true;
    if (engineRef.current) {
      engineRef.current.destroy();
    }

    const canvas = canvasRef.current;
    if (!canvas) { startLockRef.current = false; return; }

    const engine = new GameEngine(canvas, GAME_CONFIG);

    engineRef.current = engine;
    engine.fleet.autoMergeEnabled=autoMerge;

    engine.musicMuted = musicMuted;
    if(resumeRef.current){try{engine.restore(resumeRef.current);}catch(err){engine.destroy();engineRef.current=null;startLockRef.current=false;setScreenHint(err.message);return;}resumeRef.current=null;}
    engine.start();if(engine.unlockNotice||engine.rewardOptions)engine.pause();
    resultRecorded.current=false;lastSave.current=Date.now();setNotice(engine.unlockNotice?'unlock':null);setRewardOptions(engine.rewardOptions);setLevel(engine.state.level);setAutoMerge(engine.fleet.autoMergeEnabled);

    setTime(Math.floor(engine.state.elapsedTime));
    setScore(engine.state.score);
    setKills(engine.state.kills);
    setHp(Math.ceil(engine.player.hp));
    cancelMerge();
    cancelDiscard();
    setGold(engine.gold);
    syncFleet(engine);
    setFleetGuide(false);
    setControlTab(engine.state.level>=5?"capture":"upgrade");
    setShop(engine.getShop());
    setMaxHp(engine.player.maxHp);
    setWave(1+Math.floor(engine.state.elapsedTime/30));

    setStatus("PLAYING");
    setStarted(true);
    setGameOver(false);
    setRevived(engine.revived);setResult(null);setExitOpen(false);setDetailOpen(false);
    setRewardStatus("idle");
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
    setHp(Math.ceil(engine.player.hp));
    setStatus("PLAYING");
    setStarted(true);
    return true;
  };

  useEffect(() => {
    if (!gameOver || revived) return;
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
    if (!engine?.buyUpgrade(id)) return;
    setGold(engine.gold);
    setShop(engine.getShop());
    setHp(Math.ceil(engine.player.hp));
    setMaxHp(engine.player.maxHp);
  };

  useEffect(() => {
    if (!started || !engineRef.current) return;

    const timer = setInterval(() => {
      const engine = engineRef.current;

      if (!engine) return;

      setTime(Math.floor(engine.state.elapsedTime));
      setScore(engine.state.score);
      setKills(engine.state.kills);
      setHp(Math.ceil(engine.player.hp));
      setGold(engine.gold);
      syncFleet(engine);
      setShop(engine.getShop());
      setMaxHp(engine.player.maxHp);
      setWave(1 + Math.floor(engine.state.elapsedTime / 30));
      setLevel(engine.state.level);setXpProgress(engine.state.xp/engine.state.xpToNextLevel);const left=Math.ceil(engine.nextBossTime-engine.state.elapsedTime);setBossCountdown(left>0&&left<=5?left:null);setBossColor(BOSS_COLOR_ORDER[engine.bossSpawnCount%BOSS_COLOR_ORDER.length]);
      if(engine.unlockNotice)setNotice('unlock');if(engine.rewardOptions)setRewardOptions(engine.rewardOptions);
      const merged=[...new Set([...(profile.collection||[]),...engine.collection])];setCollection(merged);const key=merged.sort().join(',');if(key!==lastProfile.current){lastProfile.current=key;onProfile?.({collection:merged});}
      if(engine.running&&!engine.state.gameOver&&Date.now()-lastSave.current>=10000){lastSave.current=Date.now();safeSave();}
      if (engine.state.gameOver) {
        cancelDiscard();cancelMerge();setNotice(null);setRewardOptions(null);setExitOpen(false);setDetailOpen(false);
        if(!resultRecorded.current){resultRecorded.current=true;const best=profileBest.current;setResult({score:engine.state.score,kills:engine.state.kills,level:engine.state.level,time:Math.floor(engine.state.elapsedTime),bossKills:engine.bossKills,recruits:engine.fleet.captureCount,gold:engine.totalGold,hex:engine.fleet.units.filter(u=>u.shape==='hexagon').length,record:engine.state.score>best});profileBest.current=Math.max(best,engine.state.score);onProfile?.({best:profileBest.current,collection:merged});onClear?.();}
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

  return (
    <main ref={screenRef} onPointerDown={unlockMusic} className={`tower-screen ${started ? "tower-active" : ""}`}>
      <div className="tower-shell">
        <header className="tower-top">
          <div className="tower-title"><button onClick={requestExit} disabled={rewardStatus === "watching" || rewardStatus === "test"} aria-label="메인 메뉴">←</button><strong className="rush-wordmark">✦ STAR RUSH ✦</strong><div className="tower-actions"><button onClick={toggleFullscreen} aria-pressed={fullscreen} aria-label={fullscreen ? "전체화면 종료" : "전체화면"}>{fullscreen ? "⤡" : "⛶"}</button><button onClick={toggleMusic} aria-pressed={!musicMuted}>{musicMuted ? "BGM OFF" : "BGM ON"}</button></div></div>
          {screenHint && <div className="screen-hint" role="status">{screenHint}<button onClick={()=>setScreenHint("")}>×</button></div>}
          <div className="tower-stats">
            <div><small>WAVE</small><b>{wave}</b></div>
            <div><small>TIME · Lv.{level}</small><b>{String(Math.floor(time/60)).padStart(2,"0")}:{String(time%60).padStart(2,"0")}</b></div>
            <div><small>SCORE</small><b>{score.toLocaleString()}</b></div>
            <div><small>KILLS</small><b>{kills}</b></div>
            <div className="tower-gold"><small>GOLD</small><b>◆ {gold}</b></div>
          </div>
          <div className="v20-xp" title="본체 경험치"><i style={{width:`${Math.min(100,xpProgress*100)}%`}}/></div><div className="tower-hp"><div style={{width: `${Math.max(0, Math.min(100, hp / maxHp * 100))}%`}}/><span>HP {hp} / {maxHp}</span></div>
        </header>
        <div ref={arenaRef} className="tower-arena">
          <canvas ref={canvasRef} width={GAME_CONFIG.width} height={GAME_CONFIG.height} onPointerDown={captureEnemy} aria-label="전투 화면: 색상 도형이나 무지개 혜성을 터치해 영입. 흰색 원형은 영입 불가" />
          {started&&bossCountdown!==null&&<div className="v20-boss-warning" role="status">{COLORS[bossColor].name} 보스 등장까지 {bossCountdown}초</div>}
          {started && <div className="tower-arena-label">{`MAX ${fleet.filter(u=>u.shape==='hexagon').length}/6`}</div>}
          {started && abilities.length > 0 && <aside className="fleet-ability-hud" aria-label="활성 부하 특수능력">{abilities.map(a=><div title={a.fullDetail||a.detail} key={a.id} style={{color:a.id==='black'?'#c4c7e3':COLORS[a.id].hex}}><span className="ability-dot">●</span> {a.label}<small className="fleet-ability-detail">{a.detail}</small></div>)}</aside>}
          {started && fleetGuide && <div className="fleet-guide">
            <h2>영입 도감 · {collection.length}/24</h2><div className="v20-collection">{Object.entries(SHAPES).flatMap(([shape,sh])=>Object.entries(COLORS).filter(([id])=>id!=="rainbow").map(([id,c])=><div key={id+shape} style={{color:collection.includes(id+":"+shape)?c.hex:"#657084"}} title={`${c.name} ${sh.name}`}>{collection.includes(id+":"+shape)?sh.symbol:"?"}</div>))}</div>
            <div className="fleet-guide-grid">{Object.entries(SHAPES).map(([id,s]) => <div key={id}>{s.symbol} {s.name}</div>)}</div>
            <div className="fleet-guide-grid">{Object.entries(COLORS).map(([id,c]) => <div key={id}><span style={{color:id==='black'?'#a6abc8':c.hex}}>● {c.name}</span> · {c.role}</div>)}</div>
            <p>삼각 1발 · 사각 2발 · 오각 레이저 1줄 · 육각 레이저 2줄. 능력 배율 1/2.5/6/15배. 보스를 제외한 전체 등장 확률: 흰색 원형 잡졸 90% (영입 불가), 삼각 9.67%, 사각 0.25%, 오각 0.05%, 육각 0.005%, 무지개 혜성 0.025% (해금 후 초기 기준, 육각은 5분 단위로 최대 0.05%까지 증가). 본체 Lv.5 영입, Lv.10 합성, Lv.15 시너지 해금. 부하는 전투 경험치로 Lv.10까지 성장하며 직접 진화할 수 있습니다. 자동 합성은 같은 색과 같은 도형만 가능 (무료). 빈 슬롯이 없어도 자동 합성 가능한 적은 영입 가능. 다른 적으로 교체하려면 슬롯 선택 후 교체 버튼을 먼저 누르세요. 수동 합성은 ON/OFF와 관계없이 슬롯 선택 후 합성 버튼으로 진행. 수동 합성도 같은 색과 같은 도형만 가능. 육각형은 합성 불가. 동일 도형 2/3/4기 이상: 공격력 +20/50/100%. 동일 색 2/3/4/5/6기: 특수능력 +20/50/100/150/200%. 영입 50골드부터 성공마다 +{CAPTURE_INCREMENT}, 무지개는 50 고정. 부하 슬롯 선택 후 버리기·확정으로 무료 방출 가능 (골드 환급 없음).</p><p>무지개 혜성은 화면을 가로지릅니다. 50골드로 영입하면 만렙이 아닌 보유 부하 중 랜덤 1기가 한 단계 진화합니다 (삼각→사각→오각→육각). 슬롯을 차지하지 않고 자체 능력이나 시너지도 없습니다. 진화 대상이 없으면 골드 차감 없이 영입 불가. 자동합성이 켜져 있으면 진화 후 기존 합성 규칙이 적용됩니다.</p>
            <button onClick={toggleGuide}>전투 계속</button>
          </div>}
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

              {gameOver&&result&&<div className="v20-result"><strong>{result.score.toLocaleString()} SCORE</strong>{result.record&&<b>개인 최고 기록!</b>}<small>생존 {Math.floor(result.time/60)}분 {result.time%60}초 · Lv.{result.level}</small><small>적 {result.kills} · 보스 {result.bossKills} · 영입 {result.recruits}회</small><small>육각 {result.hex}/6 · 누적 골드 {result.gold.toLocaleString()}</small></div>}

              {gameOver && !revived && (
                <div style={{display:"grid",gap:"8px",maxWidth:"90%",justifyItems:"center"}}>
                  <p style={{margin:"0",fontSize:"13px",color:"#d6e9ff"}}>한 판에 1회 · 체력 100% 회복 · 3초 무적<br />기존 점수·부하 및 강화 유지</p>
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
        <div className="fleet-controls">
          <div className="fleet-control-tabs" role="group" aria-label="하단 조작 메뉴">
            <button type="button" aria-pressed={controlTab==="capture"} disabled={fleetGuide||level<5} onClick={()=>switchControlTab("capture")}>{level<5?"🔒 영입 Lv.5":"◎ 영입"} <small>{fleet.length}/{MAX_FLEET}</small></button>
            <button type="button" aria-pressed={controlTab==="upgrade"} disabled={fleetGuide} onClick={()=>switchControlTab("upgrade")}>⚡ 강화</button>
          </div>
          <div className="fleet-controls-panels">
        <section className={`fleet-panel ${controlTab==="capture"?"":"control-panel-inactive"}`} aria-hidden={controlTab!=="capture"} aria-label="영입 함대">
          <div className="fleet-heading"><strong>영입 함대 {fleet.length}/{MAX_FLEET}</strong><span title={`일반 영입·교체 ${captureCost.toLocaleString("ko-KR")}골드 · 무지개 ${RAINBOW_CAPTURE_COST}골드`}>영입 ◆ {captureCost.toLocaleString("ko-KR")}</span><button onClick={toggleAutoMerge} disabled={!started || fleetGuide || level<10} aria-pressed={autoMerge} className={autoMerge?"auto-merge-on":""}>자동합성 {autoMerge?"ON":"OFF"}</button><button onClick={toggleGuide} disabled={!started}>도감</button></div>
          <div className="fleet-slots">{Array.from({length:MAX_FLEET},(_,slot)=>{const i=fleet.findIndex(u=>u.slot===slot),u=fleet[i],c=u&&COLORS[u.colorId],shape=u&&SHAPES[u.shape];return <button key={slot} disabled={!started||!u||fleetGuide} onClick={()=>selectSlot(i)} className={`fleet-slot ${u?"dock-occupied":"dock-empty"} ${u&&selectedSlot===i?'fleet-selected':u&&mergeTarget===i&&mergeMode?'fleet-target':u&&compatible[i]?'fleet-compatible':''}`} style={{"--dock-color":c?.hex||"#526882"}} aria-label={u?`${slot+1}번 ${c.name} ${shape.name} Lv.${u.level}`:`${slot+1}번 빈 슬롯`}><div className="dock-icon"><svg viewBox="0 0 64 70" aria-hidden="true"><path d="M32 3 58 18 58 48 32 63 6 48 6 18Z" fill="#0b1629" stroke="currentColor" strokeWidth="2"/><path d="M32 9 52 21 52 45 32 57 12 45 12 21Z" fill="#15273f" stroke="#3d5575" strokeWidth="1.5"/>{u?<><circle cx="32" cy="33" r="16" fill="#09162a" stroke={c.hex} strokeWidth="2"/>{u.colorId==="green"?<><rect x="24" y="17" width="16" height="25" rx="5" fill="#285146" stroke={c.hex}/><path d="M27 23h10m-5-5v10" stroke="#e3fff2" strokeWidth="3"/></>:u.colorId==="blue"?<path d="M21 38 19 20 29 28 32 10 39 27 46 20 43 38 32 46Z" fill="#1e83af" stroke={c.hex} strokeWidth="2"/>:u.colorId==="purple"?<><path d="M32 12v25" stroke="#c3a7f7" strokeWidth="7"/><ellipse cx="32" cy="18" rx="13" ry="5" fill="none" stroke={c.hex} strokeWidth="2"/><ellipse cx="32" cy="27" rx="10" ry="4" fill="none" stroke={c.hex} strokeWidth="2"/></>:<><rect x={u.shape==="triangle"?27:20} y="13" width="10" height="30" rx="2" fill="#7798b8" stroke="#c1d6e9"/>{u.shape!=="triangle"&&<rect x="34" y="13" width="10" height="30" rx="2" fill="#7798b8" stroke="#c1d6e9"/>}<path d={u.shape==="triangle"?"M32 13v13":"M25 13v13m14-13v13"} stroke={c.hex} strokeWidth="4"/></>}<text x="32" y="48" fontSize="17" textAnchor="middle" fontWeight="bold" fill={c.hex}>{shape.symbol}</text></>:<text x="32" y="40" fontSize="24" textAnchor="middle" fill="#536b89">+</text>}<path d="M18 54h28" stroke={c?.hex||"#31465e"} strokeWidth="2.5"/></svg></div><small>{u?`Lv.${u.level}`:"빈 슬롯"}</small>{u&&<i className="dock-xp" style={{"--xp":`${u.level===10?100:Math.min(100,u.xp/u.goal*100)}%`}}/>}</button>;})}</div>
          <div className="fleet-merge-row">
            <span title={discardTarget?`${COLORS[discardTarget.unit.colorId].name} ${SHAPES[discardTarget.unit.shape].name} 버리기?`:fleetNote}>{discardTarget?`${COLORS[discardTarget.unit.colorId].name} ${SHAPES[discardTarget.unit.shape].name} 버리기?`:mergeMode?(preview?`${COLORS[preview.colorId].name} ${SHAPES[fleet[selectedSlot].shape].name}+${SHAPES[fleet[mergeTarget].shape].name}→${SHAPES[preview.shape].name}`:mergeTarget>=0?'합성 불가능':'밝게 표시된 합성 재료 선택'):fleetNote}</span>
            {discardTarget?<><button className="fleet-discard" disabled={!started||fleetGuide} onClick={confirmDiscard}>버리기 확정</button><button onClick={cancelDiscard}>취소</button></>:mergeMode?<><button disabled={!preview} onClick={confirmMerge}>확정</button><button onClick={cancelMerge}>취소</button></>:<>{selectedSlot>=0&&fleet[selectedSlot]&&<button disabled={!started||level<10||!compatible.some(Boolean)||fleetGuide} onClick={()=>{engineRef.current.fleet.replaceTarget=null;setReplacementArmed(false);setMergeMode(true);setMergeTarget(-1);}}>수동합성</button>}{selectedSlot>=0&&fleet[selectedSlot]&&fleet.length===MAX_FLEET&&<button disabled={!started||fleetGuide} onClick={()=>{const engine=engineRef.current;if(!engine)return;if(replacementArmed)engine.fleet.cancelReplacement();else engine.fleet.armReplacement();syncFleet(engine);}}>{replacementArmed?'교체 취소':'교체'}</button>}{selectedSlot>=0&&fleet[selectedSlot]&&<button className="fleet-discard" disabled={!started||fleetGuide} onClick={requestDiscard}>버리기</button>}</>}
          </div>
          <div className="fleet-selected-detail" aria-live="polite">{selectedSlot >= 0 && fleet[selectedSlot] ? <><strong style={{color:fleet[selectedSlot].colorId==='black'?'#c4c7e3':COLORS[fleet[selectedSlot].colorId].hex}}>{COLORS[fleet[selectedSlot].colorId].name} {SHAPES[fleet[selectedSlot].shape].name}</strong><span>Lv.{fleet[selectedSlot].level}/10 · XP {fleet[selectedSlot].level===10?"MAX":Math.floor(fleet[selectedSlot].xp/fleet[selectedSlot].goal*100)+"%"} · {fleet[selectedSlot].details}</span></> : <span className="fleet-detail-placeholder">{fleet.length===MAX_FLEET ? "부하 슬롯을 선택하면 상세 능력이 표시됩니다" : "영입한 부하의 능력을 확인할 수 있습니다"}</span>}</div>
          <div className="v20-unit-actions">{selectedSlot>=0&&fleet[selectedSlot]&&<><button onClick={()=>{engineRef.current?.pause();setDetailOpen(true);}}>상세 정보</button>{EVOLUTION[fleet[selectedSlot].shape]&&<button disabled={!started||fleetGuide||fleet[selectedSlot].level<10} onClick={()=>{const e=engineRef.current;if(e?.fleet.evolve(selectedSlot))syncFleet(e);}}>진화 {fleet[selectedSlot].level<10?"Lv.10":""}</button>}</>}</div>
          <div className="fleet-synergies">{synergies.length>0 ? synergies.map(s => <span key={s}>{s}</span>) : <span className="fleet-detail-placeholder">{level<15?"시너지 Lv.15 해금":"동일 색상·도형 2기부터 시너지 발동"}</span>}</div>
        </section>
        <section className={`command-dock ${controlTab==="upgrade"?"":"control-panel-inactive"}`} aria-hidden={controlTab!=="upgrade"} aria-label="실시간 강화">
          <div className="command-caption"><strong>기체 개조</strong><span>골드로 즉시 강화 · 이번 판 적용</span></div>
          <div className="command-grid">
            {shop.map(item => <button key={item.id} className={`command-action command-${item.id}`} disabled={!started || fleetGuide || item.capped || gold < item.cost} onClick={() => buyUpgrade(item.id)}>
              <span className="command-name"><i>{item.icon}</i>{item.name}</span>
              <span className="command-value">{item.value}<small> Lv.{item.level}</small></span>
              <span className="command-cost">{item.capped ? "MAX" : `＋ ${item.cost}`}</span>
            </button>)}
          </div>

        </section>
          </div>

        </div>
      </div>
      {exitOpen&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>게임을 종료하시겠습니까?</h2><p>{onSave?"진행 상황을 저장하고 메인 화면으로 이동합니다.":"로그인하지 않으면 게임 진행 상황은 저장되지 않습니다."}</p>{screenHint&&<p role="status">{screenHint}</p>}<button onClick={closeExit}>계속하기</button><button onClick={confirmExit}>{onSave?"저장하고 나가기":"나가기"}</button></div></div>}
      {!exitOpen&&notice==="unlock"&&started&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>영입 기능 해금!</h2><p>이제 색상 도형을 터치하여 부하를 영입하고 함대를 구성할 수 있습니다. 부하는 전투 경험치로 Lv.10까지 성장합니다.</p><button onClick={acknowledgeUnlock}>확인</button></div></div>}
      {!exitOpen&&!notice&&!rewardOptions&&detailOpen&&fleet[selectedSlot]&&started&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>{COLORS[fleet[selectedSlot].colorId].name} {SHAPES[fleet[selectedSlot].shape].name}</h2><p>Lv.{fleet[selectedSlot].level}/10</p><div className="v20-xp"><i style={{width:`${fleet[selectedSlot].level===10?100:Math.min(100,fleet[selectedSlot].xp/fleet[selectedSlot].goal*100)}%`}}/></div><p>{fleet[selectedSlot].details}</p><p>공격력 레벨 보너스 +{(fleet[selectedSlot].level-1)*10}% · 공격 주기 2.125초</p><p>{EVOLUTION[fleet[selectedSlot].shape]?"Lv.10에서 다음 도형으로 진화 가능":"최종 진화 단계"}</p><button onClick={()=>{setDetailOpen(false);engineRef.current?.resume();}}>닫기</button></div></div>}
      {!exitOpen&&!notice&&rewardOptions&&started&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>생존 보상</h2><p>보상 하나를 선택하세요.</p>{rewardOptions.map(id=><button key={id} onClick={()=>chooseReward(id)}>{{damage:"본체 공격력 +15%",heal:"최대 체력의 40% 회복",fleet:"모든 부하 레벨 +1",gold:"150 GOLD 획득",hp:"최대 체력 +20"}[id]}</button>)}</div></div>}
    </main>
  );
}
