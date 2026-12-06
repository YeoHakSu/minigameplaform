import React from 'react';
import {localized} from './i18n.jsx';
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

export default localized(function WalletV57({locale,coins,gearTickets,slotTickets}){
 const entries=[
  ['gold','골드',coins],
  ['relic','장비 열쇠 조각',gearTickets],['slot','1번 슬롯 조각',slotTickets],
 ];
 return <div className="sr35-wallet-row sr57-wallet">{entries.map(([kind,label,value])=>{
  const {exact,shown}=walletAmount(value,locale);
  return <div key={kind} data-kind={kind} title={exact}>
   <small>{label}</small>
   <strong><CurrencyIcon kind={kind}/><span className="sr58-wallet-number" aria-hidden="true">{shown}</span><span className="sr58-wallet-exact">{exact}</span></strong>
  </div>;
 })}</div>;
});
