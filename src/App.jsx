import {applyBattleProgress,dungeonAllowed} from './games/star-breaker/core/growthV31.js';
import CampaignV30Panel from './CampaignV30Panel.jsx';
import {unlockedStage,finishCampaign,normalizeCampaign} from './games/star-breaker/core/campaignV30.js';
import {upgradeAchievement,rewardFinishedRun,withStartingShards} from './games/star-breaker/core/achievements.js';
import Achievements from './games/star-breaker/Achievements.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import {localizeTree,LANGUAGES,LanguagePicker} from "./i18n.jsx";
import GameGuide from "./games/star-breaker/GameGuide.jsx";
import React, { useEffect, useRef, useState } from "react";
import { cloud, localRead, localWrite, localRemove } from "./account.js";
import { COLORS, SHAPES } from "./games/star-breaker/core/Fleet.js";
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
  // Beta onboarding: every new page load begins with language selection.
  const [locale,setLocale]=useState(()=>localRead('star-rush-language')||null);
  const [stage,setStage]=useState(1),[trialId,setTrialId]=useState(0);
  const [freshTutorialRun,setFreshTutorialRun]=useState(false);
  const [languageOpen,setLanguageOpen]=useState(false);
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [audio,setAudio]=useState(()=>({...{music:.65,effects:.7,pauseMusicInBackground:true},...localRead('star-rush-audio')}));
  const changeAudio=(kind,value)=>setAudio(old=>{const next={...old,[kind]:kind==='pauseMusicInBackground'?Boolean(value):Math.max(0,Math.min(1,Number(value)||0))};localWrite('star-rush-audio',next);return next;});
  const selectLanguage=id=>{if(!LANGUAGES.some(x=>x[0]===id))return;localWrite('star-rush-language',id);setLocale(id);setLanguageOpen(false);};
  useEffect(()=>{document.documentElement.lang=locale||'en';},[locale]);
  const [showGuide,setShowGuide]=useState(false),[showAchievements,setShowAchievements]=useState(false);
  const [session,setSession]=useState(null),[authReady,setAuthReady]=useState(!cloud),[loginOpen,setLoginOpen]=useState(false),[authMode,setAuthMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[authMessage,setAuthMessage]=useState(''),[authBusy,setAuthBusy]=useState(false),[saveStatus,setSaveStatus]=useState(''),[resumeData,setResumeData]=useState(null),[saved,setSaved]=useState(()=>localRead('star-rush-guest-save')||null),[newConfirm,setNewConfirm]=useState(false),[showCollection,setShowCollection]=useState(false);
  const [betaMode,setBetaMode]=useState(false);const [tutorialChoice,setTutorialChoice]=useState(false);const [guided,setGuided]=useState(false);const beginNew=()=>{setGuided(true);launch();};
  const normalSaved=saved&&!saved.betaUsed&&(!saved.campaignTrial||saved.growthVersion===31)?saved:null;
  const [profile,setProfile]=useState(()=>withStartingShards(localRead('star-rush-guest-profile')));
  const profileRef=useRef(profile),savedRef=useRef(saved),userRef=useRef(undefined),queue=useRef(Promise.resolve()),revision=useRef(0);
  const persist=(id,snapshot,stats)=>{if(!id)return Promise.resolve();const localOk=localWrite('star-rush-account-'+id,{snapshot,profile:stats,updatedAt:Date.now()});const payload={user_id:id,snapshot,profile:stats,updated_at:new Date().toISOString()};queue.current=queue.current.catch(()=>{}).then(async()=>{if(userRef.current!==id)return;const {error}=await cloud.from('star_rush_saves').upsert(payload,{onConflict:'user_id'});if(error){const failure=new Error(error.message);failure.localSaved=localOk;throw failure;}});return queue.current;};
  useEffect(()=>{if(!cloud)return;let mounted=true;const load=async s=>{if(!mounted)return;const id=s?.user?.id||null;if(userRef.current===id){setSession(s);return;}const token=++revision.current;userRef.current=id;setSession(s);setAuthReady(false);setSaveStatus('');if(!id){const guest=withStartingShards(localRead('star-rush-guest-profile'));profileRef.current=guest;setProfile(guest);savedRef.current=localRead('star-rush-guest-save')||null;setSaved(savedRef.current);setAuthReady(true);return;}let record=localRead('star-rush-account-'+id);try{const {data,error}=await cloud.from('star_rush_saves').select('snapshot,profile,updated_at').eq('user_id',id).maybeSingle();if(error)throw error;if(data&&(!record||Date.parse(data.updated_at)>=record.updatedAt))record={snapshot:data.snapshot,profile:data.profile,updatedAt:Date.parse(data.updated_at)};}catch{if(mounted&&revision.current===token)setSaveStatus('클라우드 연결 불가 · 이 기기의 저장 기록을 사용합니다.');}if(!mounted||revision.current!==token)return;const stats=withStartingShards(record?.profile);profileRef.current=stats;setProfile(stats);const snapshot=record?.snapshot?.version===20?record.snapshot:null;savedRef.current=snapshot;setSaved(snapshot);setAuthReady(true);};
    const {data:{subscription}}=cloud.auth.onAuthStateChange((_event,s)=>{setTimeout(()=>load(s),0);});cloud.auth.getSession().then(({data,error})=>{if(error)throw error;return load(data.session);}).catch(()=>{if(mounted&&userRef.current===undefined){setAuthReady(true);setSaveStatus("로그인 연결 불가 · 게스트 플레이 가능");}});return()=>{mounted=false;subscription.unsubscribe();};},[]);
  const openLogin=()=>{setAuthMode('login');setAuthMessage('');setLoginOpen(true);};
  const submitAuth=async e=>{e.preventDefault();if(!cloud||authBusy)return;setAuthBusy(true);setAuthMessage('');try{const response=authMode==='signup'?await cloud.auth.signUp({email,password}):await cloud.auth.signInWithPassword({email,password});if(response.error)throw response.error;if(response.data.session){setLoginOpen(false);setPassword('');}else setAuthMessage('가입 확인 메일을 확인한 후 로그인해 주세요.');}catch(err){setAuthMessage(err.message||'로그인에 실패했습니다.');}finally{setAuthBusy(false);}};
  const saveGame=async snapshot=>{if(snapshot.growthRun){const old=profileRef.current,campaign=normalizeCampaign(old.campaign);campaign.growth=applyBattleProgress(campaign.growth,snapshot.growthRun);const next={...old,campaign};profileRef.current=next;setProfile(next);if(!userRef.current)localWrite('star-rush-guest-profile',next);}const id=userRef.current;if(!id){if(!localWrite('star-rush-guest-save',snapshot))throw Error('저장 실패');savedRef.current=snapshot;setSaved(snapshot);return;}savedRef.current=snapshot;setSaved(snapshot);try{await persist(id,snapshot,profileRef.current);setSaveStatus('자동 저장 완료');}catch(err){if(err.localSaved){setSaveStatus('이 기기에 저장됨 · 클라우드 동기화 실패');}else{setSaveStatus('저장 실패');throw err;}}};
  const clearGame=()=>{const id=userRef.current;if(!id){localRemove('star-rush-guest-save');savedRef.current=null;setSaved(null);return;}savedRef.current=null;setSaved(null);persist(id,null,profileRef.current).catch(()=>setSaveStatus('클라우드 저장 삭제 동기화 실패'));};
  const resetFromStart=async()=>{if(!window.confirm('전투 저장 기록, 모든 업적, 최고 점수, 별의 조각, 도감 및 튜토리얼을 모두 초기화하시겠습니까? 복구할 수 없습니다.'))return;const id=userRef.current;const blank=withStartingShards({collection:[],best:0,achievements:[],achievementLevels:{},rewardedRuns:{},starShards:0});setAuthReady(false);try{if(id){await persist(id,null,blank);}else{if(!localWrite('star-rush-guest-profile',blank)||!localWrite('star-rush-guest-save',null))throw Error('local reset failed');localRemove('star-rush-guest-save');}}catch(err){if(!err.localSaved){setSaveStatus('초기화 실패 · 다시 시도해 주세요.');setAuthReady(true);return;}setSaveStatus('기기 초기화 완료 · 클라우드 동기화 실패');}profileRef.current=blank;setProfile(blank);savedRef.current=null;setSaved(null);localRemove('star-rush-legacy-beta-save');localRemove('star-rush-tutorial-choice');localRemove('super-rush-v30-guide-1');localRemove('super-rush-v30-guide-2');localRemove('star-rush-language');setShowAchievements(false);setShowCollection(false);setGuided(false);setFreshTutorialRun(false);setBetaMode(false);setResumeData(null);setActiveGame(null);setLocale(null);setAuthReady(true);};
  const commitProfile=next=>{profileRef.current=next;setProfile(next);const id=userRef.current;if(id)persist(id,savedRef.current,next).catch(()=>setSaveStatus('업적 클라우드 동기화 실패'));else if(!localWrite('star-rush-guest-profile',next))setSaveStatus('업적 저장 실패');};
  useEffect(()=>{if(authReady&&profileRef.current.campaign?.version!==31)commitProfile({...profileRef.current,campaign:normalizeCampaign(profileRef.current.campaign)});},[authReady,profile.campaign?.version]);
  const upgradePermanent=id=>{const next=upgradeAchievement(profileRef.current,id);if(next)commitProfile(next);};
  const updateProfile=patch=>{const old=profileRef.current;let next={...old,achievements:[...new Set([...(old.achievements||[]),...(patch.achievements||[])])],collection:[...new Set([...(old.collection||[]),...(patch.collection||[])])],best:Math.max(old.best||0,patch.best||0)};if(patch.campaignRun)next={...next,campaign:finishCampaign(old.campaign,patch.campaignRun)};if(patch.finishedRun)next=rewardFinishedRun(next,patch.finishedRun.id,patch.finishedRun.shards);if(!patch.campaignRun&&next.best===old.best&&next.collection.length===(old.collection||[]).length&&next.achievements.length===(old.achievements||[]).length&&(next.starShards||0)===(old.starShards||0))return;commitProfile(next);};
  const launch=(data=null,beta=false,fullscreenRequested=false)=>{try{history.replaceState({...history.state,starRushEntry:Date.now()},'',location.href);}catch{}setBetaMode(false);if(data){setStage(data.campaignStage||data.campaignRun?.id||1);setTrialId(data.campaignTrial||0);}if(!fullscreenRequested&&!document.fullscreenElement&&!document.webkitFullscreenElement)void toggleFullscreen();setResumeData(data);setActiveGame('star-breaker');};
  const newGame=()=>{if(normalSaved)setNewConfirm(true);else{if(saved?.betaUsed)localWrite('star-rush-legacy-beta-save',saved);beginNew();}};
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

  if(!locale)return <LanguagePicker onSelect={id=>{if(!document.fullscreenElement&&!document.webkitFullscreenElement)void toggleFullscreen();selectLanguage(id);setFreshTutorialRun(false);setStage(1);setTrialId(0);setGuided(true);launch(null,false,true);}}/>;
  if (activeGame === "star-breaker") {
    return <StarBreaker key={stage+':'+trialId} onNextStage={()=>{setResumeData(null);setTrialId(0);setStage(n=>Math.min(50,n+1));}} stageNumber={stage} trialId={trialId} locale={locale} onLanguage={selectLanguage} audio={audio} onAudio={changeAudio} autoStart guided={!trialId&&!resumeData} betaMode={betaMode} resumeData={resumeData} accountId={freshTutorialRun?null:session?.user?.id||null} onSave={betaMode||freshTutorialRun?undefined:saveGame} onClear={betaMode||freshTutorialRun?undefined:clearGame} profile={freshTutorialRun?withStartingShards():profile} onProfile={betaMode||freshTutorialRun?undefined:updateProfile} onExit={() => {setFreshTutorialRun(false);setGuided(false);setActiveGame(null);}} />;
  }

  return localizeTree(
    <div className="app">
      <header className="header">
        <div className="logo" style={{fontSize:"clamp(12px,3.5vw,24px)",gap:5,minWidth:0}}>
          <Gamepad2 size={27} />
          <span>PLAYGROUND</span>
        </div>
        <div className="home-header-actions" style={{display:"flex",flexShrink:0,gap:6,alignItems:"center"}}><button className="home-language" style={{whiteSpace:"nowrap",padding:"8px 6px",fontSize:11,minWidth:0}} onClick={()=>setShowGuide(true)} aria-label="게임 설명">? 가이드</button><button className="home-language" onClick={()=>setSettingsOpen(true)} aria-label="설정">⚙ 설정</button><button className="home-fullscreen" style={{whiteSpace:"nowrap",padding:"8px 6px",fontSize:11,minWidth:0}} onClick={toggleFullscreen} aria-pressed={fullscreen}>{fullscreen?<Minimize size={17}/>:<Maximize size={17}/>} {fullscreen?"창 모드":"전체화면"}</button></div>
      </header>

      <main className="main">
        {!fullscreen&&<p className="fullscreen-recommend">더 넓은 전투 화면과 쾌적한 플레이를 위해 전체화면을 권장합니다.</p>}
        {fullscreenHint && <p className="install-help" role="status">{fullscreenHint}</p>}
        <section className="hero">
          <div className="eyebrow">
            <Zap size={14} /> ENDLESS FLEET CHALLENGE
          </div>

          <h1>
            <span>SUPER RUSH</span>
          </h1>

          <p>
            아케이드 슈팅 게임
            <br />
            부하 조각을 수집하고 부하를 육성·합성·승천하세요.
          </p>

          <button
            className="start-button"
            disabled={!authReady} onClick={()=>{setStage(unlockedStage(profile.campaign));setTrialId(0);if(normalSaved)setNewConfirm(true);else launch();}}
          >
            다음 스테이지 <ChevronRight size={20} />
          </button>

          
          <div className="v20-resume"><button className="start-button" disabled={!authReady||!normalSaved} onClick={()=>launch(normalSaved)}>이어하기 <ChevronRight size={20}/></button>{normalSaved&&<><small>Lv.{normalSaved.state.level} · {Math.floor(normalSaved.state.elapsedTime/60)}m {Math.floor(normalSaved.state.elapsedTime%60)}s · {Math.floor(normalSaved.gold)} G · 부하 {normalSaved.units.length}</small><small>{new Date(normalSaved.savedAt).toLocaleString(locale)} 저장</small></>}</div>
          <CampaignV30Panel value={profile.campaign} onChange={campaign=>commitProfile({...profileRef.current,campaign})} onStage={n=>{if(normalSaved&&!window.confirm('저장된 전투 대신 새 스테이지를 시작합니까?'))return;setStage(n);setTrialId(0);setGuided(true);launch();}} onTrial={n=>{if(!dungeonAllowed(profileRef.current.campaign?.growth,n))return;if(normalSaved&&!window.confirm('저장된 전투 대신 일일 던전에 입장합니까?'))return;setStage(1);setTrialId(n);setGuided(false);launch();}}/>
          <button className="install-button" disabled={!authReady} onClick={resetFromStart}>초기화 및 처음부터 시작</button>
          {!session&&<p className="v20-login-hint">현재 브라우저에 저장됩니다. 브라우저 데이터를 삭제하면 저장 내용이 사라질 수 있습니다. 계정에 저장하려면 로그인해 주세요. <button onClick={openLogin}>로그인</button></p>}
          {session&&<p className="v20-login-hint">{saveStatus||'로그인 상태 · 자동 저장 활성화'}</p>}
          {!installed && <><button className="install-button" onClick={installGame}>홈 화면에 게임 추가</button>{installHelp && <p className="install-help" role="status">{installHelp}</p>}</>}
          <div className="free-info">
            현재 버전 <strong>무료 플레이</strong>
          </div>
        </section>

        

        <button className="install-button v46-ach-button" onClick={()=>setShowAchievements(true)}>🏆 업적 {(profile.achievements||[]).length}/30 <small>✦ {profile.starShards||0}</small></button><p className="install-help">최고 점수 {(profile.best||0).toLocaleString()}</p>
        <section className="coming-soon">
          <Swords size={20} />
          <span>YOUR RECORD. YOUR CHALLENGE.</span>
        </section>
      </main>

      <footer>
        <nav aria-label="사이트 정보" style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"12px",margin:"12px 0"}}>{[["/guide.html","게임 가이드·공략"],["/about.html","소개·문의"],["/privacy.html","개인정보처리방침"],["/terms.html","이용 안내"]].map(([href,label])=><a key={href} href={href} style={{color:"#a6d7ff",fontSize:"13px"}}>{label}</a>)}</nav>
        <button className="login-button home-login" onClick={session?()=>cloud.auth.signOut():openLogin}>{session?"로그아웃":"로그인"}</button>
        <br/>
        © 2026 PLAYGROUND. PLAY YOUR BEST.
      </footer>
      {settingsOpen&&<SettingsPanel locale={locale} onLanguage={selectLanguage} audio={audio} onAudio={changeAudio} onClose={()=>setSettingsOpen(false)}/>}
      {languageOpen&&<LanguagePicker onSelect={selectLanguage} onClose={()=>setLanguageOpen(false)}/>}
      {showAchievements&&<Achievements ids={profile.achievements||[]} levels={profile.achievementLevels||{}} shards={profile.starShards||0} onUpgrade={upgradePermanent} onClose={()=>setShowAchievements(false)}/>}
      {showGuide&&<GameGuide onClose={()=>setShowGuide(false)} collection={profile.collection||[]} locale={locale}/>}
      {tutorialChoice&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>튜토리얼</h2><p>첫 전투에서 강화와 자동 강화를 배워보세요.</p><button onClick={()=>{localWrite('star-rush-tutorial-choice','yes');setGuided(true);setTutorialChoice(false);launch();}}>튜토리얼 시작</button><button onClick={()=>{localWrite('star-rush-tutorial-choice','skip');setGuided(false);setTutorialChoice(false);launch();}}>건너뛰기</button></div></div>}{newConfirm&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>새 게임을 시작하시겠습니까?</h2><p>기존 저장 기록이 삭제됩니다.</p><button onClick={()=>{setNewConfirm(false);clearGame();beginNew();}}>새로하기</button><button onClick={()=>setNewConfirm(false)}>취소</button></div></div>}
      {loginOpen&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>{authMode==='signup'?'회원가입':'로그인'}</h2><p>로그인하면 게임 진행 상황을 저장하고 이어할 수 있습니다.</p>{!cloud?<p>현재 로그인 서비스 설정이 완료되지 않았습니다.</p>:<form className="v20-auth" onSubmit={submitAuth}><input type="email" required placeholder="이메일" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" required minLength={6} placeholder="비밀번호" autoComplete={authMode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/><button disabled={authBusy}>{authBusy?'처리 중…':authMode==='signup'?'가입하기':'로그인'}</button><button type="button" onClick={()=>{setAuthMode(authMode==='signup'?'login':'signup');setAuthMessage('');}}>{authMode==='signup'?'로그인으로':'회원가입'}</button></form>}{authMessage&&<p role="status">{authMessage}</p>}<button onClick={()=>setLoginOpen(false)}>닫기</button></div></div>}
    </div>,locale
  );
}
