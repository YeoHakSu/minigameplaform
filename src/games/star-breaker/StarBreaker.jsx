
import React, { useEffect, useRef, useState } from "react";
import GameEngine from "./core/GameEngine.js";
import { SHAPES, COLORS, CAPTURE_COST, CAPTURE_INCREMENT, RAINBOW_CAPTURE_COST, MAX_FLEET, START_GOLD, mergeResult, SHOT_COUNT } from "./core/Fleet.js";
import { isTestReward, prepareReward } from "./core/rewardedAds.js";
const GAME_CONFIG = {
  title: "STAR RUSH",
  duration: Infinity,
  width: 960,
  height: 1440,
};

export default function StarBreaker({ onExit, autoStart = false }) {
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
  const [controlTab,setControlTab]=useState("capture");
  const [captureCost, setCaptureCost] = useState(CAPTURE_COST);
  const [fleetNote, setFleetNote] = useState("적을 터치하여 포획 · 50 GOLD");
  const [selectedSlot, setSelectedSlot] = useState(-1);
  const [synergies, setSynergies] = useState([]);
  const [abilities, setAbilities] = useState([]);
  const [fleetGuide, setFleetGuide] = useState(false);
  const [autoMerge, setAutoMerge] = useState(true);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeTarget, setMergeTarget] = useState(-1);
  const [discardTarget, setDiscardTarget] = useState(null);
  const [replacementArmed,setReplacementArmed]=useState(false);
  const compatible = fleet.map((u,i)=>i!==selectedSlot && Boolean(mergeResult(fleet[selectedSlot],u)));
  const preview = mergeMode && selectedSlot>=0 && mergeTarget>=0 ? mergeResult(fleet[selectedSlot],fleet[mergeTarget]) : null;
  const cancelMerge = () => {setMergeMode(false);setMergeTarget(-1);};
  const confirmMerge = () => {const engine=engineRef.current;if(!preview||engine?.fleet.selected!==selectedSlot||!engine?.fleet.merge(selectedSlot,mergeTarget))return;cancelMerge();syncFleet(engine);};
  const syncFleet = (engine) => {
    setFleet(engine.fleet.units.map(u => ({shape:u.shape,colorId:u.colorId,details:engine.fleet.unitDetails(u)})));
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
    engine.fleet.replaceTarget=null;engine.fleet.notify(`자동 합성 ${next?'ON':'OFF'} · 새 포획부터 적용`);
    syncFleet(engine);
  };
  const switchControlTab = (tab) => {
    if(tab===controlTab||fleetGuide)return;
    cancelMerge();cancelDiscard();
    const engine=engineRef.current;
    if(engine?.fleet.replaceTarget){engine.fleet.cancelReplacement();syncFleet(engine);}
    setControlTab(tab);
  };
  const captureEnemy = (event) => {
    const engine = engineRef.current;
    if (!engine?.running || engine.state.paused || mergeMode || discardTarget) return;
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

  // Prevent browser scroll/refresh gestures only while the game is active.
  useEffect(() => {
    if (!started) return;
    const root = document.documentElement;
    root.classList.add("star-breaker-playing");
    const preventPageGesture = (event) => {
      if (event.cancelable) event.preventDefault();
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
    engine.start();

    setTime(0);
    setScore(0);
    setKills(0);
    setHp(100);
    cancelMerge();
    cancelDiscard();
    setGold(engine.gold);
    syncFleet(engine);
    setFleetGuide(false);
    setControlTab("capture");
    setShop(engine.getShop());
    setMaxHp(engine.player.maxHp);
    setWave(1);

    setStatus("PLAYING");
    setStarted(true);
    setGameOver(false);
    setRevived(false);
    setRewardStatus("idle");
  };

  useEffect(() => {
    if (autoStart) startGame();
  }, [autoStart]);

  const applyRevive = (engine) => {
    if (engineRef.current !== engine || !engine?.revive()) return false;
    startLockRef.current = true;
    setRevived(true);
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
      if (engine.state.gameOver) {
        cancelDiscard();cancelMerge();
            setStatus("GAME OVER");
        setGameOver(true);
        setStarted(false);
        startLockRef.current = false;
      }
    }, 100);

    return () => clearInterval(timer);
  }, [started]);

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
          <div className="tower-title"><button onClick={onExit} disabled={rewardStatus === "watching" || rewardStatus === "test"} aria-label="메인 메뉴">←</button><strong>✦ STAR RUSH</strong><div className="tower-actions"><button onClick={toggleFullscreen} aria-pressed={fullscreen} aria-label={fullscreen ? "전체화면 종료" : "전체화면"}>{fullscreen ? "⤡" : "⛶"}</button><button onClick={toggleMusic} aria-pressed={!musicMuted}>{musicMuted ? "BGM OFF" : "BGM ON"}</button></div></div>
          {screenHint && <div className="screen-hint" role="status">{screenHint}<button onClick={()=>setScreenHint("")}>×</button></div>}
          <div className="tower-stats">
            <div><small>WAVE</small><b>{wave}</b></div>
            <div><small>TIME</small><b>{Math.floor(time/60)}:{String(time%60).padStart(2,"0")}</b></div>
            <div><small>SCORE</small><b>{score.toLocaleString()}</b></div>
            <div><small>KILLS</small><b>{kills}</b></div>
            <div className="tower-gold"><small>GOLD</small><b>◆ {gold}</b></div>
          </div>
          <div className="tower-hp"><div style={{width: `${Math.max(0, Math.min(100, hp / maxHp * 100))}%`}}/><span>HP {hp} / {maxHp}</span></div>
        </header>
        <div ref={arenaRef} className="tower-arena">
          <canvas ref={canvasRef} width={GAME_CONFIG.width} height={GAME_CONFIG.height} onPointerDown={captureEnemy} aria-label="전투 화면: 색상 도형이나 무지개 혜성을 터치해 포획. 흰색 원형은 포획 불가" />
          {started && <div className="tower-arena-label">{`MAX ${fleet.filter(u=>u.shape==='hexagon').length}/6`}</div>}
          {started && abilities.length > 0 && <aside className="fleet-ability-hud" aria-label="활성 부하 특수능력">{abilities.map(a=><div title={a.fullDetail||a.detail} key={a.id} style={{color:a.id==='black'?'#c4c7e3':COLORS[a.id].hex}}><span className="ability-dot">●</span> {a.label}<small className="fleet-ability-detail">{a.detail}</small></div>)}</aside>}
          {started && fleetGuide && <div className="fleet-guide">
            <h2>포획 도감 · 24종 + 잡졸 + 혜성</h2>
            <div className="fleet-guide-grid">{Object.entries(SHAPES).map(([id,s]) => <div key={id}>{s.symbol} {s.name}</div>)}</div>
            <div className="fleet-guide-grid">{Object.entries(COLORS).map(([id,c]) => <div key={id}><span style={{color:id==='black'?'#a6abc8':c.hex}}>● {c.name}</span> · {c.role}</div>)}</div>
            <p>삼각 1발 · 사각 2발 · 오각 레이저 1줄 · 육각 레이저 2줄. 능력 배율 1/2.5/6/15배. 보스를 제외한 전체 등장 확률: 흰색 원형 잡졸 90% (포획 불가), 삼각 9.67%, 사각 0.25%, 오각 0.05%, 육각 0.005%, 무지개 혜성 0.025%. 자동 합성은 같은 색과 같은 도형만 가능 (무료). 빈 슬롯이 없어도 자동 합성 가능한 적은 포획 가능. 다른 적으로 교체하려면 슬롯 선택 후 교체 버튼을 먼저 누르세요. 수동 합성은 ON/OFF와 관계없이 슬롯 선택 후 합성 버튼으로 진행. 수동 합성도 같은 색과 같은 도형만 가능. 육각형은 합성 불가. 동일 도형 2/3/4기 이상: 공격력 +20/50/100%. 동일 색 2/3/4/5/6기: 특수능력 +20/50/100/150/200%. 포획 50골드부터 성공마다 +{CAPTURE_INCREMENT}, 무지개는 50 고정. 부하 슬롯 선택 후 버리기·확정으로 무료 방출 가능 (골드 환급 없음).</p><p>무지개 혜성은 화면을 가로지릅니다. 50골드로 포획하면 만렙이 아닌 보유 부하 중 랜덤 1기가 한 단계 진화합니다 (삼각→사각→오각→육각). 슬롯을 차지하지 않고 자체 능력이나 시너지도 없습니다. 진화 대상이 없으면 골드 차감 없이 포획 불가. 자동합성이 켜져 있으면 진화 후 기존 합성 규칙이 적용됩니다.</p>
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

              {gameOver && (
                <p>
                  FINAL SCORE: {score} · 육각형 {fleet.filter(u=>u.shape==='hexagon').length}/6
                </p>
              )}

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
          <div className="fleet-controls-panels">
        <section className={`fleet-panel ${controlTab==="capture"?"":"control-panel-inactive"}`} aria-hidden={controlTab!=="capture"} aria-label="포획 함대">
          <div className="fleet-heading"><strong>포획 함대 {fleet.length}/{MAX_FLEET}</strong><span title={`일반 포획·교체 ${captureCost.toLocaleString("ko-KR")}골드 · 무지개 ${RAINBOW_CAPTURE_COST}골드`}>포획 ◆ {captureCost.toLocaleString("ko-KR")}</span><button onClick={toggleAutoMerge} disabled={!started || fleetGuide} aria-pressed={autoMerge} className={autoMerge?"auto-merge-on":""}>자동합성 {autoMerge?"ON":"OFF"}</button><button onClick={toggleGuide} disabled={!started}>도감</button></div>
          <div className="fleet-slots">{Array.from({length:MAX_FLEET},(_,i)=>{const u=fleet[i], c=u && COLORS[u.colorId], shape=u && SHAPES[u.shape];return <button key={i} disabled={!started || !u || fleetGuide} onClick={()=>selectSlot(i)} className={`fleet-slot ${selectedSlot===i?'fleet-selected':mergeTarget===i&&mergeMode?'fleet-target':compatible[i]?'fleet-compatible':''}`} aria-label={u?`${i+1}번 ${c.name} ${shape.name} ${c.role}${compatible[i]?' · 합성 가능':''}`:`${i+1}번 빈 슬롯`}><span className={u?.colorId==='rainbow'?'fleet-rainbow':''} style={{color:c?(u.colorId==='black'?'#a6abc8':c.hex):'#64748b'}}>{shape?.symbol || '+'}</span><small>{u?`${c.name} ${shape.name}`:'빈 슬롯'}</small></button>;})}</div>
          <div className="fleet-merge-row">
            <span title={discardTarget?`${COLORS[discardTarget.unit.colorId].name} ${SHAPES[discardTarget.unit.shape].name} 버리기?`:fleetNote}>{discardTarget?`${COLORS[discardTarget.unit.colorId].name} ${SHAPES[discardTarget.unit.shape].name} 버리기?`:mergeMode?(preview?`${COLORS[preview.colorId].name} ${SHAPES[fleet[selectedSlot].shape].name}+${SHAPES[fleet[mergeTarget].shape].name}→${SHAPES[preview.shape].name}`:mergeTarget>=0?'합성 불가능':'밝게 표시된 합성 재료 선택'):fleetNote}</span>
            {discardTarget?<><button className="fleet-discard" disabled={!started||fleetGuide} onClick={confirmDiscard}>버리기 확정</button><button onClick={cancelDiscard}>취소</button></>:mergeMode?<><button disabled={!preview} onClick={confirmMerge}>확정</button><button onClick={cancelMerge}>취소</button></>:<>{selectedSlot>=0&&fleet[selectedSlot]&&<button disabled={!started||!compatible.some(Boolean)||fleetGuide} onClick={()=>{engineRef.current.fleet.replaceTarget=null;setReplacementArmed(false);setMergeMode(true);setMergeTarget(-1);}}>수동합성</button>}{selectedSlot>=0&&fleet[selectedSlot]&&fleet.length===MAX_FLEET&&<button disabled={!started||fleetGuide} onClick={()=>{const engine=engineRef.current;if(!engine)return;if(replacementArmed)engine.fleet.cancelReplacement();else engine.fleet.armReplacement();syncFleet(engine);}}>{replacementArmed?'교체 취소':'교체'}</button>}{selectedSlot>=0&&fleet[selectedSlot]&&<button className="fleet-discard" disabled={!started||fleetGuide} onClick={requestDiscard}>버리기</button>}</>}
          </div>
          <div className="fleet-selected-detail" aria-live="polite">{selectedSlot >= 0 && fleet[selectedSlot] ? <><strong style={{color:fleet[selectedSlot].colorId==='black'?'#c4c7e3':COLORS[fleet[selectedSlot].colorId].hex}}>{COLORS[fleet[selectedSlot].colorId].name} {SHAPES[fleet[selectedSlot].shape].name}</strong><span>{fleet[selectedSlot].details}</span></> : <span className="fleet-detail-placeholder">{fleet.length===MAX_FLEET ? "부하 슬롯을 선택하면 상세 능력이 표시됩니다" : "포획한 부하의 능력을 확인할 수 있습니다"}</span>}</div>
          <div className="fleet-synergies">{synergies.length>0 ? synergies.map(s => <span key={s}>{s}</span>) : <span className="fleet-detail-placeholder">동일 색상·도형 2기부터 시너지 발동</span>}</div>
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
          <div className="fleet-control-tabs" role="group" aria-label="하단 조작 메뉴">
            <button type="button" aria-pressed={controlTab==="upgrade"} disabled={fleetGuide} onClick={()=>switchControlTab("upgrade")}>⚡ 강화</button>
            <button type="button" aria-pressed={controlTab==="capture"} disabled={fleetGuide} onClick={()=>switchControlTab("capture")}>◎ 포획 <small>{fleet.length}/{MAX_FLEET}</small></button>
          </div>
        </div>
      </div>
    </main>
  );
}
