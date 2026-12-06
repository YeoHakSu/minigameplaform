import React,{useEffect,useId,useRef,useState} from 'react';
import { localized } from '../../i18n.jsx';
import {DEFAULT_UPGRADE_ORDER,DEFAULT_UPGRADE_PLAN,MAX_UPGRADE_PLAN_STEPS,MAX_UPGRADE_TARGET,normalizeUpgradePlan,readUpgradePlan,UPGRADE_PLAN_STORAGE_KEY} from './core/upgradeOrderV61.js';
import {UPGRADE_MAX} from './core/betaConfig.js';
import {AUTO_UPGRADE_PREFERENCE_KEY,readAutoUpgradePreference,writeAutoUpgradePreference} from './core/autoUpgradePreferenceV69.js';
import './UpgradeOrderV61.css';

const LABELS={damage:'기본공격력',attackSpeed:'공격 속도',critDamage:'치명타 피해',crit:'치명타 확률',maxHp:'최대 체력',regen:'체력 회복',goldRate:'골드 생산'};

const PLAN_CHANGED='super-rush-upgrade-plan-changed';
const MODE_CHANGED='super-rush-auto-upgrade-changed';
export function useAutoUpgradeEnabled(){
  const [enabled,setEnabled]=useState(()=>readAutoUpgradePreference());
  useEffect(()=>{
    const sync=event=>{if(event.type===MODE_CHANGED)setEnabled(event.detail);else if(event.key===AUTO_UPGRADE_PREFERENCE_KEY||event.key===null)setEnabled(readAutoUpgradePreference());};
    window.addEventListener(MODE_CHANGED,sync);window.addEventListener('storage',sync);
    return ()=>{window.removeEventListener(MODE_CHANGED,sync);window.removeEventListener('storage',sync);};
  },[]);
  const save=next=>{
    const value=writeAutoUpgradePreference(next);
    setEnabled(value);window.dispatchEvent(new CustomEvent(MODE_CHANGED,{detail:value}));
  };
  return [enabled,save];
}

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
  const title=useId(),warning=useId(),panel=useRef(null),returnFocus=useRef(null),closeRef=useRef(onClose);
  const [autoUpgradeEnabled,saveAutoUpgradeEnabled]=useAutoUpgradeEnabled();
  closeRef.current=onClose;
  useEffect(()=>{
    const node=panel.current;returnFocus.current=document.activeElement;
    if(node?.showModal){try{node.showModal();}catch{node.setAttribute('open','');}}
    else node?.setAttribute('open','');
    return ()=>{if(node?.open){if(node.close)node.close();else node.removeAttribute('open');}
      if(document.activeElement===document.body) returnFocus.current?.focus?.();};
  },[]);
  const editStep=(index,value)=>onChange(order.map((step,i)=>i===index?{...step,...value}:step));
  const exceedsLimit=step=>step.target>Math.min(maxLevel,UPGRADE_MAX[step.id]);
  return <dialog className="v20-modal sr61-order sr62-order sr68-order" ref={panel} aria-labelledby={title}
      onCancel={event=>{event.preventDefault();closeRef.current();}}>
    <h2 id={title}>강화 순서 설정</h2>
    <button type="button" className="sr69-auto-upgrade-mode" aria-label="자동 강화" aria-pressed={autoUpgradeEnabled}
      onClick={()=>saveAutoUpgradeEnabled(!autoUpgradeEnabled)}><span>자동 강화</span> <strong>{autoUpgradeEnabled?'ON':'OFF'}</strong></button>
    <p>설정한 순서대로 목표 레벨에 도달할 때까지 강화합니다. 골드가 부족하면 다음 단계로 넘어가지 않습니다.</p>
    <ol role="list">{order.map((step,index)=><li key={index} className="sr68-step">
        <span className="sr68-step-number">{index+1}.</span>
        <select aria-label="강화 항목" value={step.id} onChange={event=>editStep(index,{id:event.target.value})}>
          {DEFAULT_UPGRADE_ORDER.map(id=><option key={id} value={id}>{LABELS[id]}</option>)}
        </select>
        <select aria-label="목표 레벨" value={step.target} data-over-cap={exceedsLimit(step)||undefined}
          aria-describedby={exceedsLimit(step)?warning:undefined} onChange={event=>editStep(index,{target:Number(event.target.value)})}>
          {Array.from({length:MAX_UPGRADE_TARGET},(_,i)=><option key={i+1} value={i+1}>Lv. {i+1}</option>)}
        </select>
        <button className="sr68-step-remove" type="button" aria-label="단계 삭제" onClick={()=>onChange(order.filter((_,i)=>i!==index))}>×</button>
    </li>)}</ol>
    {order.some(exceedsLimit)&&<p id={warning} className="sr68-limit-note">현재 상한 초과: 전투에서 건너뜁니다.</p>}
    <div className="sr62-order-actions">
      <button type="button" disabled={order.length>=MAX_UPGRADE_PLAN_STEPS} onClick={()=>onChange([...order,{id:'damage',target:1}])}>단계 추가</button>
      <button type="button" autoFocus onClick={onClose}>닫기</button>
    </div>
  </dialog>;
}
export default localized(UpgradeOrderV62);
