import React,{useEffect,useRef} from 'react';
import StarfieldV124 from '../../StarfieldV124.jsx';
import {localized} from '../../i18n.jsx';
import {chapterStageLabel} from './core/stagePickerV78.js';

function StageResultV125({stage,won,onNext,onRetry,onExit,lobbyOnly=false}){
 const primary=useRef(null);
 useEffect(()=>primary.current?.focus({preventScroll:true}),[]);
 return <section className="sr125-stage-end" data-outcome={won?'cleared':'failed'} role="dialog"
  aria-modal="true" aria-labelledby="sr125-result-title">
  <StarfieldV124/>
  <div className="sr125-end-emblem" aria-hidden="true">
   {won&&<span className="sr125-end-sunlight"/>}
   {won?<svg viewBox="0 0 72 72"><path d="m16 36 14 14 27-29" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="square"/></svg>:<span>!</span>}
  </div>
  <div className="sr125-end-caption">
   <span>{'스테이지 '+chapterStageLabel(stage)}</span>
   <h2 id="sr125-result-title">{won?'클리어':'실패'}</h2>
  </div>
  <div className="sr125-end-actions">
   {lobbyOnly?<button type="button" ref={primary} className="sr125-end-primary" onClick={onExit}>메인 메뉴 가기</button>:<>
   <button type="button" ref={primary} className="sr125-end-primary" onClick={onNext||onRetry}>{onNext?'다음 스테이지':'다시 도전'}</button>
   <button type="button" onClick={onExit}>메인 메뉴</button>
   {onNext&&<button type="button" className="sr125-end-retry" onClick={onRetry}>다시 도전</button>}</>}
  </div>
 </section>;
}

export default localized(StageResultV125);
