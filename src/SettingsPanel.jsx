import {BATTLE_NUMBER_FIELDS,battleNumberDisplayText,normalizeBattleNumberDisplay} from './battleNumberDisplay.js';
import {BATTLE_MUSIC_IDS,normalizeBattleMusic,battleMusicName,battleMusicLabels,LoopedBattleTrack} from './battleMusicTracksV175.js';
import BattleVoyageMusic from './games/star-breaker/core/BattleVoyageMusic.js';
import {PROJECTILE_SFX,normalizeProjectileSfx,loadProjectileSfx,playProjectileSample} from './projectileSfxV149.js';
import {backdropDismiss} from './backdropDismissV101.js';
import React,{useEffect,useId,useLayoutEffect,useRef,useState} from "react";
import BetaWalletV76 from "./BetaWalletV76.jsx";
import useAndroidBack from "./useAndroidBack.js";
import {LANGUAGES,localizeTree,translate} from "./i18n.jsx";
import './SettingsHomeV70.css';

const INFO_LINKS=[
  ['/guide.html','게임 가이드·공략'],['/about.html','소개·문의'],['/terms.html','이용 안내'],
];

const settingsBackLabels={ko:'뒤로가기',en:'Back',ja:'戻る','zh-CN':'返回',es:'Volver',fr:'Retour',de:'Zurück',pt:'Voltar'};

export function SettingsExitButton({locale,goBack=false,onClick}){
  return <footer className="sr-settings-exit-row">
    <button type="button" className="sr-settings-exit" onClick={onClick}>
      {goBack?(settingsBackLabels[locale]??settingsBackLabels.en):'닫기'}
    </button>
  </footer>;
}

const projectileSfxLabel=(id,t)=>{
  const sound=PROJECTILE_SFX.find(candidate=>candidate.id===id);
  return sound?id+'. '+t(sound.ko):t('기존 발사음');
};

function ProjectileSfxSetting({locale,id,effects,onOpen}){
  const key=normalizeProjectileSfx(id),t=label=>translate(label,locale),inputId=useId();
  const [failed,setFailed]=useState(false),ref=useRef({context:null,ticket:0});
  useEffect(()=>()=>{const state=ref.current;state.ticket++;state.context?.close()?.catch(()=>{});state.context=null;},[]);
  useEffect(()=>{ref.current.ticket++;},[key,effects]);
  const play=async()=>{
    const state=ref.current,ticket=++state.ticket;
    setFailed(false);
    try{
      const Context=window.AudioContext??window.webkitAudioContext;
      if(!Context)throw Error('Audio unavailable');
      const ctx=state.context??(state.context=new Context());
      await ctx.resume();
      const buffer=await loadProjectileSfx(ctx,key);
      if(state.ticket!==ticket)return;
      if(!playProjectileSample(ctx,ctx.destination,buffer,effects))setFailed(true);
    }catch{if(state.ticket===ticket)setFailed(true);}
  };
  return <div className="sr-projectile-sfx-setting">
   <span id={inputId}>{t('공격 발사음')}</span>
   <div><button type="button" className="sr-projectile-sfx-trigger" aria-describedby={inputId} onClick={onOpen}>
    <span>{projectileSfxLabel(key,t)}</span><span aria-hidden="true">›</span>
   </button><button type="button" onClick={play} disabled={!key||effects<=0}>{t('미리 듣기')}</button></div>
   {failed&&<small role="status">{t('소리를 재생하지 못했습니다.')}</small>}
  </div>;
}

function BattleMusicPicker({locale,selected,volume,onPick,onPreview}){
 const labels=battleMusicLabels(locale),[title,playLabel,stopLabel,failedLabel]=labels;
 const [playing,setPlaying]=useState(null),[failed,setFailed]=useState(false);
 const audio=useRef({context:null,track:null,timer:null,serial:0});
 const report=useRef(onPreview);report.current=onPreview;
 const stop=(stateUpdate=true)=>{
  const a=audio.current;
  a.serial++;
  if(a.timer!==null){clearTimeout(a.timer);a.timer=null;}
  a.track?.stop();a.track=null;
  if(stateUpdate)setPlaying(null);
  report.current?.(false);
 };
 useEffect(()=>{
  const dismiss=()=>{if(document.hidden&&audio.current.track)stop();};
  document.addEventListener('visibilitychange',dismiss);
  return ()=>{document.removeEventListener('visibilitychange',dismiss);stop(false);audio.current.context?.close()?.catch(()=>{});};
 },[]);
 const listen=async id=>{
  if(playing===id){stop();return;}
  stop();setFailed(false);
  const a=audio.current,ticket=++a.serial;
  try{
   const AudioCtx=window.AudioContext??window.webkitAudioContext;
   if(!AudioCtx)throw Error('unavailable');
   const ctx=a.context??(a.context=new AudioCtx());
   report.current?.(true);setPlaying(id);
   await ctx.resume();
   if(a.serial!==ticket)return;
   const failedPreview=()=>{if(a.serial===ticket){stop();setFailed(true);}};
   const level=volume==null ? .65 : Math.min(1,Math.max(0,Number(volume)||0));
   a.track=id?new LoopedBattleTrack(ctx,id,level,ctx.destination,failedPreview):new BattleVoyageMusic(ctx,()=>({boss:false}),level,ctx.destination);
   void a.track.start();
   a.timer=setTimeout(()=>{if(a.serial===ticket)stop();},10000);
  }catch{if(a.serial===ticket){stop();setFailed(true);}}
 };
 return <div className="sr93-settings-list sr175-battle-music-picker" role="group" aria-label={title}>
  {BATTLE_MUSIC_IDS.map(id=><div className="sr175-battle-music-row" key={id}>
   <button type="button" data-battle-music-id={id} className="sr93-settings-row" aria-pressed={selected===id} onClick={()=>{stop();onPick(id);}}>
    <span>{id? id+'. ':''}{battleMusicName(id,locale)}</span>{selected===id&&<span aria-hidden="true">✓</span>}
   </button>
   <button type="button" data-preview-music-id={id} className="sr175-battle-music-preview" aria-label={(playing===id?stopLabel:playLabel)+' '+battleMusicName(id,locale)} aria-pressed={playing===id} disabled={Number(volume)===0} onClick={()=>listen(id)}>
    <span aria-hidden="true">{playing===id?'■':'▶'}</span>
   </button>
  </div>)}
  {failed&&<small role="status">{failedLabel}</small>}
 </div>;
}

export default function SettingsPanel({locale,onLanguage,audio,onAudio,onClose,onReset,resetScope,resetDisabled=false,home=null,beta=null,researchNotifications=null,initialPage='main',returnToBattleMenu=false,onBattleMusicPreview,battleNumberDisplay,onBattleNumberDisplay}){
  const [page,setPage]=useState(initialPage);
  const panel=useRef(null),notificationNote=useId();
  useLayoutEffect(()=>{panel.current?.focus({preventScroll:true});},[page]);
  const b=locale==='ko';
  const musicTitle=battleMusicLabels(locale)[0],selectedBattleMusic=normalizeBattleMusic(audio.battleMusic);
  const displayText=battleNumberDisplayText(locale),displayValues=normalizeBattleNumberDisplay(battleNumberDisplay);
  const titles={main:'설정',display:displayText[0],volume:'음량 조절',projectile:'공격 발사음',battleMusic:musicTitle,language:'언어',notifications:b?'알림':'Notifications',account:b?'계정':'Account',info:b?'게임 정보':'Game info',data:b?'게임 데이터 관리':'Game data',beta:b?'재화 설정':'Resource settings'};
  const back=()=>{if(page==='main')onClose();else setPage(['projectile','battleMusic'].includes(page)?'volume':'main');};
  useAndroidBack(115,()=>{if(page==='main')return false;back();return true;});
  const add=(id,disabled=false)=><button type="button" data-settings-menu={id} className="sr93-settings-row" disabled={disabled}
    onClick={()=>setPage(id)}><span>{titles[id]}</span><span aria-hidden="true">›</span></button>;
  const link=(href,label)=><a key={href} href={href+'?lang='+encodeURIComponent(locale)}>{label}</a>;
  return localizeTree(<div className="v20-overlay" {...backdropDismiss(onClose)}>
    <section className={`v20-modal sr93-settings-shell${page==='beta'?' sr76-beta-modal':''}${page==='volume'?' sr74-volume':''}`} data-settings-page={page}
      role="dialog" aria-modal="true" aria-label={titles[page]} ref={panel} tabIndex={-1} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back();}}}>
      <h2>{titles[page]}</h2>
      {page==='main'&&<div className="sr93-settings-list">
        {add('volume')}{onBattleNumberDisplay&&add('display')}{add('language')}{researchNotifications&&add('notifications')}{home&&add('account')}{home&&add('info')}
        {beta&&add('beta',!home?.authReady)}{onReset&&add('data')}
      </div>}
      {page==='display'&&<div className="sr93-settings-list">
        {BATTLE_NUMBER_FIELDS.map((kind,index)=><button key={kind} type="button" className="sr93-settings-row sr192-number-switch"
          role="switch" aria-checked={displayValues[kind]} data-battle-number-setting={kind}
          onClick={()=>onBattleNumberDisplay?.(kind,!displayValues[kind])}>
          <span>{displayText[index+1]}</span><span aria-hidden="true">{displayValues[kind]?'ON':'OFF'}</span>
        </button>)}
      </div>}
      {page==='account'&&home&&<div className="sr70-settings-account">
        {home.signedIn?<>{home.saveStatus&&<p role="status">{home.saveStatus}</p>}
          <button type="button" disabled={!home.authReady} onClick={home.onLogout}>로그아웃</button></>:
          <button type="button" disabled={!home.authReady} onClick={home.onLogin}>로그인</button>}
      </div>}
      {page==='volume'&&<>
        {[['music','배경음악'],['effects','효과음']].map(([id,label])=><div key={id}><label className="audio-volume">{label}<input type="range" min="0" max="1" step=".01" value={audio[id]} onChange={e=>onAudio(id,Number(e.target.value))}/><b>{Math.round(audio[id]*100)}%</b></label><button onClick={()=>onAudio(id,audio[id]>0?0:.65)}>{audio[id]>0?'음소거':'소리 켜기'}</button></div>)}
        <button type="button" className="sr93-settings-row sr175-music-open" data-settings-menu="battleMusic" onClick={()=>setPage('battleMusic')}><span>{musicTitle}</span><span>{battleMusicName(selectedBattleMusic,locale)} ›</span></button>
        <ProjectileSfxSetting locale={locale} id={audio.projectileSfx} effects={audio.effects} onOpen={()=>setPage('projectile')}/>
        <label className="audio-volume"><span>게임창을 벗어나면 배경음악 끄기</span><input type="checkbox" checked={audio.pauseMusicInBackground!==false} onChange={e=>onAudio('pauseMusicInBackground',e.target.checked)}/></label>
      </>}
      {page==='battleMusic'&&<BattleMusicPicker locale={locale} volume={audio.music} selected={selectedBattleMusic} onPick={id=>onAudio('battleMusic',id)} onPreview={onBattleMusicPreview}/>}
      {page==='projectile'&&<div className="sr93-settings-list sr-projectile-sfx-list">
        {[0,...PROJECTILE_SFX.map(s=>s.id)].map(id=>{
          const selected=id===normalizeProjectileSfx(audio.projectileSfx);
          return <button type="button" key={id} data-projectile-sfx-id={id} className="sr93-settings-row" aria-pressed={selected}
            onClick={()=>{onAudio('projectileSfx',id);setPage('volume');}}>
            <span>{projectileSfxLabel(id,label=>translate(label,locale))}</span>{selected&&<span aria-hidden="true">✓</span>}
          </button>;
        })}
      </div>}
      {page==='notifications'&&researchNotifications&&<div className="sr102-notification-settings">
        <label className="sr102-research-notification">
          <span>{b?'연구 완료 알림':'Research completion alerts'}</span>
          <input type="checkbox" aria-describedby={notificationNote} data-research-notification
            checked={researchNotifications.checked} disabled={!researchNotifications.supported||researchNotifications.busy}
            onChange={e=>{void researchNotifications.toggle(e.target.checked);}}/>
        </label>
        <small id={notificationNote} role="status" className="sr93-settings-note">
          {!researchNotifications.supported?(b?'안드로이드 앱에서 설정할 수 있습니다.':'Available in the Android app.'):
           researchNotifications.denied?(b?'안드로이드 설정에서 슈퍼 러시의 알림을 허용해 주세요.':'Allow Super Rush notifications in Android settings.'):
           researchNotifications.error?(b?'알림 상태를 확인하지 못했습니다. 다시 시도해 주세요.':'Could not update notifications. Please try again.'):
           (b?'게임을 닫아도 연구가 완료되면 알려드립니다.':'Get notified when research completes, even if the game is closed.')}
        </small>
      </div>}
      {page==='language'&&<div className="sr93-settings-list">{LANGUAGES.map(([id,label])=><button type="button" key={id} className="sr93-settings-row" aria-pressed={locale===id} onClick={()=>onLanguage(id)}>
        <span>{label}</span>{locale===id&&<span aria-hidden="true">✓</span>}
      </button>)}</div>}
      {page==='info'&&home&&<div className="sr70-settings-info">
        <h3>SUPER RUSH</h3>
        <p><span>현재 버전</span> <strong>{home.version}</strong></p>
        <small>© 2026 PLAYGROUND. PLAY YOUR BEST.</small>
        <nav aria-label={titles.info}>{INFO_LINKS.map(([href,label])=>link(href,label))}</nav>
        <footer>{link('/privacy.html',b?'개인정보 처리방침':'Privacy policy')}</footer>
      </div>}
      {page==='data'&&onReset&&<div className="sr93-settings-data">
        <p>{resetScope||'저장 기록과 성장 상태를 모두 삭제합니다.'}</p>
        <button type="button" disabled={resetDisabled} onClick={onReset}>게임 초기화</button>
      </div>}
      {page==='beta'&&beta&&<>
        {!beta.active&&beta.start&&<button type="button" className="sr93-settings-secondary" data-start-beta-session onClick={beta.start}>{b?'테스트 시작':'Start test session'}</button>}
        <BetaWalletV76 campaign={beta.campaign} locale={locale} onApply={beta.apply} onMaxFunds={beta.maxFunds} onArea2={beta.area2} onPromotion={beta.promotion} onMaxResearch={beta.maxResearch} onResetResearch={beta.resetResearch} onStepResearch={beta.stepResearch}/>
        <small className="sr93-settings-note">{b?'테스트 값은 바로 적용되며 결제·랭킹에는 반영되지 않습니다.':'Test values apply here only and do not affect purchases or rankings.'}</small>
        {beta.active&&<button type="button" className="sr93-settings-secondary" onClick={beta.leave}>{b?'테스트 변경 되돌리기':'Undo test changes'}</button>}
      </>}
      <SettingsExitButton locale={locale} goBack={returnToBattleMenu||page!=='main'} onClick={back}/>
    </section>
  </div>,locale);
}
