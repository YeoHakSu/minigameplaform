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
 const exact=(Number(amount)||0).toLocaleString(locale);
 return <span className="sr115-draw-ticket-amount" title={ticketName(kind,locale)+' '+prefix+exact}>
  <DrawTicketIcon kind={kind} locale={locale}/>
  <b aria-label={display==null?undefined:prefix+exact}>{prefix}{display??exact}</b>
 </span>;
}
