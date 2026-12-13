import React,{useEffect,useMemo,useRef,useState} from 'react';
import ShipPreview from './ShipPreviewV34.jsx';
import {initialPve,pveDamage,pveHp,pveRecord,stepPve,PVE_PRACTICE_SECONDS} from './arenaPvePracticeV203.js';

export default function ArenaPveV203({campaign,practice,onClose}){
 const [s,setS]=useState(initialPve),[aim,setAim]=useState(-Math.PI/2);
 const angle=useRef(aim),clock=useRef(initialPve()),damage=useRef(0);
 const sectors=useMemo(()=>Array.from({length:360},(_,i)=>pveDamage(campaign,i*Math.PI/180)),[campaign]);
 const aimAt=e=>{const rect=e.currentTarget.getBoundingClientRect();const a=Math.atan2(e.clientY-rect.top-rect.height/2,e.clientX-rect.left-rect.width/2);angle.current=a;setAim(a);};
 useEffect(()=>{let frame,last=null;const tick=t=>{if(last!==null){const dt=Math.min(.1,(t-last)/1000),i=(Math.round(angle.current*180/Math.PI)%360+360)%360;damage.current=sectors[i];clock.current=stepPve(clock.current,damage.current,dt);setS(clock.current);}last=t;if(clock.current.elapsed<PVE_PRACTICE_SECONDS)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[sectors]);
 const radius=Math.max(67,132-32*s.age),max=pveHp(s.cleared),done=s.elapsed>=PVE_PRACTICE_SECONDS,record=pveRecord(s);
 return <section className="sr72-arena-body sr203-pve">
  <header><b>BOSS {s.cleared+1}</b><strong>{Math.max(0,PVE_PRACTICE_SECONDS-s.elapsed).toFixed(1)}초</strong></header>
  <progress max={max} value={Math.max(0,s.hp)}/><p>HP {Math.ceil(s.hp).toLocaleString()} / {max.toLocaleString()} · {(100*s.hp/max).toFixed(1)}%</p>
  <div className="sr203-pve-field" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);aimAt(e);}} onPointerMove={e=>{if(e.buttons||e.pointerType==='touch')aimAt(e);}}>
   <svg viewBox="0 0 300 300" aria-label="링 보스 전투">
    <defs><linearGradient id="sr203-ring" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffb36c"/><stop offset="1" stopColor="#b42e58"/></linearGradient></defs>
    <circle cx="150" cy="150" r="67" stroke="#576780" strokeDasharray="3 5" fill="none"/>
    {!done&&<><circle cx="150" cy="150" r={radius} fill="none" stroke="url(#sr203-ring)" strokeWidth="18"/><circle cx="150" cy="150" r={radius+9} fill="none" stroke="#f9a0a0" strokeWidth="1.5"/>
    {[0,1,2].map(i=>{const r=25+((s.elapsed*100+i*21)%Math.max(1,radius-35));return <line key={i} x1={150+r*Math.cos(aim)} y1={150+r*Math.sin(aim)} x2={150+(r+7)*Math.cos(aim)} y2={150+(r+7)*Math.sin(aim)} stroke="#9ceaff" strokeWidth="3" strokeLinecap="round"/>;})}</>}
    <foreignObject x="113" y="113" width="74" height="74" pointerEvents="none"><ShipPreview campaign={campaign} formation/></foreignObject>
   </svg>
  </div>
  <p>처치 {s.cleared} · 마지막 보스 피해 {(record.damageRate*100).toFixed(2)}%</p>
  {done?<div className="sr203-guide"><strong>연습 종료</strong><p>처치 {record.cleared} · 피해율 {(record.damageRate*100).toFixed(2)}%</p><button onClick={onClose}>결과 닫기</button></div>:<small>터치하거나 드래그하여 공격 방향 조절 · 개발 테스트용 피해 계산</small>}
 </section>;
}
