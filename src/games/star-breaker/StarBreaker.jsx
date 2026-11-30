
import React, { useEffect, useRef, useState } from "react";
import GameEngine from "./core/GameEngine.js";
const GAME_CONFIG = {
  title: "STAR RUSH",
  duration: 120,
  width: 960,
  height: 1440,
};

export default function StarBreaker({ onExit, autoStart = false }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const joystickRef = useRef(null);
  const touchLayerRef = useRef(null);
  const joystickActiveRef = useRef(false);
  const knobRef = useRef(null);
  const touchOriginRef = useRef(null);
  const startLockRef = useRef(false);

  const [status, setStatus] = useState("READY");
  const [time, setTime] = useState(GAME_CONFIG.duration);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [hp, setHp] = useState(100);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [xpToNextLevel, setXpToNextLevel] = useState(30);
  const [upgradeChoices, setUpgradeChoices] = useState([]);
  const [buffLevels, setBuffLevels] = useState({});
  const [bossUpgradeChoices, setBossUpgradeChoices] = useState([]);

  const [started, setStarted] = useState(false);
  const [touching, setTouching] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const handleJoystickMove = (event) => {
    if (!joystickActiveRef.current || !joystickRef.current || !engineRef.current || !touchOriginRef.current) return;
    const origin = touchOriginRef.current;
    let dx = event.clientX - origin.x;
    let dy = event.clientY - origin.y;
    const max = 60;
    const distance = Math.hypot(dx, dy);
    if (distance > max) { dx = dx / distance * max; dy = dy / distance * max; }
    engineRef.current.setMobileInput(dx / max, dy / max);
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const startTouchControl = (event) => {
    if (!engineRef.current) return;
    event.preventDefault();
    joystickActiveRef.current = true;
    setTouching(true);
    touchOriginRef.current = { x: event.clientX, y: event.clientY };
    if (joystickRef.current && touchLayerRef.current) {
      const rect = touchLayerRef.current.getBoundingClientRect();
      joystickRef.current.style.left = event.clientX - rect.left + "px";
      joystickRef.current.style.top = event.clientY - rect.top + "px";
    }
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
    handleJoystickMove(event);
  };
  const stopJoystick = () => {
    joystickActiveRef.current = false;
    setTouching(false);
    touchOriginRef.current = null;
    engineRef.current?.setMobileInput(0, 0);
    if (knobRef.current) knobRef.current.style.transform = "translate(0px, 0px)";
  };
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

    engine.start();

    setTime(GAME_CONFIG.duration);
    setScore(0);
    setKills(0);
    setHp(100);
    setLevel(1);
    setXp(0);
    setXpToNextLevel(30);
    setUpgradeChoices([]);
    setBuffLevels({});
    setBossUpgradeChoices([]);

    setStatus("PLAYING");
    setStarted(true);
    setGameOver(false);
  };

  useEffect(() => {
    if (autoStart) startGame();
  }, [autoStart]);

  const chooseUpgrade = (id) => {
    const engine = engineRef.current;
    if (!engine || !engine.chooseUpgrade(id)) return;
    setUpgradeChoices([]);
    setStatus("PLAYING");
    setBuffLevels({ ...(engine.player.buffLevels || {}) });
    setHp(Math.ceil(engine.player.hp));
  };

  const chooseBossUpgrade = (id) => {
    const engine = engineRef.current;
    if (!engine || !engine.chooseBossUpgrade(id)) return;
    setBossUpgradeChoices([]);
    setBuffLevels({ ...(engine.player.buffLevels || {}) });
    setHp(Math.ceil(engine.player.hp));
    setStatus("PLAYING");
  };

  useEffect(() => {
    if (!started || !engineRef.current) return;

    const timer = setInterval(() => {
      const engine = engineRef.current;

      if (!engine) return;

      setTime(Math.ceil(engine.state.remainingTime));
      setScore(engine.state.score);
      setKills(engine.state.kills);
      setHp(Math.ceil(engine.player.hp));
      setLevel(engine.state.level);
      setXp(engine.state.xp);
      setXpToNextLevel(engine.state.xpToNextLevel);
      setBuffLevels({ ...(engine.player.buffLevels || {}) });
      if (engine.bossUpgradeChoices?.length) {
        setBossUpgradeChoices([...engine.bossUpgradeChoices]);
        setStatus("BOSS REWARD");
      }
      if (engine.state.paused && engine.upgradeChoices.length) {
        setUpgradeChoices([...engine.upgradeChoices]);
        setStatus("LEVEL UP");
      }

      if (engine.state.gameOver) {
        setStatus("GAME OVER");
        setGameOver(true);
        setStarted(false);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [started]);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  return (
    <main className={`star-breaker-screen ${started ? "is-playing" : ""}`} style={{
      minHeight: "100vh",
      background: "#080b18",
      color: "white",
      padding: "24px",
      fontFamily: "sans-serif",
      textAlign: "center"
    }}>
      <header style={{
        maxWidth: "1000px",
        margin: "0 auto 30px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <button onClick={onExit} style={{
          background: "#20243a",
          color: "white",
          border: "1px solid #363c59",
          borderRadius: "8px",
          padding: "10px 16px",
          cursor: "pointer"
        }}>
          ← BACK
        </button>

        <h2 style={{
          letterSpacing: "3px",
          color: "#a995ff"
        }}>
          ✦ STAR RUSH
        </h2>

        <span style={{ color: "#8cecff" }}>
          ARCADE / 01
        </span>
      </header>

      <section className="star-breaker-content" style={{
        maxWidth: "960px",
        margin: "auto"
      }}>
        <p style={{
          color: "#a995ff",
          letterSpacing: "3px"
        }}>
          MISSION
        </p>

        <h1 style={{
          fontSize: "clamp(28px, 5vw, 48px)"
        }}>
          SURVIVE THE VOID
        </h1>

        <p style={{ color: "#9297ad" }}>
          PC: WASD/방향키 · 모바일: 화면 왼쪽 조이스틱
        </p>

        <div style={{
          display: "flex",
          justifyContent: "space-around",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "16px",
          padding: "16px",
          background: "#12182b",
          border: "1px solid #343b5b",
          borderRadius: "12px"
        }}>
          <div>TIME <strong>{time}s</strong></div>
          <div>SCORE <strong>{score}</strong></div>
          <div>KILLS <strong>{kills}</strong></div>
          <div>HP <strong>{hp}</strong></div>
          <div>LEVEL <strong>{level}</strong></div>
          {started && <div style={{ width: "100%", maxWidth: "320px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
              <span>EXP</span><strong>{xp} / {xpToNextLevel}</strong>
            </div>
            <div style={{ height: "7px", borderRadius: "8px", background: "#303750", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${Math.min(100, xp / xpToNextLevel * 100)}%`, background: "linear-gradient(90deg,#55dfff,#a995ff)", transition: "width .15s" }} />
            </div>
          </div>}

        </div>

        {started && <div aria-label="전투 능력치" style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"nowrap",gap:"1px",width:"100%",boxSizing:"border-box",padding:"10px 6px",margin:"50px 0 16px",background:"#18213a",border:"1px solid #52658c",borderRadius:"10px",fontSize:"clamp(11px, 3vw, 14px)",fontWeight:700,whiteSpace:"nowrap",position:"relative",zIndex:2}}><span>⚡ 공속 Lv.{buffLevels.attackSpeed ?? 1}</span><span>➤ 관통 Lv.{buffLevels.piercing ?? 0}</span><span>👟 이속 Lv.{buffLevels.moveSpeed ?? 1}</span><span>💥 공격력 Lv.{buffLevels.damage ?? 1}</span>{(buffLevels.homing ?? 0) > 0 && <span>🎯 유도탄 Lv.{buffLevels.homing}</span>}<span>✦ 발사체 {buffLevels.projectileCount ?? 1}</span></div>}
        <div className="star-breaker-game-frame" style={{
          position: "relative",
          width: "100%",
          overflow: "hidden",
          border: "1px solid #343b5b",
          borderRadius: "14px",
          background: "#080b18"
        }}>
          <canvas
            ref={canvasRef}
            width={GAME_CONFIG.width}
            height={GAME_CONFIG.height}
            style={{
              display: "block",
              width: "100%",
              height: "auto"
            }}
          />

          {started && (
            <div
              ref={touchLayerRef}
              className="mobile-touch-layer"
              onPointerDown={startTouchControl}
              onPointerMove={handleJoystickMove}
              onPointerUp={stopJoystick}
              onPointerCancel={stopJoystick}
              onLostPointerCapture={stopJoystick}
              aria-label="화면 터치 이동 컨트롤"
            >
              <div ref={joystickRef} className={`mobile-joystick ${touching ? "is-visible" : ""}`}>
                <div ref={knobRef} className="joystick-knob" />
              </div>
            </div>
          )}
          {started && bossUpgradeChoices.length > 0 && (
            <div style={{
              position: "absolute", inset: 0, zIndex: 40,
              display: "flex", flexDirection: "column", justifyContent: "center",
              alignItems: "center", padding: "18px",
              background: "rgba(5,8,20,0.94)", backdropFilter: "blur(10px)"
            }}>
              <div style={{ color: "#ffd66b", fontSize: "12px", letterSpacing: "3px" }}>BOSS DEFEATED</div>
              <h2 style={{ margin: "8px 0 6px", color: "#fff0b0" }}>보조 무기 선택!</h2>
              <p style={{ margin: "0 0 18px", color: "#c7cbe0", fontSize: "13px" }}>3개 중 하나를 선택하세요. 이미 가진 무기를 고르면 해당 무기가 강화됩니다.</p>
              <div style={{ width: "100%", maxWidth: "520px", display: "grid", gap: "10px" }}>
                {bossUpgradeChoices.map((choice) => (
                  <button key={choice.id} onClick={() => chooseBossUpgrade(choice.id)} style={{
                    display: "flex", alignItems: "center", gap: "12px", textAlign: "left",
                    width: "100%", padding: "16px", borderRadius: "12px",
                    border: "1px solid #d5a94c", background: "linear-gradient(120deg,#342641,#1b2540)", color: "white",
                    cursor: "pointer"
                  }}>
                    <span style={{ fontSize: "28px" }}>{choice.icon}</span>
                    <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <strong>{choice.name}</strong>
                      <small style={{ color: "#e0d7c2" }}>{choice.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {started && upgradeChoices.length > 0 && (
            <div style={{
              position: "absolute", inset: 0, zIndex: 20,
              display: "flex", flexDirection: "column", justifyContent: "center",
              alignItems: "center", padding: "18px",
              background: "rgba(5,8,20,0.92)", backdropFilter: "blur(8px)"
            }}>
              <div style={{ color: "#8cecff", fontSize: "12px", letterSpacing: "3px" }}>LEVEL UP</div>
              <h2 style={{ margin: "8px 0 18px", color: "white" }}>버프를 하나 선택하세요</h2>
              <div style={{ width: "100%", maxWidth: "520px", display: "grid", gap: "10px" }}>
                {upgradeChoices.map((choice) => (
                  <button key={choice.id} onClick={() => chooseUpgrade(choice.id)} style={{
                    display: "flex", alignItems: "center", gap: "12px", textAlign: "left",
                    width: "100%", padding: "14px", borderRadius: "12px",
                    border: "1px solid #52658c", background: "#18233d", color: "white",
                    cursor: "pointer"
                  }}>
                    <span style={{ fontSize: "26px" }}>{choice.icon}</span>
                    <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <strong>{choice.name}</strong>
                      <small style={{ color: "#aebbd5" }}>{choice.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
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
                  FINAL SCORE: {score}
                </p>
              )}

              <button
                onPointerDown={startGame}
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
                <button onClick={onExit} style={{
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

        <p style={{
          marginTop: "20px",
          color: "#9297ad"
        }}>
          STATUS: <strong>{status}</strong>
        </p>
      </section>
    </main>
  );
}
