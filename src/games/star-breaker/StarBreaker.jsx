
import React, { useEffect, useRef, useState } from "react";
import GameEngine from "./core/GameEngine.js";
import { getWeaponConfig } from "./weapons/configs/weaponConfig.js";

const STARTING_WEAPON = getWeaponConfig("laser");
const GAME_CONFIG = {
  title: "STAR RUSH",
  duration: 90,
  width: 960,
  height: 1200,
};

export default function StarBreaker({ onExit }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const joystickRef = useRef(null);
  const touchLayerRef = useRef(null);
  const joystickActiveRef = useRef(false);
  const knobRef = useRef(null);
  const touchOriginRef = useRef(null);

  const [status, setStatus] = useState("READY");
  const [time, setTime] = useState(GAME_CONFIG.duration);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [hp, setHp] = useState(100);
  const [level, setLevel] = useState(1);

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
  const startGame = () => {
    if (engineRef.current) {
      engineRef.current.destroy();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, GAME_CONFIG);

    engineRef.current = engine;

    engine.start();

    setTime(GAME_CONFIG.duration);
    setScore(0);
    setKills(0);
    setHp(100);
    setLevel(1);

    setStatus("PLAYING");
    setStarted(true);
    setGameOver(false);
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
        </div>

        <div className="character-stats" style={{
          display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "12px",
          marginBottom: "16px", padding: "14px", background: "#12182b",
          border: "1px solid #343b5b", borderRadius: "12px", color: "#cbd5e1"
        }}>
          <strong style={{ width: "100%", color: "#a995ff", letterSpacing: "2px" }}>CHARACTER · 기본 능력치</strong>
          <span>공격 속도 <strong style={{ color: "#8cecff" }}>{(1 / STARTING_WEAPON.cooldown).toFixed(2)}발/초</strong></span>
          <span>공격 간격 <strong style={{ color: "#8cecff" }}>{STARTING_WEAPON.cooldown.toFixed(2)}초</strong></span>
          <span>공격 사거리 <strong style={{ color: "#8cecff" }}>{STARTING_WEAPON.attackRange} px</strong></span>
        </div>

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
