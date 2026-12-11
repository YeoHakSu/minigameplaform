import React,{useEffect,useLayoutEffect,useRef} from 'react';
import {translate} from './localeTextV49.js';
import {LOBBY_GUIDE_STEPS,lobbyGuideDescription} from './lobbyOnboardingV155.js';
import './LobbyOnboardingV155.css';

const COPY={
 ko:['로비 안내','다음','안내 종료','완료','메뉴 열기','다음 안내를 보려면 메뉴를 다시 열어 주세요.'],
 en:['Lobby guide','Next','End guide','Finish','Open menu','Open the menu again to continue.'],
 ja:['ロビーガイド','次へ','ガイド終了','完了','メニューを開く','続けるにはメニューを開いてください。'],
 'zh-CN':['大厅引导','下一步','结束引导','完成','打开菜单','请重新打开菜单继续。'],
 es:['Guía del vestíbulo','Siguiente','Salir de la guía','Terminar','Abrir menú','Vuelve a abrir el menú para continuar.'],
 fr:['Guide du salon','Suivant','Quitter le guide','Terminer','Ouvrir le menu','Rouvrez le menu pour continuer.'],
 de:['Lobby-Einführung','Weiter','Einführung beenden','Fertig','Menü öffnen','Öffne das Menü erneut, um fortzufahren.'],
 pt:['Guia do lobby','Avançar','Encerrar guia','Concluir','Abrir menu','Abra o menu novamente para continuar.'],
};

export default function LobbyOnboardingV155({locale,step,open,closing,onAdvance,onDone}){
 const panel=useRef(null),current=useRef(null);
 const [id,selector,label,,,requiresOpen]=LOBBY_GUIDE_STEPS[step];
 const reveal=requiresOpen&&!open;
 const find=()=>document.querySelector('[data-orbital-screen=lobby] '+(reveal?'.sr123-rail-switch':selector));
 const [title,next,end,finish,openLabel,openHint]=COPY[locale]??COPY.en;
 useLayoutEffect(()=>{
  if(closing)return;
  const target=find();
  if(!target)return;
  target.classList.add('sr155-lobby-guide-target');
  // Keep the guide clear of the button and safe on short viewports.
  const place=()=>{
   if(!panel.current)return;
   const r=target.getBoundingClientRect(),h=panel.current.offsetHeight,H=window.innerHeight;
   const low=r.bottom+14,high=r.top-h-14;
   const ideal=H*.47-h/2;
   let y=Math.max(10,Math.min(H-h-10,ideal));
   if(y<r.bottom+8&&y+h>r.top-8)y=high>=10?high:(low+h<=H-10?low:y);
   panel.current.style.setProperty('--sr155-guide-y',y+'px');
  };
  place();
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(place):null;
  ro?.observe(target);if(panel.current)ro?.observe(panel.current);
  window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
  let frames=0,raf;const settle=()=>{place();if(++frames<38)raf=requestAnimationFrame(settle);};raf=requestAnimationFrame(settle);
  return()=>{target.classList.remove('sr155-lobby-guide-target');ro?.disconnect();cancelAnimationFrame(raf);window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
 },[step,open,closing,locale]);
 current.current={step,reveal,onAdvance};
 useEffect(()=>{
  if(closing||reveal)return;
  const adopt=(event)=>{
   const target=find();
   if(!target||target.disabled||!event.composedPath().includes(target))return;
   if(id==='menu'&&open)return;
   if(event.type==='keydown'&&(!target.matches('g')||!['Enter',' '].includes(event.key)||event.repeat))return;
   const at=step;
   queueMicrotask(()=>{if(current.current?.step===at&&(event.type==='keydown'||!event.defaultPrevented))current.current.onAdvance(at);});
  };
  document.addEventListener('click',adopt,true);document.addEventListener('keydown',adopt,true);
  return()=>{document.removeEventListener('click',adopt,true);document.removeEventListener('keydown',adopt,true);};
 },[step,open,closing,reveal]);
 return <aside ref={panel} className="sr155-lobby-guide" data-lobby-guide-step={id} aria-label={title}>
  <div className="sr155-lobby-guide-label"><span>{title}</span><span>{step+1}/{LOBBY_GUIDE_STEPS.length}</span></div>
  <strong>{reveal?openLabel:translate(label,locale)}</strong>
  <p aria-live="polite">{reveal?openHint:lobbyGuideDescription(step,locale)}</p>
  <div className="sr155-lobby-guide-actions">
   <button type="button" onClick={onDone}>{end}</button>
   <button type="button" onClick={()=>onAdvance(step)}>{id==='start'?finish:next}</button>
  </div>
 </aside>;
}
