import React,{useEffect,useRef,useState} from 'react';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import './DrawRevealV102.css';

export default function DrawRevealV102({title,items,close,describe,locale='ko',starterSlotGuide=false,starterFollowerGuide=false}){
 const total=items.length,ko=locale==='ko';
 const [visible,setVisible]=useState(()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?total:Math.min(total,1));
 const [selected,setSelected]=useState(null);
 const detail=selected===null?null:describe?.(selected);
 const grid=useRef(null),autoScroll=useRef(true);
 const finished=visible>=total;
 useEffect(()=>{
  if(finished)return;
  // Large draws reveal in waves so the full batch still takes only a few seconds.
  const perTick=Math.max(1,Math.ceil(total/58));
  const ticker=setInterval(()=>setVisible(n=>Math.min(total,n+perTick)), Math.max(42,Math.min(135,2400/total)));
  return ()=>clearInterval(ticker);
 },[finished,total]);
 useEffect(()=>{
  if(autoScroll.current&&grid.current)grid.current.scrollTop=grid.current.scrollHeight;
 },[visible,finished]);
 return <FacilityQuickDialog open title={title} locale={locale} onClose={close} hideHeaderClose>
  <div className="sr102-draw-reveal" data-draw-reveal data-starter-slot-guide={starterSlotGuide||undefined} data-starter-follower-guide={starterFollowerGuide||undefined}>
   <ol className="sr102-reveal-grid" ref={grid} onPointerDown={()=>{autoScroll.current=false}} onWheel={()=>{autoScroll.current=false}} aria-label={title}>
    {items.slice(0,visible).map((item,index)=><li key={index} data-draw-result-index={index}>{describe
      ?<button type="button" className="sr144-draw-detail-trigger" aria-haspopup="dialog"
        onClick={()=>{autoScroll.current=false;setSelected(index);}}>{item}</button>:item}</li>)}
   </ol>
   <div className="sr102-result-actions">
    <span aria-label={ko?'공개한 결과 수':'Revealed results'}>{visible} / {total}</span>
    {!finished&&<button type="button" onClick={()=>{autoScroll.current=false;if(grid.current)grid.current.scrollTop=0;setVisible(total)}}>{ko?'전체 보기':'Reveal all'}</button>}
    <button type="button" autoFocus data-starter-draw-close onClick={close}>{ko?'닫기':'Close'}</button>
   </div>
  </div>
  <FacilityQuickDialog open={Boolean(detail)} onClose={()=>setSelected(null)} title={detail?.title??''} locale={locale} backPriority={52}>
   {detail?.body}
  </FacilityQuickDialog>
 </FacilityQuickDialog>;
}
