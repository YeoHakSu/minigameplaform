import React,{useEffect,useRef,useState} from 'react';
import {translate} from './i18n.jsx';
import {DungeonEmblem,DungeonIdentityV51,DungeonOutcomeV51} from './DungeonThemeV51.jsx';
import {dungeonInfo} from './games/star-breaker/core/growthV31.js';
import {challengeFor,startChallenge,advanceChallenge,actChallenge,
  crateTarget,weakView,activeAttack,aliveDroneCount,repairPercent,routeView} from './games/star-breaker/core/dungeonChallengeV63.js';
import {challengeCopy} from './dungeonChallengeCopyV63.js';
import './DungeonChallengeV63.css';

const runId=()=>globalThis.crypto?.randomUUID?.()||'challenge-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const direction=['위쪽으로 발사','오른쪽으로 발사','아래쪽으로 발사','왼쪽으로 발사'];
const arrows=['↑','→','↓','←'];
const themeFeedback={hit:'명중!',shielded:'적 장갑이 열릴 때만 명중합니다.',routeMiss:'두 영역을 모두 통과하지 못했습니다.',intercepted:'차단 성공'};
const wrongOutcomes={crateMiss:'빛나지 않은 상자를 선택했습니다.',drones:'지켜야 할 드론이 부족합니다.',repair:'수리 중인 기체가 파괴되었습니다.'};
const buttonText=(name,status)=>name+' · '+status;
const rewardQuantity=info=>info.kind===1?info.amount+'초':info.kind===4?'+'+info.amount:'×'+info.amount;

function Progress({label,value,max,color=''}){
 return <div className="sr63-progress" data-tone={color}>
  <span>{label}</span><b>{value}/{max}</b>
  <progress value={Math.min(max,value)} max={max} aria-label={label}/>
 </div>;
}
function Pips({count,max,label}){
 return <div className="sr63-pips" role="img" aria-label={label+' '+count+'/'+max}>
  {Array.from({length:max},(_,i)=><i key={i} data-lit={i<count}/>)}
 </div>;
}
function Rooms({state,t,onAction}){
 const mode=state.config.type,crate=crateTarget(state),weak=weakView(state);
 return <div className="sr63-rooms" data-room-type={mode}>{[0,1,2].map(i=>{
  const isCrate=mode==='crate',name=t(isCrate?'보급 상자 {n}':'약점 위치 {n}',i+1);
  const active=isCrate?crate===i:weak.open&&weak.target===i;
  const icon=isCrate?(active?'✦':'▣'):(active?'◎':'◇');
  const stateText=isCrate?(active?t('빛나는 상자'):''):t(active?'노출됨':'장갑 닫힘');
  return <button type="button" key={i} onClick={()=>onAction(i)} data-active={active}
    className="sr63-room" aria-label={stateText?buttonText(name,stateText):name}>
    {isCrate?<span className="sr63-crate-symbol"><DungeonEmblem kind={0} size={41}/><b aria-hidden="true">{icon}</b></span>:<b className="sr63-weak-symbol" aria-hidden="true">{icon}</b>}
    <strong>{name}</strong><small>{stateText||' '}</small>
   </button>;
 })}</div>;
}
function attackRemaining(state,attack){return attack?Math.max(0,(attack.hit-state.ms)/(attack.hit-attack.at)):0;}
function DroneControls({state,t,onAction}){
 return <>
  <Progress label={t('생존 드론')} value={aliveDroneCount(state)} max={3}/>
  <div className="sr63-rooms">{state.drones.map((health,i)=>{
   const attack=activeAttack(state,i);
   const name=t('드론 {n}',i+1),status=t(!health?'파괴됨':attack?'습격 접근':'대기');
   return <button type="button" key={i} className="sr63-room sr63-drone" data-danger={!!attack&&health>0}
    data-destroyed={!health} onClick={()=>onAction(i)} aria-label={buttonText(name,status)}>
    <span aria-hidden="true" className="sr63-drone-symbol">{!health?'×':attack?'!':'◇'}</span>
    <strong>{name}</strong><small>{status}</small>
    <Pips count={health} max={2} label={t('기체 내구도')}/>
    <i className="sr63-threat-line" style={{'--remain':attackRemaining(state,attack)}} aria-hidden="true"/>
   </button>;
  })}</div>
 </>;
}
function RepairControls({state,t,onAction}){
 const percent=repairPercent(state),attack=activeAttack(state,0);
 const canRepair=state.ms-state.lastRepair>=620+(state.config.tier-1)*24&&percent<100;
 return <>
  <div className="sr63-repair-art"><DungeonEmblem kind={4} size={56}/><Pips count={state.health} max={3} label={t('기체 내구도')}/></div>
  <div className="sr63-repair-progress">
   <div className="sr63-progress"><span>{t('수리율')}</span><b>{percent}%</b><progress value={percent} max={100} aria-label={t('수리율')}/></div>
   <Progress label={t('차단 성공')} value={Math.min(state.blocked,2)} max={2}/>
  </div>
  <div className="sr63-repair-actions">
   <button type="button" data-active={canRepair} className="sr63-room" aria-disabled={!canRepair}
     onClick={()=>onAction('repair')}><b aria-hidden="true">+</b><strong>{t('수리하기')}</strong></button>
   <button type="button" data-danger={!!attack} className="sr63-room" aria-disabled={!attack}
     onClick={()=>onAction('defend')}><b aria-hidden="true">{attack?'!':'◇'}</b><strong>{t('공격 막기')}</strong>
     <small>{t(attack?'습격 접근':'대기')}</small>
     <i className="sr63-threat-line" style={{'--remain':attackRemaining(state,attack)}} aria-hidden="true"/>
   </button>
  </div>
 </>;
}
function point(lane,r,offset=0){const a=lane*Math.PI/2-Math.PI/2+offset;return [140+Math.cos(a)*r,140+Math.sin(a)*r];}
function arc(lane,r){
 const [x,y]=point(lane,r,-.32),[endX,endY]=point(lane,r,.32);
 return 'M '+x+' '+y+' A '+r+' '+r+' 0 0 1 '+endX+' '+endY;
}
function RouteControls({state,t,onAction}){
 const {correct,inner,outer}=routeView(state),target=point(correct,120);
 const shot=state.shot;
 const travel=shot?Math.max(0,Math.min(1,1-(shot.at-state.ms)/320)):0;
 const projectile=shot?point(shot.lane,travel*(shot.hits?120:outer.includes(shot.lane)&&!inner.includes(shot.lane)?39:78)):null;
 return <>
  <div className="sr63-route">
   <svg viewBox="0 0 280 280" aria-hidden="true">
    <circle cx="140" cy="140" r="110" className="sr63-route-cell"/>
    {[42,82].map(r=><circle key={r} cx="140" cy="140" r={r} className="sr63-route-ring"/>)}
    {[0,1,2,3].map(i=>{const [x,y]=point(i,109);return <line key={i} x1="140" y1="140" x2={x} y2={y} className="sr63-route-ray"/>;})}
    {inner.map(i=><path key={'inner-'+i} d={arc(i,42)} className="sr63-route-inner"/>)}
    {outer.map(i=><path key={'outer-'+i} d={arc(i,82)} className="sr63-route-outer"/>)}
    <circle cx="140" cy="140" r="17" className="sr63-route-ship"/><circle cx="140" cy="140" r="6" className="sr63-route-core"/>
    <circle cx={target[0]} cy={target[1]} r="10" className="sr63-route-target"/><circle cx={target[0]} cy={target[1]} r="3" className="sr63-route-target-dot"/>
    {projectile&&<circle cx={projectile[0]} cy={projectile[1]} r="5" className="sr63-route-shot"/>}
   </svg>
   {direction.map((name,i)=><button key={name} type="button" className="sr63-route-fire" data-lane={i}
     aria-label={[t(name),inner.includes(i)?t('안쪽 영역'):'',outer.includes(i)?t('바깥 영역'):'',i===correct?t('표적'):''].filter(Boolean).join(' · ')}
     aria-disabled={!!shot} onClick={()=>onAction(i)}>{arrows[i]}</button>)}
  </div>
  <div className="sr63-route-legend"><span>{t('안쪽 영역')}</span><span>{t('바깥 영역')}</span><span>{t('표적')}</span></div>
  <small className="sr63-loan">{t('훈련용 슬롯 대여 · 보유 장비 불필요')}</small>
 </>;
}
function ChallengeControls({state,t,onAction}){
 const type=state.config.type;
 if(type==='repair')return <RepairControls state={state} t={t} onAction={onAction}/>;
 if(type==='drones')return <DroneControls state={state} t={t} onAction={onAction}/>;
 if(type==='route')return <RouteControls state={state} t={t} onAction={onAction}/>;
 return <>
  <Progress label={t(state.config.title)} value={state.count} max={state.config.goal}/>
  <Rooms state={state} t={t} onAction={onAction}/>
 </>;
}

export default function DungeonChallengeV63({trialId,locale='ko',onResult,onExit}){
 const info=dungeonInfo(trialId),config=info&&challengeFor(info.kind,info.difficulty);
 const [state,setState]=useState(null),[rewarded,setRewarded]=useState(false);
 const run=useRef(null),origin=useRef(null),reported=useRef(false),terminal=useRef(null);
 const t=(key,n)=>challengeCopy(key,locale,n);
 const measured=()=>origin.current?Math.max(0,performance.now()-origin.current.mono,Date.now()-origin.current.wall):0;
 const commit=next=>{
  if(!next||!run.current||reported.current)return;
  run.current=next;setState(next);
  if(!next.result)return;
  reported.current=true;
  const report={id:next.id,trialId:info.id,seconds:Math.ceil(next.ms/1000),...next.result};
  try{setRewarded(Boolean(onResult?.(report)?.dungeonRewarded));}
  catch{setRewarded(false);}
 };
 function start(){
  if(run.current||!config)return;
  run.current=startChallenge(config,runId(),Math.floor(Math.random()*0x100000000));
  origin.current={mono:performance.now(),wall:Date.now()};setState(run.current);
 }
 function act(choice){
  if(run.current&&!reported.current)commit(actChallenge(run.current,choice,measured()));
 }
 function abandon(){
  if(!run.current){onExit?.();return;}
  if(reported.current){onExit?.();return;}
  const next=advanceChallenge(run.current,measured());
  commit(next?.result?next:{...next,result:{won:false,reason:'incomplete'}});
 }
 const running=!!state&&!state.result;
 useEffect(()=>{
  if(!running)return;
  const tick=()=>{if(run.current&&!reported.current)commit(advanceChallenge(run.current,measured()));};
  const timer=setInterval(tick,75);
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick);window.removeEventListener('pageshow',tick);};
 },[running]);
 useEffect(()=>{if(state?.result)terminal.current?.focus();},[!!state?.result]);
 if(!config)return <main className="sr63-dungeon"><button type="button" onClick={onExit}>{t('던전 목록으로')}</button></main>;
 const seconds=state?Math.ceil(Math.max(0,config.limit*1000-state.ms)/1000):config.limit;
 const reason=state?.result?.reason;
 const failureText=!reason?null:reason==='crateMiss'?wrongOutcomes.crateMiss:reason==='destroyed'?wrongOutcomes[config.type]:null;
 return <main className="sr63-dungeon" data-dungeon-kind={info.kind} data-challenge={config.type}>
   <header className="sr63-dungeon-header">
    <DungeonIdentityV51 info={info} size={33}/>
    <button type="button" onClick={abandon}>{t(running?'도전 포기':'던전 목록으로')}</button>
   </header>
   {state?.result?<div className="sr63-dungeon-terminal">
      <DungeonOutcomeV51 info={info} won={state.result.won} failure={reason} failureDetail={failureText?t(failureText):null} rewarded={rewarded}/>
      <button type="button" className="sr63-primary" ref={terminal} onClick={onExit}>{t('던전 목록으로')}</button>
    </div>:<section className="sr63-dungeon-body">
     <div className="sr63-mission">
      <div><h1>{t(config.title)}</h1><p>{t(config.objective)}</p></div>
      <div className="sr63-clock" data-urgent={seconds<=5}><span>{t('제한 시간')}</span><strong role="timer" aria-live="off">{seconds}s</strong></div>
     </div>
     <progress className="sr63-timer" max={config.limit*1000} value={config.limit*1000-(state?.ms||0)} aria-hidden="true"/>
     {!state?<div className="sr63-dungeon-start">
      <DungeonEmblem kind={info.kind} size={78}/>
      <p>{t('시간은 멈추지 않습니다.')}</p>
      {config.type==='route'&&<small>{t('훈련용 슬롯 대여 · 보유 장비 불필요')}</small>}
      <button type="button" className="sr63-primary" onClick={start}>{t('시작')}</button>
     </div>:<>
      <ChallengeControls state={state} t={t} onAction={act}/>
      <p className="sr63-feedback" role="status">{t(themeFeedback[state.feedback]||'')}</p>
     </>}
     <div className="sr63-dungeon-preview-reward">
      <DungeonEmblem kind={info.kind} size={27} reward/><span>{translate(info.reward,locale)}</span><b>{translate(rewardQuantity(info),locale)}</b>
     </div>
   </section>}
 </main>;
}
