
import React, { useEffect, useRef, useState } from "react";
import GameEngine from "./core/GameEngine.js";

const GAME_CONFIG = {
  title: "STAR BREAKER",
  duration: 90,
  width: 960,
  height: 600,
};

export default function StarBreaker({ onExit }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const joystickRef = useRef(null);
  const joystickActiveRef = useRef(false);
  const knobRef = useRef(null);

  const [status, setStatus] = useState("READY");
  const [time, setTime] = useState(GAME_CONFIG.duration);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [hp, setHp] = useState(100);
  const [level, setLevel] = useState(1);

  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const handleJoystickMove = (event) => {
    if (!joystickActiveRef.current || !joystickRef.current || !engineRef.current) return;
    const rect = joystickRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = event.clientX - cx;
    let dy = event.clientY - cy;
    const max = rect.width * 0.34;
    const distance = Math.hypot(dx, dy);
    if (distance > max) { dx = dx / distance * max; dy = dy / distance * max; }
    engineRef.current.setMobileInput(dx / max, dy / max);
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const stopJoystick = () => {
    joystickActiveRef.current = false;
    engineRef.current?.setMobileInput(0, 0);
    if (knobRef.current) knobRef.current.style.transform = "translate(0px, 0px)";
  };
\n  const startGame = () => {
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
    <main style={{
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
          ✦ STAR BREAKER
        </h2>

        <span style={{ color: "#8cecff" }}>
          ARCADE / 01
        </span>
      </header>

      <section style={{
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

        <div style={{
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
              ref={joystickRef}
              className="mobile-joystick"
              onPointerDown={(e) => { joystickActiveRef.current = true; e.currentTarget.setPointerCapture(e.pointerId); handleJoystickMove(e); }}
              onPointerMove={handleJoystickMove}
              onPointerUp={stopJoystick}
              onPointerCancel={stopJoystick}
              onLostPointerCapture={stopJoystick}
              aria-label="이동 조이스틱"
            >
              <div ref={knobRef} className="joystick-knob" />
            </div>
          )}
          {started && (
            <div className="mobile-dpad" aria-label="방향 버튼">
              <button onPointerDown={(e)=>{e.preventDefault();engineRef.current?.setMobileInput(0,-1)}} onPointerUp={()=>engineRef.current?.setMobileInput(0,0)} onPointerLeave={()=>engineRef.current?.setMobileInput(0,0)} onPointerCancel={()=>engineRef.current?.setMobileInput(0,0)}>▲</button>
              <div className="dpad-middle">
                <button onPointerDown={(e)=>{e.preventDefault();engineRef.current?.setMobileInput(-1,0)}} onPointerUp={()=>engineRef.current?.setMobileInput(0,0)} onPointerLeave={()=>engineRef.current?.setMobileInput(0,0)} onPointerCancel={()=>engineRef.current?.setMobileInput(0,0)}>◀</button>
                <button onPointerDown={(e)=>{e.preventDefault();engineRef.current?.setMobileInput(1,0)}} onPointerUp={()=>engineRef.current?.setMobileInput(0,0)} onPointerLeave={()=>engineRef.current?.setMobileInput(0,0)} onPointerCancel={()=>engineRef.current?.setMobileInput(0,0)}>▶</button>
              </div>
              <button onPointerDown={(e)=>{e.preventDefault();engineRef.current?.setMobileInput(0,1)}} onPointerUp={()=>engineRef.current?.setMobileInput(0,0)} onPointerLeave={()=>engineRef.current?.setMobileInput(0,0)} onPointerCancel={()=>engineRef.current?.setMobileInput(0,0)}>▼</button>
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
