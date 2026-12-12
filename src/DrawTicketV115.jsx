import {walletAmount} from './walletAmountsV58.js';
import React from 'react';
import follower from './art/ticket-follower-v115.webp';
import slot from './art/ticket-slot-v115.webp';
import './DrawTicketV115.css';

const labels={
 ko:['부하 뽑기권','부하 슬롯 뽑기권'],
 en:['Follower draw ticket','Follower slot draw ticket'],
 ja:['部下抽選券','部下スロット抽選券'],
 'zh-CN':['部下抽奖券','部下槽位抽奖券'],
 es:['Vale de aliado','Vale de ranura de aliado'],
 fr:['Ticket allié','Ticket emplacement allié'],
 de:['Begleiter-Los','Begleiterslot-Los'],
 pt:['Vale de aliado','Vale de espaço de aliado'],
};
export const ticketKindForDungeon=kind=>kind===2?'slot':kind===3?'follower':null;
export const ticketName=(kind,locale)=>(labels[locale]??labels.en)[kind==='slot'?1:0];

export function DrawTicketIcon({kind,locale='ko',decorative=false}){
 return <img className="sr115-draw-ticket-icon" data-draw-ticket={kind} src={kind==='slot'?slot:follower}
  width="28" height="13" alt={decorative?'':ticketName(kind,locale)} draggable={false}/>;
}

export function DrawTicketAmount({kind,locale='ko',amount,display,prefix=''}) {
 const {exact,shown}=walletAmount(amount,locale);
 return <span className="sr115-draw-ticket-amount" title={ticketName(kind,locale)+' '+prefix+exact}>
  <DrawTicketIcon kind={kind} locale={locale}/>
  <b aria-label={prefix+exact}>{prefix}{display??shown}</b>
 </span>;
}

const pocketLabels={ko:['보유','비용'],en:['Held','Cost'],ja:['所持','消費'],'zh-CN':['持有','消耗'],es:['Saldo','Coste'],fr:['Solde','Coût'],de:['Bestand','Kosten'],pt:['Saldo','Custo']};

export function DrawBalancePocket({locale='ko',balance,cost,icon}){
 const [held,price]=pocketLabels[locale]??pocketLabels.en;
 const currency=value=>{const {exact,shown}=walletAmount(value,locale);return <b title={exact} aria-label={exact}>{shown}</b>;};
 return <span className="sr-draw-pocket">
  <span className="sr-draw-pocket-held"><i aria-hidden="true">{icon}</i><small>{held}</small>{currency(balance)}</span>
  <span className="sr-draw-pocket-cost"><small>{price}</small>{currency(cost)}</span>
 </span>;
}
