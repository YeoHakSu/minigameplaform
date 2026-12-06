import React,{useEffect,useId,useRef,useState} from 'react';
import { localized } from '../../i18n.jsx';
import {DEFAULT_UPGRADE_ORDER,moveUpgradeOrder,normalizeUpgradeOrder,UPGRADE_ORDER_STORAGE_KEY} from './core/upgradeOrderV61.js';
import './UpgradeOrderV61.css';

const LABELS={damage:'기본공격력',attackSpeed:'공격 속도',critDamage:'치명타 피해',crit:'치명타 확률',maxHp:'최대 체력',regen:'체력 회복',goldRate:'골드 생산'};

export function useUpgradeOrder(){
  const [order,setOrder]=useState(()=>{
    try{return normalizeUpgradeOrder(JSON.parse(localStorage.getItem(UPGRADE_ORDER_STORAGE_KEY)));}
    catch{return [...DEFAULT_UPGRADE_ORDER];}
  });
  function save(next){
    const value=normalizeUpgradeOrder(next);setOrder(value);
    try{localStorage.setItem(UPGRADE_ORDER_STORAGE_KEY,JSON.stringify(value));}catch{}
  }
  return [order,save];
}

function UpgradeOrderV62({order,onChange,onClose}){
  const title=useId(),panel=useRef(null),returnFocus=useRef(null),closeRef=useRef(onClose);
  closeRef.current=onClose;
  useEffect(()=>{
    const node=panel.current;returnFocus.current=document.activeElement;
    if(node?.showModal){try{node.showModal();}catch{node.setAttribute('open','');}}
    else node?.setAttribute('open','');
    return ()=>{if(node?.open){if(node.close)node.close();else node.removeAttribute('open');}
      if(document.activeElement===document.body) returnFocus.current?.focus?.();};
  },[]);
  return <dialog className="v20-modal sr61-order sr62-order" ref={panel} aria-labelledby={title}
      onCancel={event=>{event.preventDefault();closeRef.current();}}>
    <h2 id={title}>강화 순서 설정</h2>
    <p>이 순서대로 전투 강화 버튼을 배치합니다. 강화는 직접 눌러야 적용됩니다.</p>
    <ol>{order.map((id,index)=><li key={id} aria-label={String(index+1)}>
      <span>{LABELS[id]}</span>
      <button type="button" aria-label="한 칸 위로" disabled={index===0} onClick={()=>onChange(moveUpgradeOrder(order,id,-1))}>↑</button>
      <button type="button" aria-label="한 칸 아래로" disabled={index===order.length-1} onClick={()=>onChange(moveUpgradeOrder(order,id,1))}>↓</button>
    </li>)}</ol>
    <div className="sr62-order-actions">
      <button type="button" onClick={()=>onChange([...DEFAULT_UPGRADE_ORDER])}>기본 순서</button>
      <button type="button" autoFocus onClick={onClose}>닫기</button>
    </div>
  </dialog>;
}
export default localized(UpgradeOrderV62);
