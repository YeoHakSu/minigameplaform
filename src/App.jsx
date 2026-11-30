import React, { useState } from "react";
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
  const [activeGame, setActiveGame] = useState(null);

  if (activeGame === "star-breaker") {
    return <StarBreaker autoStart onExit={() => setActiveGame(null)} />;
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <Gamepad2 size={27} />
          <span>PLAYGROUND</span>
        </div>
        <button className="login-button">로그인</button>
      </header>

      <main className="main">
        <section className="hero">
          <div className="eyebrow">
            <Zap size={14} /> ONE MINUTE CHALLENGE
          </div>

          <h1>
            <span>STAR RUSH</span>
          </h1>

          <p>
            아케이드 슈팅 게임
            <br />
            적을 처치하고 최고 기록에 도전하세요.
          </p>

          <button
            className="start-button"
            onClick={() => setActiveGame("star-breaker")}
          >
            게임 시작하기 <ChevronRight size={20} />
          </button>

          <div className="free-info">
            오늘의 무료 도전 기회 <strong>3회</strong>
          </div>
        </section>

        <section className="menu-grid">
          <div className="menu-card">
            <div className="menu-icon purple">
              <Ghost size={25} />
            </div>
            <div>
              <h3>고스트 대결</h3>
              <p>친구의 플레이 기록에 도전하세요.</p>
            </div>
            <ChevronRight />
          </div>

          <div className="menu-card">
            <div className="menu-icon gold">
              <Trophy size={25} />
            </div>
            <div>
              <h3>전체 랭킹</h3>
              <p>최고의 플레이어를 확인하세요.</p>
            </div>
            <ChevronRight />
          </div>

          <div className="menu-card">
            <div className="menu-icon blue">
              <Users size={25} />
            </div>
            <div>
              <h3>친구와 경쟁</h3>
              <p>기록을 공유하고 승부하세요.</p>
            </div>
            <ChevronRight />
          </div>
        </section>

        <section className="coming-soon">
          <Swords size={20} />
          <span>YOUR RECORD. YOUR CHALLENGE.</span>
        </section>
      </main>

      <footer>
        © 2026 PLAYGROUND. PLAY YOUR BEST.
      </footer>
    </div>
  );
}
