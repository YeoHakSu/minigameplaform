import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import { localized } from '../../i18n.jsx';
import useAndroidBack from '../../useAndroidBack.js';
import {ALL_UPGRADES,DEFAULT_UPGRADE_ORDER,DEFAULT_UPGRADE_PLAN,MAX_UPGRADE_PLAN_STEPS,MAX_UPGRADE_TARGET,moveUpgradePlanStep,normalizeUpgradePlan,placeUpgradePlanStep,readUpgradePlan,UPGRADE_PLAN_STORAGE_KEY} from './core/upgradeOrderV61.js';
import {UPGRADE_MAX} from './core/betaConfig.js';
import {AI_PROFILES, nextUpgradeMode, readUpgradeSettings, writeUpgradeSettings, upgradeSettingsStorageEvent} from './core/autoUpgradeV92.js';
import {aiUpgradeCopy,aiProfileDetails} from './aiUpgradeCopyV92.js';
import './UpgradeOrderV61.css';
import AiTacticsV177 from './AiTacticsV177.jsx';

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

const STEP_ENABLED_LABEL={
  ko:n=>n+'단계 사용',en:n=>'Use step '+n,ja:n=>'ステップ '+n+' を使用','zh-CN':n=>'启用第 '+n+' 步',
  es:n=>'Usar paso '+n,fr:n=>'Utiliser l’étape '+n,de:n=>'Schritt '+n+' verwenden',pt:n=>'Usar etapa '+n,
};
const STEP_MOVE_LABEL={
  ko:n=>n+'단계 순서 이동',en:n=>'Reorder step '+n,ja:n=>'ステップ '+n+' の順序変更','zh-CN':n=>'调整第 '+n+' 步顺序',
  es:n=>'Reordenar paso '+n,fr:n=>'Déplacer l’étape '+n,de:n=>'Schritt '+n+' verschieben',pt:n=>'Reordenar etapa '+n,
};
const PLAN_CHANGED='super-rush-upgrade-plan-changed';
const MODE_CHANGED='super-rush-auto-upgrade-changed';
export function useUpgradeSettings(){
  const [settings,setSettings]=useState(()=>readUpgradeSettings());
  useEffect(()=>{
    const sync=event=>{if(event.type===MODE_CHANGED)setSettings(event.detail);else if(upgradeSettingsStorageEvent(event.key))setSettings(readUpgradeSettings());};
    window.addEventListener(MODE_CHANGED,sync);window.addEventListener('storage',sync);
    return ()=>{window.removeEventListener(MODE_CHANGED,sync);window.removeEventListener('storage',sync);};
  },[]);
  const save=next=>{
    const value=writeUpgradeSettings(next);
    setSettings(value);window.dispatchEvent(new CustomEvent(MODE_CHANGED,{detail:value}));
  };
  return [settings,save];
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

const EDIT_COPY={
  ko:['적용','취소','변경사항을 적용하지 않고 닫을까요?','적용하지 않은 강화 순서와 자동 강화 설정은 저장되지 않습니다.','계속 편집','적용 없이 닫기'],
  en:['Apply','Cancel','Discard changes?','Unapplied upgrade order and auto-upgrade changes will not be saved.','Keep editing','Discard changes'],
  ja:['適用','キャンセル','変更を破棄しますか？','適用していない強化順序と自動強化の設定は保存されません。','編集を続ける','変更を破棄'],
  'zh-CN':['应用','取消','放弃更改？','未应用的强化顺序和自动强化设置不会保存。','继续编辑','放弃更改'],
  es:['Aplicar','Cancelar','¿Descartar cambios?','Los cambios no aplicados no se guardarán.','Seguir editando','Descartar cambios'],
  fr:['Appliquer','Annuler','Abandonner les modifications ?','Les modifications non appliquées ne seront pas enregistrées.','Continuer à modifier','Abandonner'],
  de:['Anwenden','Abbrechen','Änderungen verwerfen?','Nicht angewendete Änderungen werden nicht gespeichert.','Weiter bearbeiten','Verwerfen'],
  pt:['Aplicar','Cancelar','Descartar alterações?','Alterações não aplicadas não serão salvas.','Continuar editando','Descartar'],
};
function UpgradeOrderV62({order:savedOrder,onChange:saveOrder,onClose,maxLevel=10,locale='ko'}){
  const confirmTitle=useId(),title=useId(),warning=useId(),riskHelpId=useId(),choiceId=useId(),panel=useRef(null),returnFocus=useRef(null),closeRef=useRef(onClose);
  const scroller=useRef(null),choices=useRef(null),trigger=useRef(null),actions=useRef(null),pendingAppend=useRef(false),pendingMove=useRef(null),focusedPicker=useRef(null);
  const dragRef=useRef(null),dropMotion=useRef(null),suppressClick=useRef(0),[drag,setDrag]=useState(null);
  const [picker,setPicker]=useState(null),[pickerPosition,setPickerPosition]=useState(null);
  const [savedSettings,saveSettings]=useUpgradeSettings();
  const [order,onChange]=useState(()=>normalizeUpgradePlan(savedOrder));
  const [settings,setDraftSettings]=useState(()=>({...savedSettings,mode:savedSettings.mode==='ai'?'ai':'plan'}));
  const touchedMode=useRef(false);
  const initial=useRef({order:JSON.stringify(order),settings:savedSettings});
  const copy=aiUpgradeCopy(locale,settings.mode);
  const statusCopy=aiUpgradeCopy(locale,settings.mode==='manual'?'manual':'plan').status;
  const appliedMode=settings.mode;
  const custom=settings.mode==='plan';
  const adaptive=settings.mode==='ai';
  const [discardOpen,setDiscardOpen]=useState(false);
  const [profileHelp,setProfileHelp]=useState(null);
  const helpDialog=useRef(null),helpTrigger=useRef(null),helpTitle=useId();
  const help=aiProfileDetails(locale,AI_PROFILES.indexOf(profileHelp));
  const closeProfileHelp=()=>{
    helpDialog.current?.close();
    setProfileHelp(null);
    helpTrigger.current?.focus({preventScroll:true});
  };
  useLayoutEffect(()=>{if(profileHelp&&!helpDialog.current.open)helpDialog.current.showModal();},[profileHelp]);
  const discardFocus=useRef(null),returnFromConfirm=useRef(null),backdropDown=useRef(false);
  const orderChanged=JSON.stringify(normalizeUpgradePlan(order))!==initial.current.order;
  const modeChanged=(appliedMode!==initial.current.settings.mode)||settings.profile!==initial.current.settings.profile||(settings.sharedEmergency!==false)!==(initial.current.settings.sharedEmergency!==false);
  const dirty=orderChanged||settings.profile!==initial.current.settings.profile||(settings.sharedEmergency!==false)!==(initial.current.settings.sharedEmergency!==false)||(touchedMode.current&&appliedMode!==initial.current.settings.mode);
  const [applyLabel,cancelLabel,discardTitle,discardBody,keepLabel,discardLabel]=EDIT_COPY[locale]??EDIT_COPY.en;
  const cancel=()=>{
    if(discardOpen){setDiscardOpen(false);return;}
    if(dirty){
      returnFromConfirm.current=document.activeElement;
      setDiscardOpen(true);
    }else closeRef.current();
  };
  const apply=()=>{
    if(orderChanged)saveOrder(order);
    if(modeChanged)saveSettings({...settings,mode:appliedMode});
    closeRef.current();
  };
  useLayoutEffect(()=>{
    if(discardOpen)discardFocus.current?.focus({preventScroll:true});
    else if(returnFromConfirm.current){
      returnFromConfirm.current.focus?.({preventScroll:true});
      returnFromConfirm.current=null;
    }
  },[discardOpen]);
  const onBackdrop=event=>{
    if(event.target!==event.currentTarget)return false;
    const {left,right,top,bottom}=event.currentTarget.getBoundingClientRect();
    return event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom;
  };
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
    if(!pendingMove.current)return;
    const {index,restoreFocus}=pendingMove.current;
    pendingMove.current=null;
    const row=scroller.current?.querySelector(`[data-step-index="${index}"]`);
    row?.scrollIntoView({block:'nearest',inline:'nearest'});
    if(restoreFocus){
      const same=row?.querySelector('button.sr88-step-move');
      (same??row?.querySelector('input[type=checkbox]'))?.focus({preventScroll:true});
    }
  },[order]);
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
    if(profileHelp){closeProfileHelp();return true;}
    if(dragRef.current){dragRef.current.finish(false);return true;}
    if(picker)closePicker();else cancel();
    return true;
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
  const releaseDrag=(session)=>{
    cancelAnimationFrame(session.frame);
    window.removeEventListener('pointermove',session.move);
    window.removeEventListener('pointerup',session.up);
    window.removeEventListener('pointercancel',session.cancel);
    window.removeEventListener('blur',session.cancel);
    window.removeEventListener('resize',session.cancel);
    session.list.removeEventListener('lostpointercapture',session.cancel);
    dragRef.current=null;
    if(session.list.hasPointerCapture?.(session.pointerId))session.list.releasePointerCapture(session.pointerId);
  };
  useEffect(()=>()=>{if(dragRef.current)releaseDrag(dragRef.current);},[]);
  const settleRows=(list,positions,source)=>{
    const noMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    Array.from(list.querySelectorAll('[data-step-index]')).forEach((row,index)=>{
      const start=positions[index];
      if(!start)return;
      const end=row.getBoundingClientRect(),x=start.left-end.left,y=start.top-end.top;
      if(noMotion||!row.animate||(Math.abs(x)<=.5&&Math.abs(y)<=.5))return;
      if(index===source)row.setAttribute('data-settling-row','');
      const animation=row.animate(
        [{transform:`translate(${x}px,${y}px)`},{transform:'translate(0,0)'}],
        {duration:index===source?195:155,easing:'cubic-bezier(.2,.75,.25,1)'});
      if(index===source)animation.finished.then(
        ()=>row.removeAttribute('data-settling-row'),
        ()=>row.removeAttribute('data-settling-row'));
    });
  };
  useLayoutEffect(()=>{
    if(!dropMotion.current)return;
    const {list,positions,source}=dropMotion.current;
    dropMotion.current=null;
    settleRows(list,positions,source);
  },[order]);
  const startDrag=(event,index)=>{
    if(event.button!==0||!event.isPrimary||dragRef.current||order.length<2||!scroller.current)return;
    suppressClick.current=0;
    const list=scroller.current;
    const nodes=Array.from(list.querySelectorAll('[data-step-index]'));
    for(const row of nodes)row.getAnimations?.().forEach(animation=>animation.cancel());
    const rows=nodes.map(row=>({row,box:row.getBoundingClientRect()}));
    const source=rows[index];
    if(!source)return;
    const session={list,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,
      x:event.clientX,y:event.clientY,index,to:index,scrollStart:list.scrollTop,
      scrollLimit:Math.max(0,list.scrollHeight-list.clientHeight),moved:false,frame:0};
    const paint=()=>{
      if(!session.moved)return;
      const scroll=list.scrollTop-session.scrollStart;
      const dy=session.y-session.startY+scroll,dx=session.x-session.startX;
      const center=source.box.top+source.box.height/2+dy;
      let to=index;
      if(dy>0){
        for(let peer=index+1;peer<rows.length;peer++){
          if(center<rows[peer].box.top+rows[peer].box.height/2)break;
          to=peer;
        }
      }else{
        for(let peer=index-1;peer>=0;peer--){
          if(center>rows[peer].box.top+rows[peer].box.height/2)break;
          to=peer;
        }
      }
      source.row.style.transform=`translate(${dx}px,${dy}px)`;
      if(to===session.to)return;
      session.to=to;
      const stepPitch=rows[index+1]?.box.top-source.box.top||
        source.box.height+(source.box.top-rows[index-1].box.bottom);
      for(let peer=0;peer<rows.length;peer++){
        if(peer===index)continue;
        const y=to>index&&peer>index&&peer<=to?-stepPitch:to<index&&peer>=to&&peer<index?stepPitch:0;
        rows[peer].row.style.transform=`translateY(${y}px)`;
      }
    };
    const tick=()=>{
      if(session.moved){
        const {top,bottom}=list.getBoundingClientRect();
        const delta=session.y<top+28?-Math.min(11,Math.max(1,(top+28-session.y)/4)):
          session.y>bottom-28?Math.min(11,Math.max(1,(session.y-bottom+28)/4)):0;
        // CSS transforms can grow scrollable overflow; never scroll beyond the original list.
        if(delta||list.scrollTop>session.scrollLimit){
          list.scrollTop=Math.max(0,Math.min(session.scrollLimit,list.scrollTop+delta));
        }
        paint();
      }
      session.frame=requestAnimationFrame(tick);
    };
    const finish=(drop)=>{
      const {moved,to}=session;
      const reorder=drop&&moved&&to!==index;
      const visuals=moved?rows.map(({row})=>row.getBoundingClientRect()):[];
      releaseDrag(session);
      list.removeAttribute('data-active-row-drag');
      source.row.removeAttribute('data-lifted-row');
      for(const {row} of rows){row.style.transition='none';row.style.transform='';}
      setDrag(null);
      if(moved)suppressClick.current=performance.now()+400;
      if(reorder){
        dropMotion.current={list,positions:placeUpgradePlanStep(visuals,index,to),source:to};
        pendingMove.current={index:to,restoreFocus:false};
        onChange(placeUpgradePlanStep(order,index,to));
      }else if(moved){
        settleRows(list,visuals,index);
      }
      for(const {row} of rows)row.style.transition='';
    };
    session.finish=finish;
    session.move=e=>{
      if(e.pointerId!==session.pointerId)return;
      session.x=e.clientX;session.y=e.clientY;
      session.moved ||= Math.hypot(session.x-session.startX,session.y-session.startY)>6;
      if(e.cancelable)e.preventDefault();
      if(session.moved)paint();
    };
    session.up=e=>{if(e.pointerId===session.pointerId){session.x=e.clientX;session.y=e.clientY;paint();finish(true);}};
    session.cancel=e=>{if(e.type==='lostpointercapture'&&e.target!==list)return;if(e.pointerId===undefined||e.pointerId===session.pointerId)finish(false);};
    dragRef.current=session;
    window.addEventListener('pointermove',session.move,{passive:false});
    window.addEventListener('pointerup',session.up);
    window.addEventListener('pointercancel',session.cancel);
    window.addEventListener('blur',session.cancel);
    window.addEventListener('resize',session.cancel);
    list.addEventListener('lostpointercapture',session.cancel);
    try{list.setPointerCapture(session.pointerId);}catch{}
    list.setAttribute('data-active-row-drag','');
    source.row.setAttribute('data-lifted-row','');
    closePicker(false);setDrag({index});
    session.frame=requestAnimationFrame(tick);
  };
  const moveStep=(event,index)=>{
    const direction=event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0;
    if(!direction||dragRef.current)return;
    event.preventDefault();
    const next=moveUpgradePlanStep(order,index,direction);
    if(next===order)return;
    closePicker(false);
    pendingMove.current={index:index+direction,restoreFocus:true};
    onChange(next);
  };
  return <dialog className="v20-modal sr61-order sr62-order sr68-order sr72-order" data-upgrade-mode={settings.mode} ref={panel} aria-labelledby={title}
      onPointerDownCapture={event=>{suppressClick.current=0;backdropDown.current=onBackdrop(event);}}
      onClickCapture={event=>{
        if(event.detail>0&&performance.now()<suppressClick.current){
          suppressClick.current=0;event.preventDefault();event.stopPropagation();return;
        }
        if(!profileHelp&&backdropDown.current&&onBackdrop(event)){event.preventDefault();cancel();}
        backdropDown.current=false;
      }}
      onCancel={event=>{event.preventDefault();if(dragRef.current)dragRef.current.finish(false);else if(picker)closePicker();else cancel();}}>
    <h2 id={title} inert={discardOpen||undefined}>{copy.settings}</h2>
    <button type="button" className="sr69-auto-upgrade-mode" aria-label={copy.modeLabel+' · '+statusCopy}
      data-upgrade-mode={settings.mode} inert={discardOpen||undefined}
      onClick={()=>{closePicker(false);touchedMode.current=true;setDraftSettings(current=>({...current,mode:nextUpgradeMode(current.mode)}));}}>
      <span>{copy.modeLabel}</span><strong>{statusCopy}</strong>
    </button>
    <div className="sr72-order-scroll" key={settings.mode} ref={scroller} inert={discardOpen||undefined} aria-hidden={!custom&&!adaptive||undefined}>
      {adaptive&&<div className="sr92-ai-choices" role="group" aria-label={copy.styles}>{['attack','boss','balanced','safe','economy'].map(profile=>{
        const i=AI_PROFILES.indexOf(profile);
        return <div key={profile} className="sr173-ai-row">
          <button type="button" aria-pressed={settings.profile===profile} data-ai-profile={profile} onClick={()=>setDraftSettings(current=>({...current,profile}))}><b>{copy.profiles[i]}</b><small>{copy.hints[i]}</small>{settings.profile===profile&&<span className="sr97-ai-selected" aria-hidden="true">✓</span>}</button>
          <button type="button" className="sr173-ai-info" aria-label={copy.profiles[i]+' · '+help.more} aria-haspopup="dialog" onClick={e=>{helpTrigger.current=e.currentTarget;setProfileHelp(profile);}}>ⓘ</button>
        </div>;
      })}
        <label className="sr178-ai-emergency">
          <input type="checkbox" aria-describedby={riskHelpId} checked={settings.sharedEmergency!==false}
            onChange={event=>{const sharedEmergency=event.currentTarget.checked;setDraftSettings(current=>({...current,sharedEmergency}));}}/>
          <span>{help.sharedRiskLabel}</span>
        </label>
        <p className="sr180-ai-risk-copy" id={riskHelpId}>{help.risk}</p>
      </div>}
      {custom&&<>
      <p className="sr72-order-intro">설정한 순서대로 목표 레벨에 도달할 때까지 강화합니다. 골드가 부족하면 다음 단계로 넘어가지 않습니다.{order.some(step=>step.enabled!==false&&step.id===ALL_UPGRADES)&&<> {ALL_UPGRADE_HINT[locale]??ALL_UPGRADE_HINT.en}</>}</p>
      <ol role="list">{order.map((step,index)=>{
        const selecting=kind=>picker?.index===index&&picker.kind===kind;
        const enabled=step.enabled!==false;
        return <li key={index} className="sr68-step" data-step-index={index} data-drag-source={drag?.index===index||undefined}
          data-step-disabled={!enabled||undefined}>
          <label className="sr88-step-enabled">
            <input type="checkbox" checked={enabled} aria-label={(STEP_ENABLED_LABEL[locale]??STEP_ENABLED_LABEL.en)(index+1)}
              onChange={event=>{const checked=event.currentTarget.checked;closePicker(false);onChange(order.map((row,i)=>i===index?{...row,enabled:checked}:row));}}/>
            <span aria-hidden="true" className="sr68-step-number">{index+1}.</span>
          </label>
          <button type="button" className="sr72-order-field" data-upgrade-stat={step.id} aria-label="강화 항목" aria-expanded={selecting('id')}
            aria-controls={selecting('id')?choiceId:undefined}
            onClick={event=>togglePicker(event,index,'id')}>{labelFor(step.id)} <i aria-hidden="true">▾</i></button>
          <button type="button" className="sr72-order-field" aria-label="목표 레벨" aria-expanded={selecting('target')}
            aria-controls={selecting('target')?choiceId:undefined} data-over-cap={enabled&&exceedsLimit(step)||undefined}
            aria-describedby={enabled&&exceedsLimit(step)?warning:undefined}
            onClick={event=>togglePicker(event,index,'target')}>{'Lv. '+step.target} <i aria-hidden="true">▾</i></button>
          <button type="button" className="sr88-step-move" onPointerDown={event=>startDrag(event,index)}
            onContextMenu={event=>event.preventDefault()} onKeyDown={event=>moveStep(event,index)}
            aria-label={(STEP_MOVE_LABEL[locale]??STEP_MOVE_LABEL.en)(index+1)} aria-keyshortcuts="ArrowUp ArrowDown"
            title={locale==='ko'?'끌어서 이동 · 키보드는 위아래 화살표':'Drag to reorder · use keyboard arrow keys'}>
            <svg aria-hidden="true" width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7l5-5 5 5M3 13l5 5 5-5"/>
            </svg>
          </button>
          <button className="sr68-step-remove" type="button" aria-label="단계 삭제" onClick={()=>{closePicker(false);onChange(order.filter((_,i)=>i!==index));}}>×</button>
        </li>;
      })}</ol>
      {order.some(step=>step.enabled!==false&&exceedsLimit(step))&&<p id={warning} className="sr68-limit-note">현재 상한 초과: 전투에서 건너뜁니다.</p>}
      </>}
    </div>
    {custom&&picker&&order[picker.index]&&<div id={choiceId} ref={choices} className="sr72-order-choices" role="group"
      aria-label={picker.kind==='target'?'목표 레벨':'강화 항목'} data-choice-kind={picker.kind}
      style={pickerPosition??{visibility:'hidden'}}>
      {(picker.kind==='target'?Array.from({length:MAX_UPGRADE_TARGET},(_,i)=>i+1):[ALL_UPGRADES,...DEFAULT_UPGRADE_ORDER]).map(item=>footerLabel(item,picker.index))}
    </div>}
    <div className="sr62-order-actions" ref={actions} inert={discardOpen||undefined}>
      {custom&&<button type="button" className="sr113-order-add" disabled={order.length>=MAX_UPGRADE_PLAN_STEPS} onClick={addStep}>단계 추가</button>}
      <button type="button" className="sr88-order-apply" onClick={apply}>{applyLabel}</button>
      <button type="button" autoFocus data-upgrade-guide-return onClick={cancel}>{cancelLabel}</button>
    </div>
    {profileHelp&&<dialog ref={helpDialog} className="sr173-ai-help" aria-labelledby={helpTitle}
      onCancel={event=>{event.preventDefault();event.stopPropagation();closeProfileHelp();}}
      onClick={event=>{if(onBackdrop(event))closeProfileHelp();}}>
      <h3 id={helpTitle}>{copy.profiles[AI_PROFILES.indexOf(profileHelp)]}</h3>
      <AiTacticsV177 locale={locale} profile={profileHelp} description={help.normal}/>
      <button type="button" autoFocus onClick={closeProfileHelp}>{help.close}</button>
    </dialog>}
    {discardOpen&&<div className="sr88-order-confirm-backdrop">
      <section className="sr88-order-confirm" role="alertdialog" aria-modal="true" aria-labelledby={confirmTitle}>
        <h3 id={confirmTitle}>{discardTitle}</h3>
        <p>{discardBody}</p>
        <div><button type="button" ref={discardFocus} onClick={()=>setDiscardOpen(false)}>{keepLabel}</button>
          <button type="button" onClick={()=>closeRef.current()}>{discardLabel}</button></div>
      </section>
    </div>}
  </dialog>;
}
export default localized(UpgradeOrderV62);
