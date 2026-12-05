import {localized,translate} from './i18n.jsx';
import React,{useRef,useState} from 'react';
import FacilityIcon from './FacilityIconV51.jsx';
import {SHOP_ITEMS,shopUsed,shopMaxBuy,shopBuyQuantity} from './games/star-breaker/core/economyV36.js';
import {BASIC,XP_TICKETS} from './games/star-breaker/core/growthV31.js';
import {shopText} from './ShopStringsV51.js';
import './ShopV51.css';

const icons={
 randomFollower:['fleet','#9ebddd'],chosenFollower:['fleet','#a7ceef'],
 xp1000:['exp','#a1bfeb'],xp5000:['exp','#b6b4e4'],stone:['core','#b5a4df'],
 fusionCore:['core','#a5c6be'],expand:['chip','#82bcbb'],double:['chip','#93c7bb'],
 triple:['chip','#a6cead'],points:['crate','#93c8bf'],relic:['ticket','#b6a3d2'],
 startGold:['coin','#d5ba88']
};
function Shop({locale='ko',p,now,onChange,askConfirm}){
 const [tab,setTab]=useState('전체'),[color,setColor]=useState('red'),[units,setUnits]=useState({}),[message,setMessage]=useState('');
 const latest=useRef(p);latest.current=p;
 const number=n=>n.toLocaleString(locale);
 const t=(key,values)=>shopText(key,locale,values);
 const amend=(id,count)=>setUnits(v=>({...v,[id]:count}));
 return <div className="sr50-shop sr51-shop">
  <div className="sr33-shop-wallet">
   <small>보유 골드</small><strong>◇ {number(p.growth.coins)}</strong>
   <small>전투 소모품 · 시작 골드 {p.consumables?.startGold||0}</small>
   <small>합성 코어 {p.growth.fusionCores} · 승천 코어 {p.growth.ascensionStones}</small>
  </div>
  <div className="sr36-tabs">{['전체','부하','성장','전투'].map(n=><button key={n} type="button" aria-pressed={tab===n} onClick={()=>setTab(n)}>{n}</button>)}</div>
  <div className="sr36-shop-grid">{SHOP_ITEMS.filter(i=>tab==='전체'||i.category===tab).map(item=>{
   const id=item.id,chosen=id==='chosenFollower',xp=XP_TICKETS[id],stock=p.growth.xpTickets?.[id]||0;
   const max=shopMaxBuy(p,id,now),qty=Math.min(units[id]||1,Math.max(max,1));
   const left=item.limit?Math.max(0,item.limit-shopUsed(p,id,now)):null;
   const [kind,paint]=icons[id]||['crate','#b5c4cd'];
   const name=xp?t('ticket',{xp:number(xp)}):translate(item.name,locale);
   const purchase=()=>{
    const target=chosen?color:null,expected=qty*item.price;
    const label=chosen?name+' · '+translate(BASIC.find(value=>value.id===color)?.name||'',locale):name;
    askConfirm(t('title'),t('confirm',{item:label,n:number(qty),gold:number(expected)}),()=>{
     const current=latest.current;
     const next=shopBuyQuantity(current,id,qty,target,Date.now());
     if(next.growth.coins!==current.growth.coins-expected){setMessage(t('failed'));return;}
     latest.current=next;onChange(next);setMessage(t('bought',{item:label,n:number(qty)}));
     amend(id,1);
    },t('buy'));
   };
   return <article className="sr36-shop-card sr51-shop-card" key={id} data-shop-item={id} style={{'--sr51-item-tone':paint}}>
    <div className="sr51-shop-art"><FacilityIcon kind={kind} color={paint} size={42}/></div>
    <div className="sr51-shop-meta"><strong>{name}</strong><small>{t('prices',{gold:number(item.price)})}</small></div>
    <small>{left===null?'무제한':left+'/'+item.limit+'회 남음'}</small>
    {chosen&&<select aria-label="색상 선택" value={color} onChange={e=>setColor(e.target.value)}>{BASIC.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>}
    {xp&&<small>{t('stock',{n:number(stock)})} · {t('stockHelp')}</small>}
    {['expand','double','triple'].includes(id)&&<small>보유 {p.growth.areaInventory[id]} · 격납고에서 장착</small>}
    {item.category==='전투'&&<small>새 스테이지 시작 시 1개 자동 사용</small>}
    <div className="sr51-shop-quantity" role="group" aria-label={t('quantity',{n:number(qty)})}>
     <button type="button" aria-label={t('minus')} disabled={qty<=1} onClick={()=>amend(id,qty-1)}>−</button>
     <output>{number(qty)}</output>
     <button type="button" aria-label={t('plus')} disabled={qty>=max} onClick={()=>amend(id,qty+1)}>+</button>
    </div>
    <button type="button" className="sr50-shop-purchase sr51-shop-buy" disabled={!max} onClick={purchase}>
     <span>{t('buy')}</span><b>{t('total',{gold:number(qty*item.price)})}</b>
    </button>
   </article>;
  })}</div>
  {message&&<div role="status" className="sr36-toast">{message}</div>}
 </div>;
}
export default localized(Shop);
