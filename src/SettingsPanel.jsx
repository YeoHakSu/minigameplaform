import React,{useState} from "react";
import useAndroidBack from "./useAndroidBack.js";
import {LANGUAGES,localizeTree} from "./i18n.jsx";
import './SettingsHomeV70.css';

const INFO_LINKS=[
  ['/guide.html','게임 가이드·공략'],['/about.html','소개·문의'],
  ['/privacy.html','개인정보처리방침'],['/terms.html','이용 안내'],
];

export default function SettingsPanel({locale,onLanguage,audio,onAudio,onClose,onReset,resetDisabled=false,home=null}){
  const [volumeOpen,setVolumeOpen]=useState(false);
  const back=()=>setVolumeOpen(false);
  useAndroidBack(115,()=>{if(!volumeOpen)return false;back();return true;});
  if(volumeOpen)return localizeTree(<div className="v20-overlay" onClick={e=>{if(e.target===e.currentTarget)back();}}>
    <div className="v20-modal sr74-volume" role="dialog" aria-modal="true" aria-label="음량 조절" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();back();}}}>
      <h2>음량 조절</h2>
      {[['music','배경음악'],['effects','효과음']].map(([id,label])=><div key={id}><label className="audio-volume">{label}<input type="range" min="0" max="1" step=".01" value={audio[id]} onChange={e=>onAudio(id,Number(e.target.value))}/><b>{Math.round(audio[id]*100)}%</b></label><button onClick={()=>onAudio(id,audio[id]>0?0:.65)}>{audio[id]>0?'음소거':'소리 켜기'}</button></div>)}
      <label className="audio-volume"><span>게임창을 벗어나면 배경음악 끄기</span><input type="checkbox" checked={audio.pauseMusicInBackground!==false} onChange={e=>onAudio('pauseMusicInBackground',e.target.checked)}/></label>
      <button type="button" onClick={back}>설정으로 돌아가기</button>
    </div>
  </div>,locale);
  return localizeTree(<div className="v20-overlay" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className={'v20-modal'+(home?' sr70-home-settings':'')} role="dialog" aria-modal="true" aria-label="설정">
      <h2>설정</h2>
      {home&&<section className="sr70-settings-account" aria-label="계정 및 저장">
        <h3>계정 및 저장</h3>
        {!home.signedIn&&<p>현재 브라우저에 저장됩니다. 브라우저 데이터를 삭제하면 저장 내용이 사라질 수 있습니다. 계정에 저장하려면 로그인해 주세요.</p>}
        {(home.signedIn||home.saveStatus)&&<p role="status">{home.saveStatus||'로그인 상태 · 자동 저장 활성화'}</p>}
        {home.signedIn?
          <button type="button" disabled={!home.authReady} onClick={home.onLogout}>로그아웃</button>:
          <button type="button" disabled={!home.authReady} onClick={home.onLogin}>로그인</button>}
      </section>}
      {home&&!home.installed&&<section className="sr70-settings-install">
        <button type="button" onClick={home.onInstall}>홈 화면에 게임 추가</button>
        {home.installHelp&&<p role="status">{home.installHelp}</p>}
      </section>}
      <button type="button" aria-haspopup="dialog" onClick={()=>setVolumeOpen(true)}>음량 조절</button>
      <label>언어<select value={locale} onChange={e=>onLanguage(e.target.value)}>{LANGUAGES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      {onReset&&<section style={{marginTop:14,padding:12,border:'1px solid #a95a66',borderRadius:8,background:'#3b202c'}}><strong style={{display:'block',color:'#ffb3bb',marginBottom:6}}>게임 데이터 관리</strong><small style={{display:'block',color:'#e2bdc3',marginBottom:8}}>저장 기록과 성장 상태를 모두 삭제합니다.</small><button type="button" disabled={resetDisabled} onClick={onReset} style={{width:'100%',minHeight:48,background:'#742e3c',border:'1px solid #d97581',color:'#fff',fontWeight:800}}>게임 초기화</button></section>}
      {home&&<section className="sr70-settings-info">
        <h3>사이트 정보</h3>
        <nav aria-label="사이트 정보">{INFO_LINKS.map(([href,label])=><a key={href} href={href+'?lang='+encodeURIComponent(locale)}>{label}</a>)}</nav>
        <p><span>현재 버전</span> <strong>{home.version}</strong></p>
        <small>© 2026 PLAYGROUND. PLAY YOUR BEST.</small>
      </section>}
      <button onClick={onClose}>닫기</button>
    </div>
  </div>,locale);
}
