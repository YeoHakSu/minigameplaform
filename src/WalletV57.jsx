import React,{useEffect,useId,useRef,useState} from 'react';
import {localized,translate} from './i18n.jsx';
import {walletAmount} from './walletAmountsV58.js';
import './WalletV57.css';

export function CurrencyIcon({kind}){
 const artwork={
  gold:<path d="m12 3 9 9-9 9-9-9z"/>,
  relic:<><path d="M3 6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6V6Z"/><path d="M12 8.5v7m-3.5-3.5h7"/></>,
  slot:<><path d="M3 6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6V6Z"/><path d="M15.2 12a3.2 3.2 0 1 1-3.2-3.2m1.8.55a3.2 3.2 0 0 1 1.15 1.13"/></>,
 }[kind];
 return <svg className="sr57-currency-icon" data-currency-icon={kind} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{artwork}</svg>;
}

export default localized(function WalletV57({locale='ko',coins,gearTickets}){
 const entries=[['gold','골드',coins],['relic','장비 열쇠 조각',gearTickets]];
 const [selected,setSelected]=useState(null),wallet=useRef(null),valueId=useId();
 useEffect(()=>{
  if(!selected)return;
  const closeOutside=event=>{if(!wallet.current?.contains(event.target))setSelected(null);};
  const closeWithEscape=event=>{if(event.key==='Escape'){event.preventDefault();setSelected(null);}};
  document.addEventListener('pointerdown',closeOutside);
  document.addEventListener('keydown',closeWithEscape);
  return ()=>{document.removeEventListener('pointerdown',closeOutside);document.removeEventListener('keydown',closeWithEscape);};
 },[selected]);
 return <div className="sr69-wallet" ref={wallet}>{entries.map(([kind,label,value])=>{
  const {exact,shown}=walletAmount(value,locale),open=selected===kind,name=translate(label,locale);
  return <div key={kind} data-kind={kind}>
   <button type="button" className="sr69-wallet-token" aria-label={name+' '+shown} aria-expanded={open}
    aria-controls={open?valueId:undefined} onClick={()=>setSelected(open?null:kind)}>
    <CurrencyIcon kind={kind}/><span>{shown}</span>
   </button>
   {open&&<div className="sr69-wallet-detail" id={valueId} role="status"><small>{name}</small><strong>{exact}</strong></div>}
  </div>;
 })}</div>;
});
