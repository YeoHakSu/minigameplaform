import React from 'react';
import {localized} from './i18n.jsx';
import {walletAmount} from './walletAmountsV58.js';
import './WalletV57.css';

export function CurrencyIcon({kind}){
 const artwork={
  gold:<path d="m12 3 9 9-9 9-9-9z"/>,
  research:<><path d="M9 6V3h6v3m-7-3h8M9 6h6a4 4 0 0 1 4 4v8.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5V10a4 4 0 0 1 4-4Zm-4 6h14"/><circle cx="10" cy="17.5" r="1.05" fill="currentColor" stroke="none"/><circle cx="14.7" cy="15.7" r=".8" fill="currentColor" stroke="none"/></>,
  relic:<><path d="M3 6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6V6Z"/><path d="M12 8.5v7m-3.5-3.5h7"/></>,
  slot:<><path d="M3 6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6V6Z"/><path d="M15.2 12a3.2 3.2 0 1 1-3.2-3.2m1.8.55a3.2 3.2 0 0 1 1.15 1.13"/></>,
 }[kind];
 return <svg className="sr57-currency-icon" data-currency-icon={kind} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{artwork}</svg>;
}

export default localized(function WalletV57({locale,coins,research,gearTickets,slotTickets}){
 const entries=[
  ['gold','골드',coins],['research','연구 포인트',research],
  ['relic','장비 뽑기권',gearTickets],['slot','부하 슬롯 뽑기권',slotTickets],
 ];
 return <div className="sr35-wallet-row sr57-wallet">{entries.map(([kind,label,value])=>{
  const {exact,shown}=walletAmount(value,locale);
  return <div key={kind} data-kind={kind} title={exact}>
   <small>{label}</small>
   <strong><CurrencyIcon kind={kind}/><span className="sr58-wallet-number" aria-hidden="true">{shown}</span><span className="sr58-wallet-exact">{exact}</span></strong>
  </div>;
 })}</div>;
});
