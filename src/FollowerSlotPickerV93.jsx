import {backdropDismiss} from './backdropDismissV101.js';
import React,{useEffect,useId,useRef} from 'react';
import {createPortal} from 'react-dom';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {followerSlotChoices} from './followerHangarV93.js';

export default function FollowerSlotPicker({growth,selection,locale,disabled,onClose,onAssign,onRemove,trainingFollower}){
 const panel=useRef(null),id=useId(),latestClose=useRef(onClose);
 latestClose.current=onClose;
 useEffect(()=>{
  if(!selection)return;
  const cancel=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();latestClose.current();}};
  const resize=()=>latestClose.current();
  document.addEventListener('keydown',cancel,true);window.addEventListener('resize',resize);
  panel.current?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  return ()=>{
   document.removeEventListener('keydown',cancel,true);window.removeEventListener('resize',resize);
   if(selection.anchor?.isConnected)selection.anchor.focus({preventScroll:true});
  };
 },[selection]);
 if(!selection)return null;
 const {slot,x,y}=selection,choices=followerSlotChoices(growth,slot,trainingFollower);
 const area=Math.floor(slot/3)+1,number=slot%3+1;
 const title=locale==='ko'?area+'번 영역 · '+number+'번 칸':'Area '+area+' · Slot '+number;
 const parentWidth=document.documentElement.clientWidth||window.innerWidth,parentHeight=window.innerHeight;
 const width=Math.min(324,parentWidth-20),left=Math.max(10,Math.min(x-width/2,parentWidth-width-10));
 const above=y+140>parentHeight,ideal=above?y-120:y+13,top=Math.max(10,Math.min(ideal,parentHeight-124));
 return createPortal(<div className="sr93-follower-picker-layer" {...backdropDismiss(onClose)}>
  <div className="sr93-follower-picker" role="group" aria-labelledby={id} ref={panel} data-picker-slot={slot+1} style={{left,top,width,'--pointer':Math.max(12,Math.min(x-left,width-12))+'px'}} data-above={above||undefined}>
   <strong id={id}>{title}</strong>
   <div className="sr93-follower-picker-options">
    {choices.map(({type,selected,enabled,other,id:unitId})=>{
     const note=other>=0?(locale==='ko'?(other+1)+'번 칸 장착 중':'Equipped in slot '+(other+1)):!enabled?(locale==='ko'?'장착 가능한 부하 없음':'No available copy'):'';
     const name=translate(type.name,locale)+(note?' · '+note:'');
     return <button type="button" key={type.id} aria-label={name} aria-pressed={selected} title={name} disabled={disabled||!enabled||Boolean(trainingFollower&&unitId!==trainingFollower)} data-follower-choice={type.id} onClick={()=>onAssign(type.id)}>
      <svg aria-hidden="true" viewBox="-23 -23 46 46"><path d={followerGlyphPath(type.id)} stroke={followerVisualInk(type.id)} fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <small>{translate(type.name,locale)}</small>
      {other>=0&&<i aria-hidden="true">{other+1}</i>}
     </button>;
    })}
    <button type="button" aria-label={followerText('unequip',locale)} title={followerText('unequip',locale)} data-follower-remove disabled={disabled||!growth.formation[slot]} onClick={onRemove}>×</button>
   </div>
  </div>
 </div>,document.body);
}
