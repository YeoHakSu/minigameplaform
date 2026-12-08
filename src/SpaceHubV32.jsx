import {equipmentV78Text} from './equipmentTextV78.js';
import {localized} from './i18n.jsx';
import ShipPreview from './ShipPreviewV34.jsx';
import React,{useLayoutEffect,useRef} from 'react';import {GACHA_COST,hasAscensionReady} from './games/star-breaker/core/growthV31.js';import './SpaceHubV32.css';
const arenaLabels={ko:'아레나',en:'Arena',ja:'アリーナ','zh-CN':'竞技场',es:'Arena',fr:'Arène',de:'Arena',pt:'Arena'};
export const FACILITIES=[
 {id:'research',name:'연구소',c:'#73dfff',s:'⚗',x:12.5,y:30,tabs:['upgrade']},
 {id:'trial',name:'일일 던전',c:'#ef99a9',s:'▤',x:87.5,y:30,tabs:['trial']},
 {id:'relics',name:'장비',c:'#d7b5ff',s:'✧',x:12.5,y:70,tabs:['relics']},
 {id:'shop',name:'상점',c:'#ffca77',s:'◇',x:50,y:90,tabs:['shop']},
 {id:'followers',name:'부하 격납고',c:'#80e7a8',s:'△',x:87.5,y:70,tabs:['followers','slots','collection']},
 {id:'arena',name:'아레나',c:'#e6acd9',s:'✦',x:50,y:11,tabs:[]},
];
function SpaceHub({p,now,open,snapshot,locale,equipmentDrawStatus}){
 const g=p.growth,hub=useRef(null),art=useRef(null);
 useLayoutEffect(()=>{
  const root=hub.current,svg=art.current,ship=root?.querySelector('.sr34-map-ship');
  if(!root||!svg||!ship)return;
  const ports=Array.from(root.querySelectorAll('[data-hub-port]'));
  const align=()=>{
   const matrix=svg.getScreenCTM();if(!matrix)return;
   const inverse=matrix.inverse(),center=ship.getBoundingClientRect();
   const from=new DOMPoint(center.left+center.width/2,center.top+center.height/2).matrixTransform(inverse);
   const glow=svg.querySelector('[data-hub-glow]'),orbit=svg.querySelector('[data-hub-orbit]');
   for(const ring of [glow,orbit]){ring?.setAttribute('cx',from.x);ring?.setAttribute('cy',from.y);}
   for(const port of ports){
    const portMatrix=port.getScreenCTM();if(!portMatrix)continue;
    // Align to the hexagon's own center rather than to its button's text or hitbox.
    const to=new DOMPoint(40,35).matrixTransform(portMatrix).matrixTransform(inverse);
    const line=svg.querySelector('[data-hub-link="'+port.dataset.hubPort+'"]');
    if(!line)continue;
    line.setAttribute('x1',from.x);line.setAttribute('y1',from.y);
    line.setAttribute('x2',to.x);line.setAttribute('y2',to.y);
   }
  };
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(align):null;
  for(const el of [root,ship,...ports,...ports.map(port=>port.parentElement)])observer?.observe(el);
  window.addEventListener('resize',align);
  align();
  return ()=>{observer?.disconnect();window.removeEventListener('resize',align);};
 },[]);
 return <div className="sr32-hub" ref={hub}><svg ref={art} className="sr32-hub-art" viewBox="0 0 340 350" aria-hidden="true"><defs><radialGradient id="sr32-core"><stop stopColor="#cdfaff"/><stop offset=".25" stopColor="#50dfff"/><stop offset="1" stopColor="#14324f"/></radialGradient><radialGradient id="sr32-nebula"><stop stopColor="#2269a0" stopOpacity=".26"/><stop offset="1" stopColor="#10142a" stopOpacity="0"/></radialGradient></defs><circle data-hub-glow="" cx="170" cy="168" r="124" fill="url(#sr32-nebula)"/><g className="sr100-home-starfield">{Array.from({length:65},(_,i)=>{
  const x=(i*73+17)%340,y=(i*41+53)%350,bright=i%8===0,glint=i%17===0;
  return <g key={i} className="sr100-home-star" data-glint={glint||undefined}
   style={{'--star-phase':-(i*37%110)/10+'s','--star-period':4.8+(i*17%53)/10+'s','--star-alpha':bright ? .98 : .40+(i%5)*.1}}>
   <circle cx={x} cy={y} r={bright?1.05:.46+(i%3)*.09}/>
   {glint&&<path d={['M',x-2.1,y,'h',4.2,'M',x,y-2.1,'v',4.2].join(' ')}/>}
  </g>;
 })}</g><circle data-hub-orbit="" cx="170" cy="168" r="113" fill="none" stroke="#385674" strokeDasharray="3 6"/>{FACILITIES.map(d=><line key={d.id} data-hub-link={d.id} x1="170" y1="168" x2={d.x*3.4} y2={d.y*3.5} stroke="#638aaa" strokeWidth="1.75" strokeDasharray="5 5" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>)}</svg><ShipPreview className="sr34-map-ship" campaign={p} snapshot={snapshot}/><button className="sr32-core-hit" aria-label="기체 정보" onClick={()=>open('core')}/>{FACILITIES.map(d=>{const notify=d.id==='relics'?g.relicTickets>=GACHA_COST:d.id==='shop'?false:d.id==='followers'?hasAscensionReady(g):d.id==='trial'?[0,1,3].some(i=>g.used[i]<2):false;const drawState=d.id==='relics'?equipmentDrawStatus:undefined;return <button key={d.id} type="button" className="sr32-facility" data-draw-state={drawState} data-facility-tile={d.id} style={{left:d.x+'%',top:d.y+'%','--fc':d.c}} onClick={()=>open(d.id)}><svg data-hub-port={d.id} viewBox="0 0 80 72" aria-hidden="true"><polygon points="40,2 69,19 69,51 40,68 11,51 11,19" fill="none" stroke={d.c} strokeWidth="1.5"/><polygon points="40,10 62,23 62,47 40,60 18,47 18,23" fill="none" stroke={d.c} opacity=".3"/><text x="40" y="44" fontSize="28" fill={d.c} textAnchor="middle">{d.s}</text></svg>{drawState==='drawing'&&<svg className="sr78-hub-draw-ring" viewBox="0 0 80 72" aria-hidden="true"><polygon points="40,2 69,19 69,51 40,68 11,51 11,19" pathLength="100"/></svg>}<span>{d.id==='arena'?arenaLabels[locale]||arenaLabels.en:d.name}</span>{notify&&<i aria-label="확인할 콘텐츠 있음"/>}{(drawState==='drawing'||drawState==='complete')&&<small className="sr78-hub-draw-label" role="status">{equipmentV78Text(drawState,locale)}</small>}</button>})}</div>}
export default localized(SpaceHub);
