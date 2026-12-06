import {takeBattleSupplies,applyTestWallet,TEST_WALLET,migrateCampaignV38,productionInfo,claimProduction} from './games/star-breaker/core/economyV36.js';
import EntryV34 from './EntryV34.jsx';
import {applyBattleProgress,dungeonAllowed} from './games/star-breaker/core/growthV31.js';
import CampaignV30Panel from './CampaignV30Panel.jsx';
import {STAGE_COUNT,unlockedStage,finishCampaign,normalizeCampaign} from './games/star-breaker/core/campaignV30.js';
import {settleLabResearch,applyDungeonResearchCredit} from './games/star-breaker/core/labV50.js';
import {upgradeAchievement,rewardFinishedRun,withStartingShards,claimAchievementRewards,syncAccountAchievements} from './games/star-breaker/core/achievements.js';
import Achievements from './games/star-breaker/Achievements.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import {localizeTree,LocaleContext,LANGUAGES,LanguagePicker} from "./i18n.jsx";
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
import DungeonChallengeV63 from './DungeonChallengeV63.jsx';

export default function App() {
  const [activeGame, setActiveGame] = useState(null);
  const [entryAccepted,setEntryAccepted]=useState(false),[battleBoost,setBattleBoost]=useState(null),[firstBattlePending,setFirstBattlePending]=useState(false);
  const [gameConfirm,setGameConfirm]=useState(null);const askGameConfirm=(title,message,action,label="확인")=>setGameConfirm({title,message,action,label});
  // The language picker starts onboarding only for a new or reset profile.
  const [locale,setLocale]=useState(()=>{const stored=localRead('star-rush-language');return LANGUAGES.some(([id])=>id===stored)?stored:null;});
  const [stage,setStage]=useState(1),[trialId,setTrialId]=useState(0);
  const [returnToDungeons,setReturnToDungeons]=useState(false);
  const [freshTutorialRun,setFreshTutorialRun]=useState(false);
  const [languageOpen,setLanguageOpen]=useState(false);
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [audio,setAudio]=useState(()=>({...{music:.65,effects:.7,pauseMusicInBackground:true},...localRead('star-rush-audio')}));
  const changeAudio=(kind,value)=>setAudio(old=>{const next={...old,[kind]:kind==='pauseMusicInBackground'?Boolean(value):Math.max(0,Math.min(1,Number(value)||0))};localWrite('star-rush-audio',next);return next;});
  const selectLanguage=id=>{if(!LANGUAGES.some(x=>x[0]===id))return;localWrite('star-rush-language',id);if(!locale)setFirstBattlePending(true);setLocale(id);setLanguageOpen(false);};
  useEffect(()=>{document.documentElement.lang=locale||'en';},[locale]);
  const [showGuide,setShowGuide]=useState(false),[showAchievements,setShowAchievements]=useState(false);
  const [session,setSession]=useState(null),[authReady,setAuthReady]=useState(!cloud),[loginOpen,setLoginOpen]=useState(false),[authMode,setAuthMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[authMessage,setAuthMessage]=useState(''),[authBusy,setAuthBusy]=useState(false),[saveStatus,setSaveStatus]=useState(''),[resumeData,setResumeData]=useState(null),[saved,setSaved]=useState(()=>localRead('star-rush-guest-save')||null),[newConfirm,setNewConfirm]=useState(false),[showCollection,setShowCollection]=useState(false);
  const [betaMode,setBetaMode]=useState(false);const [tutorialChoice,setTutorialChoice]=useState(false);const [guided,setGuided]=useState(false);const beginNew=()=>{setGuided(true);launch();};
  const normalSaved=null;
  const [profile,setProfile]=useState(()=>withStartingShards(localRead('star-rush-guest-profile')));
  const profileRef=useRef(profile),savedRef=useRef(saved),userRef=useRef(undefined),queue=useRef(Promise.resolve()),revision=useRef(0);
  const persist=(id,snapshot,stats)=>{if(!id)return Promise.resolve();const localOk=localWrite('star-rush-account-'+id,{snapshot,profile:stats,updatedAt:Date.now()});const payload={user_id:id,snapshot,profile:stats,updated_at:new Date().toISOString()};queue.current=queue.current.catch(()=>{}).then(async()=>{if(userRef.current!==id)return;const {error}=await cloud.from('star_rush_saves').upsert(payload,{onConflict:'user_id'});if(error){const failure=new Error(error.message);failure.localSaved=localOk;throw failure;}});return queue.current;};
  useEffect(()=>{if(!cloud)return;let mounted=true;const load=async s=>{if(!mounted)return;const id=s?.user?.id||null;if(userRef.current===id){setSession(s);return;}const token=++revision.current;userRef.current=id;setSession(s);setAuthReady(false);setSaveStatus('');if(!id){const guest=syncAccountAchievements(withStartingShards(localRead('star-rush-guest-profile')));profileRef.current=guest;setProfile(guest);savedRef.current=localRead('star-rush-guest-save')||null;setSaved(savedRef.current);setAuthReady(true);return;}let record=localRead('star-rush-account-'+id);try{const {data,error}=await cloud.from('star_rush_saves').select('snapshot,profile,updated_at').eq('user_id',id).maybeSingle();if(error)throw error;if(data&&(!record||Date.parse(data.updated_at)>=record.updatedAt))record={snapshot:data.snapshot,profile:data.profile,updatedAt:Date.parse(data.updated_at)};}catch{if(mounted&&revision.current===token)setSaveStatus('클라우드 연결 불가 · 이 기기의 저장 기록을 사용합니다.');}if(!mounted||revision.current!==token)return;const stats=syncAccountAchievements(withStartingShards(record?.profile));profileRef.current=stats;setProfile(stats);const snapshot=record?.snapshot?.version===20?record.snapshot:null;savedRef.current=snapshot;setSaved(snapshot);setAuthReady(true);};
    const {data:{subscription}}=cloud.auth.onAuthStateChange((_event,s)=>{setTimeout(()=>load(s),0);});cloud.auth.getSession().then(({data,error})=>{if(error)throw error;return load(data.session);}).catch(()=>{if(mounted&&userRef.current===undefined){setAuthReady(true);setSaveStatus("로그인 연결 불가 · 게스트 플레이 가능");}});return()=>{mounted=false;subscription.unsubscribe();};},[]);
  const openLogin=()=>{setAuthMode('login');setAuthMessage('');setLoginOpen(true);};
  const submitAuth=async e=>{e.preventDefault();if(!cloud||authBusy)return;setAuthBusy(true);setAuthMessage('');try{const response=authMode==='signup'?await cloud.auth.signUp({email,password}):await cloud.auth.signInWithPassword({email,password});if(response.error)throw response.error;if(response.data.session){setLoginOpen(false);setPassword('');}else setAuthMessage('가입 확인 메일을 확인한 후 로그인해 주세요.');}catch(err){setAuthMessage(err.message||'로그인에 실패했습니다.');}finally{setAuthBusy(false);}};
  // Persist account growth only; never persist a resumable combat snapshot.
  const saveGame=async snapshot=>{if(snapshot.campaignTrial||!snapshot.growthRun)return;const old=profileRef.current,campaign=normalizeCampaign(old.campaign);campaign.growth=applyBattleProgress(campaign.growth,snapshot.growthRun);const next={...old,campaign};profileRef.current=next;setProfile(next);const id=userRef.current;if(!id){localRemove('star-rush-guest-save');if(!localWrite('star-rush-guest-profile',next))throw Error('성장 기록 저장 실패');}else await persist(id,null,next);};
  const clearGame=()=>{const id=userRef.current;if(!id){localRemove('star-rush-guest-save');savedRef.current=null;setSaved(null);return;}savedRef.current=null;setSaved(null);persist(id,null,profileRef.current).catch(()=>setSaveStatus('클라우드 저장 삭제 동기화 실패'));};
  const resetFromStart=async()=>{const id=userRef.current;const blank=withStartingShards({collection:[],best:0,achievements:[],achievementLevels:{},rewardedRuns:{},starShards:0,campaign:migrateCampaignV38()});setAuthReady(false);try{if(id){await persist(id,null,blank);}else{if(!localWrite('star-rush-guest-profile',blank)||!localWrite('star-rush-guest-save',null))throw Error('local reset failed');localRemove('star-rush-guest-save');}}catch(err){if(!err.localSaved){setSaveStatus('초기화 실패 · 다시 시도해 주세요.');setAuthReady(true);return;}setSaveStatus('기기 초기화 완료 · 클라우드 동기화 실패');}profileRef.current=blank;setProfile(blank);savedRef.current=null;setSaved(null);localRemove('star-rush-legacy-beta-save');localRemove('star-rush-tutorial-choice');localRemove('super-rush-v30-guide-1');localRemove('super-rush-v30-guide-2');localRemove('star-rush-language');localRemove('super-rush-auto-boss');localRemove('super-rush-v59-tutorial-seen');setFirstBattlePending(false);setShowAchievements(false);setShowCollection(false);setGuided(false);setFreshTutorialRun(false);setBetaMode(false);setResumeData(null);setActiveGame(null);setLocale(null);setAuthReady(true);};
  const commitProfile=next=>{next=syncAccountAchievements(next);profileRef.current=next;setProfile(next);const id=userRef.current;if(id)persist(id,null,next).catch(()=>setSaveStatus('업적 클라우드 동기화 실패'));else if(!localWrite('star-rush-guest-profile',next))setSaveStatus('업적 저장 실패');};
  const labDeadline=profile.campaign?.labV50?.active?.endsAt;
  useEffect(()=>{
    if(!authReady||!Number.isSafeInteger(labDeadline))return;
    let timer;
    const sync=()=>{
      window.clearTimeout(timer);
      const current=profileRef.current;
      const next=settleLabResearch(current.campaign);
      if(next!==current.campaign){commitProfile({...current,campaign:next});return;}
      if(labDeadline>Date.now())timer=window.setTimeout(sync,Math.min(2147483647,Math.max(1,labDeadline-Date.now())));
    };
    sync();
    window.addEventListener('focus',sync);
    document.addEventListener('visibilitychange',sync);
    return()=>{window.clearTimeout(timer);window.removeEventListener('focus',sync);document.removeEventListener('visibilitychange',sync);};
  },[authReady,labDeadline]);
  useEffect(()=>{
    if(!authReady)return;
    const current=profileRef.current,legacy=!current.campaign?.simplifiedV38;
    if(legacy||!current.campaign?.researchCurrencyMigratedV59||(TEST_WALLET.enabled&&current.campaign?.testWalletVersion!==TEST_WALLET.version)){
      if(legacy){savedRef.current=null;setSaved(null);if(!userRef.current)localRemove('star-rush-guest-save');}
      const campaign=migrateCampaignV38(current.campaign);
      if(legacy)campaign.growth.coins+=Math.max(0,Math.floor(Number(current.starShards)||0));
      commitProfile({...current,...(legacy?{starShards:0,achievementLevels:{}}:{}),campaign});
    }
  },[authReady,profile.campaign?.simplifiedV38,profile.campaign?.testWalletVersion,profile.campaign?.researchCurrencyMigratedV59]);
  const claimAchievement=id=>{commitProfile(claimAchievementRewards(profileRef.current,id));};
  const upgradePermanent=id=>{const next=upgradeAchievement(profileRef.current,id);if(next)commitProfile(next);};
  const updateProfile=patch=>{const old=profileRef.current;let next={...old,achievements:[...new Set([...(old.achievements||[]),...(patch.achievements||[])])],collection:[...new Set([...(old.collection||[]),...(patch.collection||[])])],best:Math.max(old.best||0,patch.best||0)};if(patch.campaignRun)next={...next,campaign:applyDungeonResearchCredit(finishCampaign(old.campaign,patch.campaignRun))};const run=patch.campaignRun, dungeonRewarded=Boolean(run?.trialId&&!old.campaign?.growth?.dungeonRuns?.[run.id]&&next.campaign?.growth?.dungeonRuns?.[run.id]);if(!patch.campaignRun&&next.best===old.best&&next.collection.length===(old.collection||[]).length&&next.achievements.length===(old.achievements||[]).length&&(next.starShards||0)===(old.starShards||0))return;commitProfile(next);return {dungeonRewarded};};
  const collectBaseProduction=()=>{const current=profileRef.current,now=Date.now(),amount=productionInfo(current.campaign,now).amount;if(!amount.gold&&!amount.relic)return null;commitProfile({...current,campaign:claimProduction(current.campaign,now)});return amount;};
  const prepareSupplies=()=>{const current=profileRef.current,r=takeBattleSupplies(current.campaign);setBattleBoost(r.boost);if(r.boost.gold)commitProfile({...current,campaign:r.campaign});};
  const launch=(data=null,beta=false,fullscreenRequested=false)=>{try{history.replaceState({...history.state,starRushEntry:Date.now()},'',location.href);}catch{}setBetaMode(false);if(data){setStage(data.campaignStage||data.campaignRun?.id||1);setTrialId(data.campaignTrial||0);}setResumeData(data);setActiveGame('star-breaker');};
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

  const enterGame=async(wantsFull)=>{if(!authReady)return;if(wantsFull&&!document.fullscreenElement&&!document.webkitFullscreenElement&&!installed){const root=document.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;if(request){try{await request.call(root);setFullscreenHint('');}catch{setFullscreenHint('전체화면을 지원하지 않아 창 모드로 시작합니다.');}}else setFullscreenHint('전체화면을 지원하지 않아 창 모드로 시작합니다.');}else if(!wantsFull&&(document.fullscreenElement||document.webkitFullscreenElement)){try{const exit=document.exitFullscreen||document.webkitExitFullscreen;await exit?.call(document);}catch{}}setEntryAccepted(true);};
  useEffect(()=>{
    if(!firstBattlePending||!authReady||!locale)return;
    setFirstBattlePending(false);setEntryAccepted(true);setStage(1);setTrialId(0);setReturnToDungeons(false);setGuided(true);setFreshTutorialRun(false);prepareSupplies();launch();
  },[firstBattlePending,authReady,locale]);
  if(!locale)return <LanguagePicker onSelect={selectLanguage}/>;
  if(firstBattlePending)return null;
  if(!entryAccepted)return <LocaleContext.Provider value={locale}><EntryV34 campaign={profile.campaign} snapshot={normalSaved} ready={authReady} onStart={enterGame}/></LocaleContext.Provider>;
  if(activeGame==='star-breaker'&&trialId){
    return <LocaleContext.Provider value={locale}><DungeonChallengeV63 key={trialId} trialId={trialId} locale={locale}
      onResult={run=>run.won&&dungeonAllowed(profileRef.current.campaign?.growth,trialId)?updateProfile({campaignRun:{...run,stage:1,trialId,kills:0,bosses:0}}):{dungeonRewarded:false}}
      onExit={()=>{setReturnToDungeons(true);setFreshTutorialRun(false);setGuided(false);setActiveGame(null);}}
    /></LocaleContext.Provider>;
  }
  if (activeGame === "star-breaker") {
    return <LocaleContext.Provider value={locale}><StarBreaker key={stage+':'+trialId} battleBoost={battleBoost} onNextStage={()=>{prepareSupplies();setResumeData(null);setTrialId(0);setStage(n=>Math.min(STAGE_COUNT,n+1));}} stageNumber={stage} trialId={trialId} locale={locale} onLanguage={selectLanguage} audio={audio} onAudio={changeAudio} autoStart guided={guided&&stage===1&&!trialId&&!resumeData} betaMode={betaMode} resumeData={resumeData} accountId={freshTutorialRun?null:session?.user?.id||null} onSave={betaMode||freshTutorialRun||trialId?undefined:saveGame} onClear={betaMode||freshTutorialRun||trialId?undefined:clearGame} guideGrowth={profile.campaign?.growth} profile={freshTutorialRun?withStartingShards():profile} onProfile={betaMode||freshTutorialRun?undefined:updateProfile} onDungeonExit={()=>{setReturnToDungeons(true);setFreshTutorialRun(false);setGuided(false);setActiveGame(null);}} onExit={() => {setReturnToDungeons(false);setFreshTutorialRun(false);setGuided(false);setActiveGame(null);}} /></LocaleContext.Provider>;
  }

  return <LocaleContext.Provider value={locale}>{localizeTree(
    <div className="app sr33-home">
      <main className="main sr32-home-main">
        {fullscreenHint && <p className="install-help" role="status">{fullscreenHint}</p>}
        <CampaignV30Panel onProductionClaim={collectBaseProduction} onResearchUpdate={update=>{const current=profileRef.current,next=update(current.campaign);if(next!==current.campaign)commitProfile({...current,campaign:next});}} returnToDungeons={returnToDungeons} askConfirm={askGameConfirm} snapshot={normalSaved} fullscreen={fullscreen} fullscreenHint={fullscreenHint} onFullscreen={toggleFullscreen} onGuide={()=>setShowGuide(true)} onSettings={()=>setSettingsOpen(true)} value={profile.campaign} disabled={!authReady} canResume={false} achievementPending={(profile.achievements||[]).filter(id=>!(profile.achievementClaimed||[]).includes(id)).length} onAchievements={()=>setShowAchievements(true)} onChange={campaign=>commitProfile({...profileRef.current,campaign})} onStage={n=>{if(!authReady)return;const campaign=normalizeCampaign(profileRef.current.campaign);campaign.selectedStage=n;commitProfile({...profileRef.current,campaign});prepareSupplies();setStage(n);setTrialId(0);setGuided(false);launch();}} onTrial={n=>{if(!authReady||!dungeonAllowed(profileRef.current.campaign?.growth,n))return;setBattleBoost(null);setStage(1);setTrialId(n);setGuided(false);launch();}}/>
        <details className="sr32-home-tools"><summary>계정 · 설치 · 기타 설정</summary>

          {!session&&<p className="v20-login-hint">현재 브라우저에 저장됩니다. 브라우저 데이터를 삭제하면 저장 내용이 사라질 수 있습니다. 계정에 저장하려면 로그인해 주세요. <button onClick={openLogin}>로그인</button></p>}
          {session&&<p className="v20-login-hint">{saveStatus||'로그인 상태 · 자동 저장 활성화'}</p>}
          {!installed && <><button className="install-button" onClick={installGame}>홈 화면에 게임 추가</button>{installHelp && <p className="install-help" role="status">{installHelp}</p>}</>}
          <div className="free-info">
            현재 버전 <strong>V63 · 무료 플레이</strong>
          </div>
        </details>

        <button style={{display:'none'}} className="install-button v46-ach-button" onClick={()=>setShowAchievements(true)}>🏆 업적 {(profile.achievements||[]).length}/30 <small>✦ {profile.starShards||0}</small></button><p className="install-help">최고 점수 {(profile.best||0).toLocaleString(locale)}</p>
        
      </main>

      <footer>
        <nav aria-label="사이트 정보" style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"12px",margin:"12px 0"}}>{[["/guide.html","게임 가이드·공략"],["/about.html","소개·문의"],["/privacy.html","개인정보처리방침"],["/terms.html","이용 안내"]].map(([href,label])=><a key={href} href={href+"?lang="+encodeURIComponent(locale)} style={{color:"#a6d7ff",fontSize:"13px"}}>{label}</a>)}</nav>
        <button className="login-button home-login" onClick={session?()=>cloud.auth.signOut():openLogin}>{session?"로그아웃":"로그인"}</button>
        <br/>
        © 2026 PLAYGROUND. PLAY YOUR BEST.
      </footer>
      {gameConfirm&&<div className="sr35-confirm-overlay" role="dialog" aria-modal="true" aria-label={gameConfirm.title}><div className="sr35-confirm"><h2>{gameConfirm.title}</h2><p>{gameConfirm.message}</p><div><button onClick={()=>setGameConfirm(null)}>취소</button><button onClick={()=>{const fn=gameConfirm.action;setGameConfirm(null);fn();}}>{gameConfirm.label}</button></div></div></div>}
      {settingsOpen&&<SettingsPanel locale={locale} onLanguage={selectLanguage} audio={audio} onAudio={changeAudio} onClose={()=>setSettingsOpen(false)} resetDisabled={!authReady} onReset={()=>{setSettingsOpen(false);askGameConfirm("게임 초기화","모든 저장 기록과 성장 상태가 삭제됩니다. 복구할 수 없습니다.",resetFromStart,"초기화");}}/>}
      {languageOpen&&<LanguagePicker onSelect={selectLanguage} onClose={()=>setLanguageOpen(false)}/>}
      {showAchievements&&<Achievements profile={profile} ids={profile.achievements||[]} claimed={profile.achievementClaimed||[]} onClaim={claimAchievement} onClose={()=>setShowAchievements(false)}/>}
      {showGuide&&<GameGuide onClose={()=>setShowGuide(false)} growth={profile.campaign?.growth} locale={locale}/>}
      {tutorialChoice&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>튜토리얼</h2><p>첫 전투에서 본체를 직접 강화해 보세요.</p><button onClick={()=>{localWrite('star-rush-tutorial-choice','yes');setGuided(true);setTutorialChoice(false);launch();}}>튜토리얼 시작</button><button onClick={()=>{localWrite('star-rush-tutorial-choice','skip');setGuided(false);setTutorialChoice(false);launch();}}>건너뛰기</button></div></div>}{newConfirm&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>새 게임을 시작하시겠습니까?</h2><p>기존 저장 기록이 삭제됩니다.</p><button onClick={()=>{setNewConfirm(false);clearGame();beginNew();}}>새로하기</button><button onClick={()=>setNewConfirm(false)}>취소</button></div></div>}
      {loginOpen&&<div className="v20-overlay"><div className="v20-modal" role="dialog" aria-modal="true"><h2>{authMode==='signup'?'회원가입':'로그인'}</h2><p>로그인하면 게임 진행 상황을 저장하고 이어할 수 있습니다.</p>{!cloud?<p>현재 로그인 서비스 설정이 완료되지 않았습니다.</p>:<form className="v20-auth" onSubmit={submitAuth}><input type="email" required placeholder="이메일" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" required minLength={6} placeholder="비밀번호" autoComplete={authMode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/><button disabled={authBusy}>{authBusy?'처리 중…':authMode==='signup'?'가입하기':'로그인'}</button><button type="button" onClick={()=>{setAuthMode(authMode==='signup'?'login':'signup');setAuthMessage('');}}>{authMode==='signup'?'로그인으로':'회원가입'}</button></form>}{authMessage&&<p role="status">{authMessage}</p>}<button onClick={()=>setLoginOpen(false)}>닫기</button></div></div>}
    </div>,locale
  )}</LocaleContext.Provider>;
}
