import {useEffect,useRef} from 'react';

const HOLD_DELAY_MS=350;
const REPEAT_MS=140;

export default function ChapterPagerArrow({label,disabled,onStep,children}){
 const active=useRef(null),suppressClick=useRef(false),step=useRef(onStep);
 step.current=onStep;

 function stop(pointerId){
  const hold=active.current;
  if(!hold||(pointerId!==undefined&&hold.pointerId!==pointerId))return;
  clearTimeout(hold.timer);
  active.current=null;
 }

 useEffect(()=>{
  if(disabled)stop();
 },[disabled]);

 useEffect(()=>{
  const pause=()=>{if(active.current)suppressClick.current=true;stop();};
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',pause);
  return ()=>{
   window.removeEventListener('blur',pause);
   document.removeEventListener('visibilitychange',pause);
   stop();
  };
 },[]);

 function start(e){
  if(disabled||!e.isPrimary||e.button!==0||active.current)return;
  suppressClick.current=false;
  e.currentTarget.setPointerCapture?.(e.pointerId);
  const hold={pointerId:e.pointerId,timer:null};
  active.current=hold;
  const repeat=()=>{
   if(active.current!==hold)return;
   suppressClick.current=true;
   step.current();
   if(active.current===hold)hold.timer=setTimeout(repeat,REPEAT_MS);
  };
  hold.timer=setTimeout(repeat,HOLD_DELAY_MS);
 }

 function move(e){
  if(active.current?.pointerId!==e.pointerId)return;
  const {left,right,top,bottom}=e.currentTarget.getBoundingClientRect();
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom){
   suppressClick.current=true;
   stop(e.pointerId);
  }
 }

 return <button type="button" aria-label={label} disabled={disabled} style={{touchAction:'manipulation',userSelect:'none',WebkitTouchCallout:'none'}}
  onPointerDown={start} onPointerMove={move}
  onPointerUp={e=>stop(e.pointerId)}
  onPointerCancel={e=>{if(active.current?.pointerId===e.pointerId)suppressClick.current=true;stop(e.pointerId);}}
  onLostPointerCapture={e=>stop(e.pointerId)}
  onContextMenu={e=>e.preventDefault()}
  onClick={e=>{
   if(e.detail!==0&&suppressClick.current){suppressClick.current=false;return;}
   step.current();
  }}>{children}</button>;
}
