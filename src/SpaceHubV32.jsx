import {readLabSchedule} from './games/star-breaker/core/labV50.js';
import {labCompletionUnread} from './games/star-breaker/core/labInboxV112.js';
import {equipmentV78Text} from './equipmentTextV78.js';
import {localized} from './i18n.jsx';
import ShipPreview from './ShipPreviewV34.jsx';
import {HubNeonPort,HubNeonOrbit,HUB_ORBIT_RADIUS} from './HubNeonV105.jsx';
import React,{useLayoutEffect,useRef} from 'react';import {GACHA_COST,followerTraining} from './games/star-breaker/core/growthV31.js';import './SpaceHubV32.css';
const researchLabels={
 ko:['연구 중','연구 완료'],en:['Researching','Research complete'],ja:['研究中','研究完了'],
 'zh-CN':['研究中','研究完成'],es:['Investigando','Investigación completada'],
 fr:['Recherche en cours','Recherche terminée'],de:['Forschung läuft','Forschung abgeschlossen'],
 pt:['Pesquisando','Pesquisa concluída'],
};
const arenaLabels={ko:'아레나',en:'Arena',ja:'アリーナ','zh-CN':'竞技场',es:'Arena',fr:'Arène',de:'Arena',pt:'Arena'};
export const FACILITIES=[
 {id:'research',name:'연구소',c:'#73dfff',s:'⚗',x:12.5,y:30,tabs:['upgrade']},
 {id:'trial',name:'일일 던전',c:'#ef99a9',s:'▤',x:87.5,y:30,tabs:['trial']},
 {id:'guild',name:'함대',c:'#d7b5ff',s:'✧',x:12.5,y:70,tabs:['guild']},
 {id:'shop',name:'상점',c:'#ffca77',s:'◇',x:50,y:92.5,tabs:['shop']},
 {id:'followers',name:'격납고',c:'#80e7a8',s:'△',x:87.5,y:70,tabs:['followers','relics','slots']},
 {id:'arena',name:'아레나',c:'#e6acd9',s:'✦',x:50,y:11,tabs:[]},
];
function SpaceHub({p,now,open,snapshot,locale,equipmentDrawStatus}){
 const g=p.growth,hub=useRef(null),art=useRef(null);
 const researchActive=(readLabSchedule(p).active?.endsAt??0)>now,researchDone=labCompletionUnread(p);
 const [researching,researchComplete]=researchLabels[locale]||researchLabels.en;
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
   svg.querySelector('[data-hub-sweep]')?.setAttribute('transform',`translate(${from.x} ${from.y})`);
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
 })}</g><circle data-hub-orbit="" cx="170" cy="168" r={HUB_ORBIT_RADIUS} fill="none" stroke="#385674"/>{FACILITIES.map(d=><line key={d.id} data-hub-link={d.id} x1="170" y1="168" x2={d.x*3.4} y2={d.y*3.5} stroke="#638aaa" strokeWidth="1.75" strokeDasharray="5 5" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>)}<HubNeonOrbit/></svg><ShipPreview className="sr34-map-ship" campaign={p} snapshot={snapshot}/><button className="sr32-core-hit" aria-label="기체 정보" onClick={()=>open('core')}/>{FACILITIES.map(d=>{const notify=d.id==='shop'?false:d.id==='followers'?(g.relicTickets>=GACHA_COST||g.followers.some(u=>followerTraining(u).ready)):d.id==='trial'?[0,1,3].some(i=>g.used[i]<2):false;const drawState=d.id==='followers'?equipmentDrawStatus:undefined;const active=d.id==='research'&&researchActive,done=d.id==='research'&&researchDone;return <button key={d.id} type="button" className="sr32-facility" data-draw-state={drawState} data-research-active={active||undefined} data-research-complete={done||undefined} data-facility-tile={d.id} data-cel="" style={{left:d.x+'%',top:d.y+'%','--fc':d.c}} onClick={()=>open(d.id)}><HubNeonPort facility={d.id} drawing={drawState==='drawing'||active}/><span>{d.id==='arena'?arenaLabels[locale]||arenaLabels.en:d.name}</span>{(notify||done)&&<i className={done?'sr112-lab-completion-dot':undefined} aria-label={done?researchComplete:"확인할 콘텐츠 있음"}/>}{active&&<small className="sr78-hub-draw-label" role="status">{researching}</small>}{(drawState==='drawing'||drawState==='complete')&&<small className="sr78-hub-draw-label" role="status">{equipmentV78Text(drawState,locale)}</small>}</button>})}</div>}
export default localized(SpaceHub);
