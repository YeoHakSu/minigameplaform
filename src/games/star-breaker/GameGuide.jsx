import React,{useEffect,useId,useRef,useState} from 'react';
import {followerText} from '../../FollowerStringsV54.js';
import FollowerCombinations from '../../FollowerCombinationsV67.jsx';
import {localizeTree} from '../../i18n.jsx';
import {DUNGEONS} from './core/growthV31.js';
import {followerGlyphPath,followerVisualInk} from './core/followerGlyphs.js';
import {guideFollowerCodex} from './core/guideFollowerCodexV60.js';
import './GameGuideV60.css';

const tabs=[['start','가이드'],['collection','부하 도감'],['combinations',null]];
export default function GameGuide({onClose,locale='ko',growth,initialTab='start',onTogglePlay,playing,inGame}){
 const [tab,setTab]=useState(initialTab==='collection'?'collection':'start');
 const guideId=useId(),modal=useRef(null),tabElements=useRef({}),scrollArea=useRef(null),closeRef=useRef(onClose);
 closeRef.current=onClose;
 useEffect(()=>{
  const previous=document.activeElement;
  modal.current?.focus();
  const keepFocus=e=>{
   if(e.defaultPrevented)return;
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRef.current?.();return;}
   if(e.key!=='Tab')return;
   const focusable=[...(modal.current?.querySelectorAll('button:not([disabled]):not([tabindex="-1"]),[tabindex="0"]')||[])];
   const first=focusable[0],last=focusable.at(-1),active=document.activeElement;
   if(!first)return;
   if(!focusable.includes(active)||(e.shiftKey?active===first:active===last)){
    e.preventDefault();(e.shiftKey?last:first).focus();
   }
  };
  document.addEventListener('keydown',keepFocus,true);
  return ()=>{document.removeEventListener('keydown',keepFocus,true);if(previous?.isConnected)previous.focus();};
 },[]);
 useEffect(()=>{if(scrollArea.current)scrollArea.current.scrollTop=0;},[tab]);
 const codex=guideFollowerCodex(growth),known=codex.filter(item=>item.discovered).length;
 const selectWithKey=(event,index)=>{
  const key=event.key;
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(key))return;
  event.preventDefault();event.stopPropagation();
  const next=tabs[key==='Home'?0:key==='End'?tabs.length-1:(index+(key==='ArrowLeft'?tabs.length-1:1))%tabs.length][0];
  setTab(next);tabElements.current[next]?.focus();
 };
 return localizeTree(<div className="v20-overlay">
  <div className="v20-modal sr60-guide" ref={modal} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={guideId+'-title'}>
   <h2 id={guideId+'-title'}>슈퍼 러시 가이드</h2>
   <div className="sr60-guide-tabs" role="tablist" aria-label="가이드">
    {tabs.map(([key,label],index)=><button key={key} ref={node=>{tabElements.current[key]=node;}} id={guideId+'-'+key} type="button" role="tab" aria-selected={tab===key} tabIndex={tab===key?0:-1} aria-controls={guideId+'-page'} onKeyDown={e=>selectWithKey(e,index)} onClick={()=>setTab(key)}>{label||followerText(key,locale)}</button>)}
   </div>
   <div className="sr60-guide-scroll" id={guideId+'-page'} role="tabpanel" aria-labelledby={guideId+'-'+tab} ref={scrollArea} tabIndex={0}>
   {tab==='combinations'?<FollowerCombinations locale={locale} heading={false}/>:tab==='collection'?<>
    <p><span>발견한 기본 부하</span> <b>{known}/{codex.length}</b></p>
    <ul className="sr60-guide-codex">{codex.map(item=>{
     const owned=item.discovered,ink=followerVisualInk(item.id);
     return <li key={item.id} data-follower-type={item.id} data-discovered={owned}>
      <svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true"><path transform="translate(24 24)" d={followerGlyphPath(item.id)} fill="none" stroke={ink} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <div><strong>{item.name}</strong><small>{item.role}</small></div>
      <span className="sr60-guide-discovery">{owned?'발견':'미발견'}</span>
     </li>;
    })}</ul>
   </>:<>
    <p>적을 처치해 본체를 강화하세요. 한 스테이지에서 보스 7마리를 모두 잡으면 클리어합니다.</p>
    <h3>부하 획득과 육성</h3><p>일일 던전에서 부하 알 조각을 얻습니다. 50개를 모으면 무작위 기본 부하 1기를 뽑을 수 있고, 상점에서는 원하는 기본 부하를 고를 수 있습니다.</p>
    <p>같은 능력의 부하를 모아 승천할 수 있습니다. 부하 슬롯 조각은 영역별로 50개를 모으면 한 번 뽑을 수 있습니다.</p>
    <h3>장비</h3><p>장비는 한 묶음씩 뽑으며, 기본 간격은 3초이고 연구로 2초까지 줄일 수 있습니다. 장비 1개당 열쇠 조각 50개를 사용하며, 정지하면 다음 묶음 비용은 차감되지 않습니다. 장비 능력별 등장 확률과 품질 미달 판매는 세부 설정에서 확인하세요.</p>
    <h3>연구소</h3><p>연구는 시간이 지나면 완료됩니다. 진행 중인 연구의 다음 레벨을 하나 예약할 수 있습니다. 게임을 닫아도 연구 시간은 흐릅니다.</p>
    <h3>일일 던전</h3><ul>{DUNGEONS.map(d=><li key={d.name}><span>{d.name}</span> · <span>{d.reward}</span></li>)}</ul>
    <p>각 2회 보상, 10단계, 실패 미차감, 클리어한 난이도 소탕. 매일 KST 자정 초기화.</p>
   </>}
   </div>
   <div className="sr60-guide-actions">
    {inGame&&<button type="button" onClick={onTogglePlay}>{playing?'전투 일시정지':'전투 재개'}</button>}
    <button type="button" onClick={onClose}>닫기</button>
   </div>
  </div>
 </div>,locale);
}
