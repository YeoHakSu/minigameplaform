import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import { localized } from '../../i18n.jsx';
import useAndroidBack from '../../useAndroidBack.js';
import {ALL_UPGRADES,DEFAULT_UPGRADE_ORDER,DEFAULT_UPGRADE_PLAN,MAX_UPGRADE_PLAN_STEPS,MAX_UPGRADE_TARGET,normalizeUpgradePlan,readUpgradePlan,UPGRADE_PLAN_STORAGE_KEY} from './core/upgradeOrderV61.js';
import {UPGRADE_MAX} from './core/betaConfig.js';
import {AUTO_UPGRADE_PREFERENCE_KEY,readAutoUpgradePreference,writeAutoUpgradePreference} from './core/autoUpgradePreferenceV69.js';
import './UpgradeOrderV61.css';

const LABELS={damage:'기본공격력',attackSpeed:'공격 속도',critDamage:'치명타 피해',crit:'치명타 확률',maxHp:'최대 체력',regen:'체력 회복',goldRate:'골드 생산'};

const ALL_UPGRADE_LABEL={
  ko:'모든 강화',en:'All upgrades',ja:'すべての強化','zh-CN':'全部强化',
  es:'Todas las mejoras',fr:'Toutes les améliorations',de:'Alle Upgrades',pt:'Todas as melhorias',
};
const ALL_UPGRADE_HINT={
  ko:'모든 강화는 살 수 있는 항목 중 레벨이 낮은 것부터 각 항목의 상한까지 올립니다.',
  en:'All upgrades starts with the lowest affordable level and respects each stat’s cap.',
  ja:'すべての強化は、購入できる中で一番レベルが低いものから強化します。',
  'zh-CN':'全部强化优先升级当前买得起且等级最低的项目。',
  es:'Todas las mejoras empieza por la mejora de menor nivel que puedas pagar.',
  fr:'Toutes les améliorations commence par celle au niveau le plus bas que vous pouvez acheter.',
  de:'Alle Upgrades beginnt mit dem günstig genug verfügbaren Upgrade der niedrigsten Stufe.',
  pt:'Todas as melhorias começa pela melhoria de menor nível que puder pagar.',
};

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

function UpgradeOrderV62({order,onChange,onClose,maxLevel=10,locale='ko'}){
  const title=useId(),warning=useId(),choiceId=useId(),panel=useRef(null),returnFocus=useRef(null),closeRef=useRef(onClose);
  const scroller=useRef(null),choices=useRef(null),trigger=useRef(null),actions=useRef(null),pendingAppend=useRef(false),focusedPicker=useRef(null);
  const [picker,setPicker]=useState(null),[pickerPosition,setPickerPosition]=useState(null);
  const [autoUpgradeEnabled,saveAutoUpgradeEnabled]=useAutoUpgradeEnabled();
  closeRef.current=onClose;
  useEffect(()=>{
    const node=panel.current;returnFocus.current=document.activeElement;
    if(node?.showModal){try{node.showModal();}catch{node.setAttribute('open','');}}
    else node?.setAttribute('open','');
    return ()=>{if(node?.open){if(node.close)node.close();else node.removeAttribute('open');}
      if(document.activeElement===document.body) returnFocus.current?.focus?.();};
  },[]);
  useLayoutEffect(()=>{
    if(pendingAppend.current&&scroller.current){pendingAppend.current=false;scroller.current.scrollTop=scroller.current.scrollHeight;}
  },[order.length]);
  useLayoutEffect(()=>{
    if(!picker||!choices.current)return;
    const field=trigger.current, popup=choices.current, modal=panel.current, list=scroller.current;
    const place=()=>{
      const anchor=field.getBoundingClientRect(), bounds=modal.getBoundingClientRect();
      const visible=list.getBoundingClientRect();
      if(anchor.bottom<=visible.top||anchor.top>=visible.bottom){setPicker(null);return;}
      const inset=8,gap=5,width=Math.min(bounds.width-2*inset,picker.kind==='target'?232:258);
      const usableBottom=Math.min(bounds.bottom-inset,actions.current.getBoundingClientRect().top);
      const below=usableBottom-anchor.bottom-gap,above=anchor.top-bounds.top-inset-gap;
      const wanted=Math.min(popup.scrollHeight+2,picker.kind==='target'?218:180);
      const opensUp=below<wanted&&above>below;
      const height=Math.min(wanted,Math.max(0,opensUp?above:below));
      const left=Math.max(inset,Math.min(bounds.width-inset-width,anchor.left+anchor.width/2-bounds.left-width/2));
      const top=opensUp?anchor.top-bounds.top-gap-height:anchor.bottom-bounds.top+gap;
      setPickerPosition(old=>old?.left===left&&old.top===top&&old.width===width&&old.maxHeight===height
        ?old:{left,top,width,maxHeight:height});
    };
    const dismiss=event=>{
      if(!popup.contains(event.target)&&!field.contains(event.target))setPicker(null);
    };
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(place):null;
    observer?.observe(modal);
    list.addEventListener('scroll',place,{passive:true});
    window.addEventListener('resize',place);
    window.visualViewport?.addEventListener('resize',place);
    document.addEventListener('pointerdown',dismiss,true);
    place();
    return ()=>{
      observer?.disconnect();
      list.removeEventListener('scroll',place);
      window.removeEventListener('resize',place);
      window.visualViewport?.removeEventListener('resize',place);
      document.removeEventListener('pointerdown',dismiss,true);
    };
  },[picker]);
  useLayoutEffect(()=>{
    if(!picker||!pickerPosition||!choices.current||focusedPicker.current===picker)return;
    focusedPicker.current=picker;
    const popup=choices.current;
    const target=popup.querySelector('button[aria-pressed=true]:not(:disabled)')||popup.querySelector('button:not(:disabled)');
    // Scroll only the overlay, not the page or the list of steps behind it.
    if(target&&popup.scrollTop===0&&target.offsetTop+target.offsetHeight>popup.clientHeight){
      popup.scrollTop=target.offsetTop+target.offsetHeight-popup.clientHeight;
    }
    target?.focus({preventScroll:true});
  },[picker,pickerPosition]);
  const closePicker=(restoreFocus=true)=>{
    setPicker(null);
    if(restoreFocus)trigger.current?.focus({preventScroll:true});
  };
  useAndroidBack(120,()=>{
    if(!picker)return false;
    closePicker();return true;
  });
  const togglePicker=(event,index,kind)=>{
    if(picker?.index===index&&picker.kind===kind){closePicker();return;}
    trigger.current=event.currentTarget;
    setPickerPosition(null);
    setPicker({index,kind});
  };
  const labelFor=id=>id===ALL_UPGRADES?(ALL_UPGRADE_LABEL[locale]??ALL_UPGRADE_LABEL.en):LABELS[id];
  const capFor=id=>id===ALL_UPGRADES?maxLevel:Math.min(maxLevel,UPGRADE_MAX[id]);
  const changeChoice=(index,item)=>{
    const key=picker.kind;
    if(key==='target'&&item>capFor(order[index].id))return;
    onChange(order.map((step,i)=>i!==index?step:key==='id'
      ?{...step,id:item,target:item===step.id?step.target:Math.min(step.target,capFor(item))}
      :{...step,target:item}));
    closePicker();
  };
  const exceedsLimit=step=>step.target>capFor(step.id);
  const footerLabel=(item,index)=>{
    const level=picker.kind==='target', value=level?item:labelFor(item);
    const locked=level&&item>capFor(order[index].id);
    return <button type="button" key={item} aria-pressed={(level?order[index].target:order[index].id)===item}
      data-upgrade-stat={!level?item:undefined} data-over-cap={locked||undefined} disabled={locked}
      onClick={()=>changeChoice(index,item)}>{level?'Lv. '+value:value}</button>;
  };
  const addStep=()=>{
    if(order.length>=MAX_UPGRADE_PLAN_STEPS)return;
    closePicker(false);
    pendingAppend.current=true;
    onChange([...order,{id:'damage',target:1}]);
  };
  return <dialog className="v20-modal sr61-order sr62-order sr68-order sr72-order" data-auto-on={autoUpgradeEnabled} ref={panel} aria-labelledby={title}
      onCancel={event=>{event.preventDefault();if(picker)closePicker();else closeRef.current();}}>
    <h2 id={title}>강화 순서 설정</h2>
    <button type="button" className="sr69-auto-upgrade-mode" aria-label="자동 강화" aria-pressed={autoUpgradeEnabled}
      onClick={()=>saveAutoUpgradeEnabled(!autoUpgradeEnabled)}><span>자동 강화</span> <strong>{autoUpgradeEnabled?'ON':'OFF'}</strong></button>
    <p className="sr72-order-intro">설정한 순서대로 목표 레벨에 도달할 때까지 강화합니다. 골드가 부족하면 다음 단계로 넘어가지 않습니다.{order.some(step=>step.id===ALL_UPGRADES)&&<> {ALL_UPGRADE_HINT[locale]??ALL_UPGRADE_HINT.en}</>}</p>
    <div className="sr72-order-scroll" ref={scroller}>
      <ol role="list">{order.map((step,index)=>{
        const selecting=kind=>picker?.index===index&&picker.kind===kind;
        return <li key={index} className="sr68-step">
          <span className="sr68-step-number">{index+1}.</span>
          <button type="button" className="sr72-order-field" data-upgrade-stat={step.id} aria-label="강화 항목" aria-expanded={selecting('id')}
            aria-controls={selecting('id')?choiceId:undefined}
            onClick={event=>togglePicker(event,index,'id')}>{labelFor(step.id)} <i aria-hidden="true">▾</i></button>
          <button type="button" className="sr72-order-field" aria-label="목표 레벨" aria-expanded={selecting('target')}
            aria-controls={selecting('target')?choiceId:undefined} data-over-cap={exceedsLimit(step)||undefined}
            aria-describedby={exceedsLimit(step)?warning:undefined}
            onClick={event=>togglePicker(event,index,'target')}>{'Lv. '+step.target} <i aria-hidden="true">▾</i></button>
          <button className="sr68-step-remove" type="button" aria-label="단계 삭제" onClick={()=>{closePicker(false);onChange(order.filter((_,i)=>i!==index));}}>×</button>
        </li>;
      })}</ol>
      {order.some(exceedsLimit)&&<p id={warning} className="sr68-limit-note">현재 상한 초과: 전투에서 건너뜁니다.</p>}
    </div>
    {picker&&order[picker.index]&&<div id={choiceId} ref={choices} className="sr72-order-choices" role="group"
      aria-label={picker.kind==='target'?'목표 레벨':'강화 항목'} data-choice-kind={picker.kind}
      style={pickerPosition??{visibility:'hidden'}}>
      {(picker.kind==='target'?Array.from({length:MAX_UPGRADE_TARGET},(_,i)=>i+1):[ALL_UPGRADES,...DEFAULT_UPGRADE_ORDER]).map(item=>footerLabel(item,picker.index))}
    </div>}
    <div className="sr62-order-actions" ref={actions}>
      <button type="button" disabled={order.length>=MAX_UPGRADE_PLAN_STEPS} onClick={addStep}>단계 추가</button>
      <button type="button" autoFocus onClick={onClose}>닫기</button>
    </div>
  </dialog>;
}
export default localized(UpgradeOrderV62);
