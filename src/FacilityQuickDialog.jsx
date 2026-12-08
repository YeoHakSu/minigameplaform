import {backdropDismiss} from './backdropDismissV101.js';
import React,{useId,useLayoutEffect,useRef} from 'react';
import {translate} from './i18n.jsx';
import useAndroidBack from './useAndroidBack.js';
import './FacilityQuickDialog.css';

export default function FacilityQuickDialog({open,onClose,title,locale,children,hideHeaderClose=false}){
 const id=useId(),ref=useRef(null);
 useLayoutEffect(()=>{
  if(open&&!ref.current?.open)ref.current?.showModal();
  if(!open&&ref.current?.open)ref.current?.close();
 },[open]);
 useAndroidBack(48,()=>{if(!open)return false;onClose();return true;});
 return <dialog className="sr72-quick-dialog" ref={ref} aria-labelledby={id}
  onCancel={e=>{e.preventDefault();onClose();}}
  {...backdropDismiss(onClose,true)}>
  {open&&<div className="sr72-quick-shell">
   <header><h2 id={id}>{title}</h2>{!hideHeaderClose&&<button type="button" autoFocus onClick={onClose} aria-label={translate('닫기',locale)}>×</button>}</header>
   <div className="sr72-quick-pane">{children}</div>
  </div>}
 </dialog>;
}
