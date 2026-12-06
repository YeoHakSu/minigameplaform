import React,{useEffect,useId,useRef,useState} from 'react';
import { localized } from '../../i18n.jsx';
import {DEFAULT_UPGRADE_ORDER,DEFAULT_UPGRADE_PLAN,MAX_UPGRADE_PLAN_STEPS,MAX_UPGRADE_TARGET,normalizeUpgradePlan,readUpgradePlan,UPGRADE_PLAN_STORAGE_KEY} from './core/upgradeOrderV61.js';
import {UPGRADE_MAX} from './core/betaConfig.js';
import './UpgradeOrderV61.css';

const LABELS={damage:'기본공격력',attackSpeed:'공격 속도',critDamage:'치명타 피해',crit:'치명타 확률',maxHp:'최대 체력',regen:'체력 회복',goldRate:'골드 생산'};

const PLAN_CHANGED='super-rush-upgrade-plan-changed';
export function useUpgradeOrder(){
  const load=()=>{try{return readUpgradePlan(localStorage);}catch{return normalizeUpgradePlan(DEFAULT_UPGRADE_PLAN);}};
  const [order,setOrder]=useState(load);
  useEffect(()=>{
    const sync=event=>{if(event.type===PLAN_CHANGED)setOrder(event.detail);else if(event.key===UPGRADE_PLAN_STORAGE_KEY||event.key===null)setOrder(load());};
    window.addEventListener(PLAN_CHANGED,sync);window.addEventListener('storage',sync);
    return ()=>{window.removeEventListener(PLAN_CHANGED,sync);window.removeEventListener('storage',sync);};
  },[]);
  function save(next){
    const value=normalizeUpgradePlan(next);setOrder(value);
    try{localStorage.setItem(UPGRADE_PLAN_STORAGE_KEY,JSON.stringify(value));}catch{}
    window.dispatchEvent(new CustomEvent(PLAN_CHANGED,{detail:value}));
  }
  return [order,save];
}

function UpgradeOrderV62({order,onChange,onClose,maxLevel=10}){
  const title=useId(),panel=useRef(null),returnFocus=useRef(null),closeRef=useRef(onClose);
  closeRef.current=onClose;
  useEffect(()=>{
    const node=panel.current;returnFocus.current=document.activeElement;
    if(node?.showModal){try{node.showModal();}catch{node.setAttribute('open','');}}
    else node?.setAttribute('open','');
    return ()=>{if(node?.open){if(node.close)node.close();else node.removeAttribute('open');}
      if(document.activeElement===document.body) returnFocus.current?.focus?.();};
  },[]);
  const editStep=(index,value)=>onChange(order.map((step,i)=>i===index?{...step,...value}:step));
  const moveStep=(index,delta)=>{const next=[...order],to=index+delta;if(to<0||to>=next.length)return;[next[index],next[to]]=[next[to],next[index]];onChange(next);};
  return <dialog className="v20-modal sr61-order sr62-order sr63-order" ref={panel} aria-labelledby={title}
      onCancel={event=>{event.preventDefault();closeRef.current();}}>
    <h2 id={title}>강화 순서 설정</h2>
    <p>설정한 순서대로 목표 레벨에 도달할 때까지 강화합니다. 골드가 부족하면 다음 단계로 넘어가지 않습니다.</p>
    <ol>{order.map((step,index)=><li key={index} aria-label={String(index+1)}>
      <div className="sr63-step-fields">
        <select aria-label="강화 항목" value={step.id} onChange={event=>editStep(index,{id:event.target.value})}>
          {DEFAULT_UPGRADE_ORDER.map(id=><option key={id} value={id}>{LABELS[id]}</option>)}
        </select>
        <select aria-label="목표 레벨" value={step.target} onChange={event=>editStep(index,{target:Number(event.target.value)})}>
          {Array.from({length:MAX_UPGRADE_TARGET},(_,i)=><option key={i+1} value={i+1}>Lv. {i+1}</option>)}
        </select>
      </div>
      <div className="sr63-step-actions">
        <button type="button" aria-label="한 칸 위로" disabled={index===0} onClick={()=>moveStep(index,-1)}>↑</button>
        <button type="button" aria-label="한 칸 아래로" disabled={index===order.length-1} onClick={()=>moveStep(index,1)}>↓</button>
        <button type="button" aria-label="단계 삭제" onClick={()=>onChange(order.filter((_,i)=>i!==index))}>×</button>
      </div>
      {step.target>Math.min(maxLevel,UPGRADE_MAX[step.id])&&<small className="sr63-step-warning">현재 상한 초과: 전투에서 건너뜁니다.</small>}
    </li>)}</ol>
    <div className="sr62-order-actions">
      <button type="button" disabled={order.length>=MAX_UPGRADE_PLAN_STEPS} onClick={()=>onChange([...order,{id:'damage',target:1}])}>단계 추가</button>
      <button type="button" onClick={()=>onChange(DEFAULT_UPGRADE_PLAN)}>예시 플랜</button>
      <button type="button" autoFocus onClick={onClose}>닫기</button>
    </div>
  </dialog>;
}
export default localized(UpgradeOrderV62);
