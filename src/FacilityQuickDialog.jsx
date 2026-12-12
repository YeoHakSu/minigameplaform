import {backdropDismiss} from './backdropDismissV101.js';
import React,{useId,useLayoutEffect,useRef} from 'react';
import {translate} from './i18n.jsx';
import useAndroidBack from './useAndroidBack.js';
import './FacilityQuickDialog.css';

export default function FacilityQuickDialog({open,onClose,title,locale,children,hideHeaderClose=false,centeredClose=false,backPriority=48,className=""}){
 const id=useId(),ref=useRef(null);
 useLayoutEffect(()=>{
  if(open&&!ref.current?.open)ref.current?.showModal();
  if(!open&&ref.current?.open)ref.current?.close();
 },[open]);
 useAndroidBack(backPriority,()=>{if(!open)return false;onClose();return true;});
 return <dialog className={["sr72-quick-dialog",className].filter(Boolean).join(" ")} ref={ref} aria-labelledby={id}
  onCancel={e=>{if(e.target!==e.currentTarget)return;e.preventDefault();e.stopPropagation();onClose();}}
  {...backdropDismiss(onClose,true)}>
  {open&&<div className="sr72-quick-shell">
   <header><h2 id={id}>{title}</h2>{!hideHeaderClose&&<button type="button" autoFocus onClick={onClose} aria-label={translate('닫기',locale)} data-centered-close={centeredClose||undefined}>{centeredClose?<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" focusable="false"><path d="m4 4 10 10M14 4 4 14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round"/></svg>:'×'}</button>}</header>
   <div className="sr72-quick-pane">{children}</div>
  </div>}
 </dialog>;
}
