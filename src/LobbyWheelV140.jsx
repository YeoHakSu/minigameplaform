import React, {useEffect,useId,useRef,useState} from 'react';
import {lobbyWheelLockCopy} from './lobbyWheelLockCopy.js';
import wheelArt from './art/lobby-wheel-v140.webp';

const cx=425,cy=1253;
const point=(r,a)=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)].join(' ');
const wedge=(a)=>'M'+point(305,a-28.6)+' A305 305 0 0 1 '+point(305,a+28.6)+' L'+point(128,a+26.5)+' A128 128 0 0 0 '+point(128,a-26.5)+' Z';
const positions=[
 {id:'arena',a:-120,box:[277,1003,85,79],x:319,y:1111},
 {id:'trial',a:-60,box:[491,997,92,83],x:538,y:1111},
 {id:'followers',a:0,box:[586,1183,106,75],x:641,y:1289},
 {id:'shop',a:60,box:[489,1367,113,84],x:546,y:1481},
 {id:'guild',a:120,box:[265,1365,95,82],x:311,y:1479},
 {id:'research',a:180,box:[172,1174,81,85],x:210,y:1289}
];

export default function LobbyWheelV140({items,onSelect,expanded,locale='ko'}) {
 const [hint,setHint]=useState(null);
 const timer=useRef(null);
 const hideHint=()=>{clearTimeout(timer.current);timer.current=null;setHint(null);};
 useEffect(()=>{
  if(!expanded)hideHint();
  return ()=>clearTimeout(timer.current);
 },[expanded]);
 const revealHint=item=>{
  clearTimeout(timer.current);
  setHint(item.id);
  timer.current=setTimeout(hideHint,2400);
 };
 const activeHint=expanded&&items.find(item=>item.id===hint&&item.lockStage!=null);
 const uid=useId().replace(/[^a-zA-Z0-9_-]/g,'')+'-wheel';
 const ref=(key)=>`#${uid}-${key}`;
 const url=(key)=>`url(${ref(key)})`;
 return <>
 <div className="sr-wheel-lock-announcement" role="status">{activeHint&&<span>{lobbyWheelLockCopy(activeHint.label,activeHint.lockStage,locale)}</span>}</div>
 <svg className="sr140-wheel" viewBox="102 930 646 646" aria-label="메인 메뉴">
   <defs>
    <radialGradient id={uid+'-panel'} gradientUnits="userSpaceOnUse" cx="425" cy="1253" r="321"><stop stopColor="#0b1116"/><stop offset=".47" stopColor="#0a1116"/><stop offset=".76" stopColor="#090d12"/><stop offset=".94" stopColor="#101e27"/><stop offset="1" stopColor="#285064"/></radialGradient>
    <pattern id={uid+'-weave'} patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(42)"><rect width="1" height="5" fill="#e1f2ff" opacity=".105"/></pattern>
    <radialGradient id={uid+'-fade'}><stop offset=".60" stopColor="white"/><stop offset=".83" stopColor="white" stopOpacity=".97"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
    <clipPath id={uid+'-outer'}><path clipRule="evenodd" d="M425 930a323 323 0 1 1 0 646a323 323 0 1 1 0-646 M425 949a304 304 0 1 0 0 608a304 304 0 1 0 0-608"/></clipPath>
    <clipPath id={uid+'-rim'}><path clipRule="evenodd" d="M425 1150a104 104 0 1 1 0 208a104 104 0 1 1 0-208 M425 1169a85 85 0 1 0 0 170a85 85 0 1 0 0-170"/></clipPath>
    <image id={uid+'-art'} href={wheelArt} x="102" y="930" width="646" height="646"/>
    {positions.map(({id,box:[x,y,w,h]})=><mask key={id} id={uid+'-'+id} maskUnits="userSpaceOnUse" x={x-2} y={y-2} width={w+4} height={h+4}><rect x={x} y={y} width={w} height={h} rx="8" fill={url('fade')}/></mask>)}
   </defs>
   <g className="sr142-outer-facets sr143-facets" data-expanded={expanded} aria-hidden={!expanded||undefined}>{positions.map(({id,a,x,y,box:[bx,by,bw,bh]})=>{
    const item=items.find(i=>i.id===id);
    if(!item)return null;
    const locked=item.lockStage!=null;
    const select=()=>{if(locked){revealHint(item);return;}hideHint();onSelect(item);};
    const d=wedge(a);
    return <g key={id} className="sr140-sector" data-route={expanded?id:undefined} data-locked={locked||undefined} data-arena-guide-target={item.guide&&!locked||undefined} data-lock-active={activeHint?.id===id||undefined} role={expanded?"button":undefined} tabIndex={expanded?0:undefined} aria-label={expanded?item.label:undefined} aria-description={expanded&&locked?lobbyWheelLockCopy(item.label,item.lockStage,locale):undefined} onClick={expanded?select:undefined}
       onKeyDown={expanded?event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}}:undefined}>
      {id==='arena'&&item.guide&&<rect data-arena-guide-bounds x={bx-8} y={by-6} width={bw+16} height={y-by+25} fill="none" pointerEvents="none" aria-hidden="true"/>}
      {id==='trial'&&<rect data-daily-guide-bounds x={bx-8} y={by-6} width={bw+16} height={y-by+25} fill="none" pointerEvents="none" aria-hidden="true"/>}
      <path className="sr140-sector-face" fill={url('panel')} d={d}/>
      <path className="sr140-wheel-art" d={d} fill={url('weave')} opacity=".35"/>
      <use className="sr140-wheel-art sr140-sector-icon" href={ref('art')} mask={url(id)}/>
      <text className="sr140-sector-label" x={x} y={y}>{item.label}</text>
      {!locked&&(item.badge||item.progress)&&<circle className="sr140-sector-badge" data-progress={!item.badge||undefined} cx={x+49} cy={y-67} r="5.5"/>}
    </g>;
   })}
   <use className="sr140-wheel-art" href={ref('art')} clipPath={url('outer')}/></g>
   <use className="sr140-wheel-art" href={ref('art')} clipPath={url('rim')}/>
 </svg>
 </>;
}
