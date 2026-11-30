import React, { useEffect, useState } from "react";
import {
  Gamepad2,
  Trophy,
  Users,
  Ghost,
  Zap,
  ChevronRight,
  Swords, Maximize, Minimize
} from "lucide-react";
import StarBreaker from "./games/star-breaker/StarBreaker.jsx";

export default function App() {
  const [activeGame, setActiveGame] = useState(null);
  const [fullscreen,setFullscreen]=useState(false);
  const [fullscreenHint,setFullscreenHint]=useState("");
  useEffect(()=>{const sync=()=>setFullscreen(Boolean(document.fullscreenElement||document.webkitFullscreenElement));document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);sync();return()=>{document.removeEventListener('fullscreenchange',sync);document.removeEventListener('webkitfullscreenchange',sync);};},[]);
  const toggleFullscreen=async()=>{try{if(document.fullscreenElement||document.webkitFullscreenElement){const exit=document.exitFullscreen||document.webkitExitFullscreen;await exit.call(document);}else{const root=document.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;if(!request)throw new Error('unsupported');await request.call(root);}setFullscreenHint('');}catch{setFullscreenHint('전체화면 미지원 · 외부 브라우저 또는 홈 화면 앱에서 실행하세요.');}};
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => window.matchMedia("(display-mode: standalone)").matches || Boolean(navigator.standalone));
  const [installHelp, setInstallHelp] = useState("");
  useEffect(() => {
    const ready = e => { e.preventDefault(); setInstallPrompt(e); };
    const done = () => { setInstalled(true); setInstallPrompt(null); setInstallHelp(""); };
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", ready); window.removeEventListener("appinstalled", done); };
  }, []);
  const installGame = async () => {
    if (installPrompt) {
      try { await installPrompt.prompt(); await installPrompt.userChoice; } catch {}
      setInstallPrompt(null);
    } else {
      setInstallHelp(window.isSecureContext ? "크롬 메뉴 → 앱 설치 또는 홈 화면 추가. 아이폰 Safari는 공유 → 홈 화면에 추가. 카카오톡에서는 외부 브라우저로 여세요." : "현재 로컬 HTTP 주소는 앱 설치가 제한됩니다. 배포된 HTTPS 사이트에서 크롬 또는 Safari로 열어 설치하세요.");
    }
  };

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
        <button className="home-fullscreen" onClick={toggleFullscreen} aria-pressed={fullscreen}>{fullscreen?<Minimize size={17}/>:<Maximize size={17}/>} {fullscreen?"전체화면 종료":"전체화면"}</button>
      </header>

      <main className="main">
        {fullscreenHint && <p className="install-help" role="status">{fullscreenHint}</p>}
        <section className="hero">
          <div className="eyebrow">
            <Zap size={14} /> ENDLESS FLEET CHALLENGE
          </div>

          <h1>
            <span>STAR RUSH</span>
          </h1>

          <p>
            아케이드 슈팅 게임
            <br />
            부하를 합성해 육각형 함대 6기를 완성하세요.
          </p>

          <button
            className="start-button"
            onClick={() => setActiveGame("star-breaker")}
          >
            게임 시작하기 <ChevronRight size={20} />
          </button>

          {!installed && <><button className="install-button" onClick={installGame}>홈 화면에 게임 추가</button>{installHelp && <p className="install-help" role="status">{installHelp}</p>}</>}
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
        <button className="login-button home-login">로그인</button>
        <br/>
        © 2026 PLAYGROUND. PLAY YOUR BEST.
      </footer>
    </div>
  );
}
