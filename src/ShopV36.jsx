import {localized,translate} from './i18n.jsx';
import React,{useRef,useState} from 'react';
import FacilityIcon from './FacilityIconV51.jsx';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import {SHOP_ITEMS,shopUsed,shopMaxBuy,shopBuyQuantity,shopResearchRemainingMs} from './games/star-breaker/core/economyV36.js';
import {BASIC,GACHA_COST} from './games/star-breaker/core/growthV31.js';
import {shopText} from './ShopStringsV51.js';
import {STAR_CRYSTAL_PACKS,starCrystalBalance} from './games/star-breaker/core/premiumV76.js';
import {BETA_TOOLS_ENABLED} from './games/star-breaker/core/betaToolsV76.js';
import './ShopV51.css';

const tones={followers:'#8cb5c3',equipment:'#b6a3d2',battle:'#d5ba88',research:'#a3bda9'};
const art={chosenFollower:'fleetPick',relicSmall:'ticket',relic:'crate',startGold:'coin',startGoldLarge:'coin',researchTime:'core'};
const SHOP_PAGE_SIZE=3;
function Shop({locale='ko',p,now,onChange,askConfirm}){
 const [color,setColor]=useState('red'),[units,setUnits]=useState({}),[picked,setPicked]=useState('chosenFollower'),[message,setMessage]=useState(''),[page,setPage]=useState(0),[colorsOpen,setColorsOpen]=useState(false),[premiumOpen,setPremiumOpen]=useState(false);
 const latest=useRef(p);latest.current=p;
 const number=n=>n.toLocaleString(locale);
 const premiumTitle=locale==='ko'?'스타 크리스탈':'Star Crystals';
 const previewLabel=locale==='ko'?'한국 출시 가격안 · 결제 불가':'Proposed prices for Korea · Purchases unavailable';
 const currency=new Intl.NumberFormat(locale,{style:'currency',currency:'KRW',maximumFractionDigits:0});
 const t=(key,values)=>shopText(key,locale,values);
 const amend=(id,count)=>setUnits(v=>({...v,[id]:count}));
 const item=SHOP_ITEMS.find(i=>i.id===picked)||SHOP_ITEMS[0];
 const pages=Math.max(1,Math.ceil(SHOP_ITEMS.length/SHOP_PAGE_SIZE));
 const flip=delta=>{const next=Math.max(0,Math.min(pages-1,page+delta));if(next===page)return;setPage(next);setPicked(SHOP_ITEMS[next*SHOP_PAGE_SIZE].id);setMessage('');};
 const previous=translate('이전',locale),next=translate('다음',locale);
 const formatName=product=>t(product.id,{n:number(product.amount*GACHA_COST)});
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
 return <section className="sr52-shop">
  <div className="sr74-shop-heading">
    <strong className="sr66-shop-list-label">{t('productCount',{n:number(SHOP_ITEMS.length)})}</strong>
    <button type="button" aria-haspopup="dialog" onClick={()=>setPremiumOpen(true)}>{premiumTitle}</button>
  </div>
  <FacilityQuickDialog open={premiumOpen} onClose={()=>setPremiumOpen(false)} title={premiumTitle} locale={locale}>
    <div className="sr76-crystal-store">
      <p>{locale==='ko'?'연구 즉시 완료에 사용하는 재화입니다.':'Use Star Crystals to finish research instantly.'}</p>
      {BETA_TOOLS_ENABLED&&p.betaV76&&<strong>{locale==='ko'?'베타 잔액':'Beta balance'} · {number(starCrystalBalance(p))}</strong>}
      <small>{previewLabel}</small>
      <ul className="sr76-crystal-packs">{STAR_CRYSTAL_PACKS.map(({krw,crystals})=>
        <li key={krw}><span><i aria-hidden="true">◆</i> {number(crystals)} <small>{premiumTitle}</small></span>
          <button type="button" disabled aria-label={`${currency.format(krw)} · ${previewLabel}`}>{currency.format(krw)}</button>
        </li>)}</ul>
    </div>
  </FacilityQuickDialog>
  <div className="sr52-shop-list" aria-label={t('products')}>
   {SHOP_ITEMS.slice(page*SHOP_PAGE_SIZE,(page+1)*SHOP_PAGE_SIZE).map(product=>{
    const key=product.id,active=key===id;
    const left=product.limit?Math.max(0,product.limit-shopUsed(p,key,now)):null;
    const paint=tones[product.category];
    const owned=product.category==='equipment'?t('ownedKeyFragments',{n:number(p.growth.relicTickets)})
      : product.category==='battle'?t('ownedGoldBoost',{n:number(p.consumables?.[key]||0)}):null;
    const description=key==='chosenFollower'?t('pickFollower')
     :product.category==='equipment'?t('packEffect',{n:number(product.amount)})
     :product.category==='battle'?t('battleEffect',{n:number(product.amount)})
     :t('researchEffect');
    return <button className="sr52-shop-row" key={key} type="button" data-shop-item={key} aria-pressed={active} style={{'--row-tone':paint}}
      onClick={()=>{setPicked(key);setMessage('');}}>
      <FacilityIcon kind={art[key]} color={paint} size={30}/>
      <span className="sr52-shop-name"><strong>{formatName(product)}</strong><small>{description}</small><span className="sr66-shop-inventory">{owned&&<small className="sr66-shop-owned" data-shop-owned={key}>{owned}</small>}<small className="sr63-shop-limit">{left===null?t('uncapped'):t('dailyLeft',{n:number(left),total:number(product.limit)})}</small></span></span>
      <span className="sr52-shop-price"><FacilityIcon kind="coin" size={17}/><b>{number(product.price)}</b></span>
    </button>;
   })}
  </div>
  {pages>1&&<div className="sr72-pager"><button type="button" onClick={()=>flip(-1)} disabled={page===0} aria-label={previous}>‹</button><span>{page+1} / {pages}</span><button type="button" onClick={()=>flip(1)} disabled={page===pages-1} aria-label={next}>›</button></div>}
  <div className="sr52-shop-tray">
   <div className="sr52-shop-which"><strong>{name}</strong><small>{t('chooseQuantity')}</small></div>
   {chosen&&<><div className="sr52-shop-choice"><span>{t('pickFollower')}</span><button type="button" aria-haspopup="dialog" onClick={()=>setColorsOpen(true)}>{translate(BASIC.find(m=>m.id===color)?.name||'',locale)} ▾</button></div><FacilityQuickDialog open={colorsOpen} onClose={()=>setColorsOpen(false)} title={t('pickFollower')} locale={locale}><div className="sr72-shop-types">{BASIC.map(m=><button type="button" key={m.id} aria-pressed={m.id===color} onClick={()=>{setColor(m.id);setColorsOpen(false);}}>{translate(m.name,locale)}</button>)}</div></FacilityQuickDialog></>}
   <div className="sr52-shop-count">
    <div className="sr52-shop-quantity" role="group" aria-label={t('quantity',{n:number(qty)})}>
     <button className="sr52-shop-step" type="button" aria-label={t('minus')} disabled={qty<=1} onClick={()=>amend(id,qty-1)}>−</button>
     <output>{number(qty)}</output>
     <button className="sr52-shop-step" type="button" aria-label={t('plus')} disabled={qty>=max} onClick={()=>amend(id,qty+1)}>+</button>
    </div>
    <b className="sr66-shop-total">{t('total',{gold:number(expected)})}</b>
   </div>
   <div className="sr52-shop-footer">
    {(message||(id==='researchTime'&&shopResearchRemainingMs(p,now)<30000))&&<small>{message||t('researchUnavailable')}</small>}
    <button type="button" className="sr52-shop-buy" disabled={!max} onClick={purchase}>{t('reviewPurchase')}</button>
   </div>
   <div className="sr52-shop-status" role="status">{message}</div>
  </div>
 </section>;
}
export default localized(Shop);
