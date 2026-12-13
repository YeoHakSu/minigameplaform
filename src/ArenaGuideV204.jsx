import React,{useLayoutEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {translate} from './localeTextV49.js';
import {dailyDungeonCloseHint,dailyDungeonNextHint} from './dailyDungeonOnboarding.js';
import './StarterWalkthroughV157.css';

export default function ArenaGuideV204({locale='ko',message,target,onDismiss,final=false}){
 const [box,setBox]=useState(null);
 useLayoutEffect(()=>{
  setBox(null);
  if(!target||!message)return;
  let raf,previous='',lastNode;
  const check=()=>{
   const node=document.querySelector(target);
   if(node&&node!==lastNode){
    lastNode=node;const r=node.getBoundingClientRect();
    if(r.height&&(r.bottom>innerHeight-8||r.top<8)&&!(node instanceof SVGElement))node.scrollIntoView({block:'nearest'});
   }
   const rect=(node?.querySelector('[data-arena-guide-bounds]')??node)?.getBoundingClientRect();
   if(rect?.width&&rect?.height&&rect.bottom>0&&rect.top<window.innerHeight){
    const pad=9,x=Math.max(4,rect.left-pad),y=Math.max(4,rect.top-pad);
    const r=Math.min(innerWidth-4,rect.right+pad),b=Math.min(innerHeight-4,rect.bottom+pad);
    const next=[x,y,r-x,b-y,innerHeight].map(Math.round),key=next.join(',');
    if(key!==previous){previous=key;setBox(next);}
   }else if(previous){previous='';setBox(null);}
   raf=requestAnimationFrame(check);
  };
  const blockOutside=event=>{
   const node=document.querySelector(target);
   const bounds=node?.getBoundingClientRect();
   if(!bounds?.width||bounds.bottom<0||bounds.top>innerHeight||node.contains(event.target))return;
   if(event.cancelable)event.preventDefault();
   event.stopImmediatePropagation();
  };
  check();
  window.addEventListener('click',blockOutside,true);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('click',blockOutside,true);};
 },[target,message]);
 if(!message)return null;
 if(target){
  if(!box)return null;
  const [left,top,width,height,vh]=box;
  const placement=top>=vh*.45?{bottom:vh-top+12}:{top:top+height+12};
  return createPortal(<div className="sr157-walkthrough sr204-arena-guide" data-arena-tutorial="target">
   <div aria-hidden="true" className="sr157-spotlight" style={{left,top,width,height}}/>
   <div className="sr157-coach" role="status" style={placement}>{translate(message,locale)}</div>
  </div>,document.body);
 }
 return createPortal(<div className="sr157-walkthrough sr204-arena-guide sr204-arena-explanation" data-arena-tutorial="explanation"
    role="dialog" aria-modal="true" aria-label={translate('아레나',locale)}>
  <button type="button" className="sr204-arena-explanation-hit" autoFocus onClick={onDismiss}>
   <span className="sr157-coach-wrap">
    <span className="sr157-coach">{message.split('\n').map((line,i)=><React.Fragment key={i}>{i>0&&<br/>}{translate(line,locale)}</React.Fragment>)}</span>
    <span className="sr157-close-hint">{final?dailyDungeonCloseHint(locale):dailyDungeonNextHint(locale)}</span>
   </span>
  </button>
 </div>,document.body);
}
