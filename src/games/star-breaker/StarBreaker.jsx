import React, { useEffect, useRef, useState } from "react";

const GAME_CONFIG = {
  title: "STAR BREAKER",
  duration: 90,
  width: 960,
  height: 600,
};

export default function StarBreaker({ onExit }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("READY");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#080b18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(120, 150, 255, 0.08)";

    for (let x = 0; x < canvas.width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const gradient = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      2,
      canvas.width / 2,
      canvas.height / 2,
      35
    );

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.3, "#8cecff");
    gradient.addColorStop(1, "rgba(80, 180, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 35, 0, Math.PI * 2);
    ctx.fill();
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
        margin: "0 auto 35px",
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

        <h2 style={{ letterSpacing: "3px", color: "#a995ff" }}>
          ✦ STAR BREAKER
        </h2>

        <span style={{ color: "#8cecff" }}>ARCADE / 01</span>
      </header>

      <section style={{
        maxWidth: "960px",
        margin: "auto"
      }}>
        <p style={{ color: "#a995ff", letterSpacing: "3px" }}>
          MISSION
        </p>

        <h1 style={{ fontSize: "clamp(28px, 5vw, 48px)" }}>
          SURVIVE THE VOID
        </h1>

        <p style={{ color: "#9297ad" }}>
          Your journey begins here.
        </p>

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
        </div>

        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: "40px",
          flexWrap: "wrap",
          marginTop: "25px",
          color: "#9297ad"
        }}>
          <span>TIME LIMIT: <strong>{GAME_CONFIG.duration}s</strong></span>
          <span>SCORE: <strong>KILLS ONLY</strong></span>
          <span>STATUS: <strong>{status}</strong></span>
        </div>
      </section>
    </main>
  );
}
