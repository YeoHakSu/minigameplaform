import React,{useEffect,useId,useRef,useState} from 'react';
import {localized,translate} from './i18n.jsx';
import {walletAmount} from './walletAmountsV58.js';
import './WalletV57.css';

import {CurrencyIcon} from './CurrencyIconV121.jsx';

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
