import LobbyTutorialSpotlight,{lobbyTutorialShape} from './LobbyTutorialSpotlight.jsx';
import React,{useLayoutEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {translate} from './localeTextV49.js';
import {dailyDungeonCloseHint,dailyDungeonNextHint} from './dailyDungeonOnboarding.js';
import './StarterWalkthroughV157.css';
import './ArenaGuideV207.css';

export default function ArenaGuideV204({locale='ko',message,target,onDismiss,final=false}){
 const [box,setBox]=useState(null);
 const hasMessage=Boolean(message);
 useLayoutEffect(()=>{
  if(!target||!hasMessage){setBox(null);return;}
  let raf,previous='',lastNode;
  const check=()=>{
   const node=document.querySelector(target);
   if(node&&node!==lastNode){
    lastNode=node;const r=node.getBoundingClientRect();
    if(r.height&&(r.bottom>innerHeight-8||r.top<8)&&!(node instanceof SVGElement))node.scrollIntoView({block:'nearest'});
   }
   const shape=lobbyTutorialShape(node);
   const rect=shape?.rect??(node?.querySelector('[data-arena-guide-bounds]')??node)?.getBoundingClientRect();
   if(rect?.width&&rect?.height&&rect.bottom>0&&rect.top<window.innerHeight){
    const pad=9,x=Math.max(4,rect.left-pad),y=Math.max(4,rect.top-pad);
    const r=Math.min(innerWidth-4,rect.right+pad),b=Math.min(innerHeight-4,rect.bottom+pad);
    const next=[x,y,r-x,b-y,innerHeight].map(Math.round),key=next.join(',')+':'+(shape?.transform??'');
    if(key!==previous){previous=key;setBox({rect:next,shape});}
   }else{previous='';setBox(current=>current===null?current:null);}
   raf=requestAnimationFrame(check);
  };
  const blockOutside=event=>{
   const node=document.querySelector(target);
   const bounds=node?.getBoundingClientRect();
   if(bounds?.width&&bounds.bottom>0&&bounds.top<innerHeight&&node.contains(event.target))return;
   if(event.cancelable)event.preventDefault();
   event.stopImmediatePropagation();
  };
  check();
  window.addEventListener('click',blockOutside,true);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('click',blockOutside,true);};
 },[target,hasMessage]);
 if(!message)return null;
 const spotlight=Boolean(target&&box);
 const [left,top,width,height,vh]=spotlight?box.rect:[0,0,0,0,0];
 const placement=top>=vh*.45?{bottom:vh-top+12}:{top:top+height+12};
 const text=message.split('\n').map((line,i)=><React.Fragment key={i}>{i>0&&<br/>}{translate(line,locale)}</React.Fragment>);
 // Keep the portal and its dim layer mounted when switching tutorial pages.
 // While a new control is being measured, hold the dim layer instead of exposing a bright frame.
 return createPortal(<div className={'sr157-walkthrough sr204-arena-guide'+(!target?' sr204-arena-explanation':'')}
    data-arena-tutorial={target?'target':'explanation'} data-arena-dim={!spotlight||undefined}
    role={target?undefined:'dialog'} aria-modal={target?undefined:true} aria-label={target?undefined:translate('아레나',locale)}>
   {target?spotlight&&<>
    {box.shape?<LobbyTutorialSpotlight shape={box.shape}/>:<div aria-hidden="true" className="sr157-spotlight" style={{left,top,width,height}}/>}
    <div className="sr157-coach sr209-coach-card" role="status" style={placement}>{text}</div>
   </>:<button type="button" className="sr204-arena-explanation-hit" autoFocus onClick={onDismiss}>
    <span className="sr157-coach-wrap">
     <span className="sr157-coach sr209-coach-card">{text}</span>
     <span className="sr157-close-hint">{final?dailyDungeonCloseHint(locale):dailyDungeonNextHint(locale)}</span>
    </span>
   </button>}
 </div>,document.body);
}
