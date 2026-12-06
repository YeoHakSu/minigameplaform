import {localized,translate} from './i18n.jsx';
import React,{useRef,useState} from 'react';
import FacilityIcon from './FacilityIconV51.jsx';
import {SHOP_ITEMS,shopUsed,shopMaxBuy,shopBuyQuantity,shopResearchRemainingMs} from './games/star-breaker/core/economyV36.js';
import {BASIC} from './games/star-breaker/core/growthV31.js';
import {shopText} from './ShopStringsV51.js';
import './ShopV51.css';

const groups=['all','followers','equipment','battle','research'];
const tones={followers:'#8cb5c3',equipment:'#b6a3d2',battle:'#d5ba88',research:'#a3bda9'};
const art={chosenFollower:'fleetPick',relicSmall:'ticket',relic:'crate',startGold:'coin',startGoldLarge:'coin',researchTime:'core'};
function Shop({locale='ko',p,now,onChange,askConfirm}){
 const [tab,setTab]=useState('all'),[color,setColor]=useState('red'),[units,setUnits]=useState({}),[picked,setPicked]=useState('chosenFollower'),[message,setMessage]=useState('');
 const latest=useRef(p),listRef=useRef(null);latest.current=p;
 const number=n=>n.toLocaleString(locale);
 const t=(key,values)=>shopText(key,locale,values);
 const amend=(id,count)=>setUnits(v=>({...v,[id]:count}));
 const visible=SHOP_ITEMS.filter(i=>tab==='all'||i.category===tab);
 const item=visible.find(i=>i.id===picked)||visible[0];
 const formatName=product=>t(product.id);
 const id=item.id,max=shopMaxBuy(p,id,now),qty=Math.min(units[id]||1,Math.max(max,1)),chosen=id==='chosenFollower';
 const name=formatName(item),expected=qty*item.price;
 const purchase=()=>{
  if(!max)return;
  const target=chosen?color:null, research=p.labV50?.active;
  const label=chosen?name+' · '+translate(BASIC.find(v=>v.id===target)?.name||'',locale):name;
  askConfirm(t('title'),t('confirm',{item:label,n:number(qty),gold:number(expected)}),()=>{
   const current=latest.current,active=current.labV50?.active;
   if(id==='researchTime'&&(!active||active.id!==research?.id||active.level!==research?.level)){setMessage(t('failed'));return;}
   const next=shopBuyQuantity(current,id,qty,target,Date.now());
   if(next.growth.coins!==current.growth.coins-expected){setMessage(t('failed'));return;}
   latest.current=next;onChange(next);setMessage(t('bought',{item:label,n:number(qty)}));amend(id,1);
  },t('buy'));
 };
 const pickCategory=n=>{setTab(n);setMessage('');if(listRef.current)listRef.current.scrollTop=0;};
 return <section className="sr52-shop">
  <nav className="sr52-shop-tabs" aria-label={t('categories')}>{groups.map(n=><button className="sr52-shop-tab" key={n} type="button" aria-pressed={tab===n} onClick={()=>pickCategory(n)}>{t(n)}</button>)}</nav>
  <div className="sr52-shop-list" ref={listRef} aria-label={t('products')}>
   {visible.map(product=>{
    const key=product.id,active=key===id;
    const left=product.limit?Math.max(0,product.limit-shopUsed(p,key,now)):null;
    const paint=tones[product.category];
    const description=key==='chosenFollower'?t('pickFollower')
     :product.category==='equipment'?t('packEffect',{n:number(product.amount)})
     :product.category==='battle'?t('battleEffect',{n:number(product.amount)})
     :t('researchEffect');
    return <button className="sr52-shop-row" key={key} type="button" data-shop-item={key} aria-pressed={active} style={{'--row-tone':paint}}
      onClick={()=>{setPicked(key);setMessage('');}}>
      <FacilityIcon kind={art[key]} color={paint} size={30}/>
      <span className="sr52-shop-name"><strong>{formatName(product)}</strong><small>{description}</small><small className="sr63-shop-limit">{left===null?t('uncapped'):t('dailyLeft',{n:number(left),total:number(product.limit)})}</small></span>
      <span className="sr52-shop-price"><FacilityIcon kind="coin" size={17}/><b>{number(product.price)}</b></span>
    </button>;
   })}
  </div>
  <div className="sr52-shop-tray">
   {chosen&&<label className="sr52-shop-choice"><span>{t('pickFollower')}</span><select aria-label={t('pickFollower')} value={color} onChange={e=>setColor(e.target.value)}>{BASIC.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>}
   <div className="sr52-shop-count">
    <div className="sr52-shop-which"><strong>{name}</strong><small>{t('selectedQuantity')}</small></div>
    <div className="sr52-shop-quantity" role="group" aria-label={t('quantity',{n:number(qty)})}>
     <button className="sr52-shop-step" type="button" aria-label={t('minus')} disabled={qty<=1} onClick={()=>amend(id,qty-1)}>−</button>
     <output>{number(qty)}</output>
     <button className="sr52-shop-step" type="button" aria-label={t('plus')} disabled={qty>=max} onClick={()=>amend(id,qty+1)}>+</button>
    </div>
   </div>
   <div className="sr52-shop-footer">
    <div><small>{message||(id==='researchTime'&&shopResearchRemainingMs(p,now)<30000?t('researchUnavailable'):t('confirmationHint'))}</small><b>{t('total',{gold:number(expected)})}</b></div>
    <button type="button" className="sr52-shop-buy" disabled={!max} onClick={purchase}>{t('buy')}</button>
   </div>
   <div className="sr52-shop-status" role="status">{message}</div>
  </div>
 </section>;
}
export default localized(Shop);
