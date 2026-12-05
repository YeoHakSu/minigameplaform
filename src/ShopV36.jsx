import {localized,translate} from './i18n.jsx';
import React,{useRef,useState} from 'react';
import FacilityIcon from './FacilityIconV51.jsx';
import {SHOP_ITEMS,shopUsed,shopMaxBuy,shopBuyQuantity} from './games/star-breaker/core/economyV36.js';
import {BASIC,XP_TICKETS} from './games/star-breaker/core/growthV31.js';
import {shopText} from './ShopStringsV51.js';
import './ShopV51.css';

const icons={
 randomFollower:['fleet','#a0bfcb'],chosenFollower:['fleetPick','#8cb5c3'],
 xp1000:['exp','#a4cba9'],xp5000:['exp','#b6a1cd'],stone:['core','#b2a0ca'],
 fusionCore:['core','#a6c1b0'],expand:['chip','#caa186'],double:['chip','#a3bcb0'],
 triple:['chip','#b2a2c6'],points:['token','#9fc9cb'],relic:['ticket','#b6a3d2'],
 startGold:['coin','#d5ba88']
};
function Shop({locale='ko',p,now,onChange,askConfirm}){
 const [tab,setTab]=useState('전체'),[color,setColor]=useState('red'),[units,setUnits]=useState({}),[picked,setPicked]=useState('randomFollower'),[message,setMessage]=useState('');
 const latest=useRef(p),listRef=useRef(null);latest.current=p;
 const number=n=>n.toLocaleString(locale);
 const t=(key,values)=>shopText(key,locale,values);
 const amend=(id,count)=>setUnits(v=>({...v,[id]:count}));
 const visible=SHOP_ITEMS.filter(i=>tab==='전체'||i.category===tab);
 const item=visible.find(i=>i.id===picked)||visible[0];
 const formatName=product=>Object.hasOwn(XP_TICKETS,product.id)
   ?t('ticket',{xp:number(XP_TICKETS[product.id])}):translate(product.name,locale);
 const id=item.id,max=shopMaxBuy(p,id,now),qty=Math.min(units[id]||1,Math.max(max,1)),chosen=id==='chosenFollower';
 const name=formatName(item),expected=qty*item.price;
 const purchase=()=>{
  if(!max)return;
  const target=chosen?color:null;
  const label=chosen?name+' · '+translate(BASIC.find(v=>v.id===target)?.name||'',locale):name;
  askConfirm(t('title'),t('confirm',{item:label,n:number(qty),gold:number(expected)}),()=>{
   const current=latest.current,next=shopBuyQuantity(current,id,qty,target,Date.now());
   if(next.growth.coins!==current.growth.coins-expected){setMessage(t('failed'));return;}
   latest.current=next;onChange(next);setMessage(t('bought',{item:label,n:number(qty)}));amend(id,1);
  },t('buy'));
 };
 const pickCategory=n=>{setTab(n);setMessage('');if(listRef.current)listRef.current.scrollTop=0;};
 return <section className="sr52-shop">
  <nav className="sr52-shop-tabs" aria-label={t('categories')}>{['전체','부하','성장','전투'].map(n=><button className="sr52-shop-tab" key={n} type="button" aria-pressed={tab===n} onClick={()=>pickCategory(n)}>{n}</button>)}</nav>
  <div className="sr52-shop-list" ref={listRef} aria-label={t('products')}>
   {visible.map(product=>{
    const key=product.id,stock=p.growth.xpTickets?.[key]||0,active=key===id;
    const left=product.limit?Math.max(0,product.limit-shopUsed(p,key,now)):null;
    const [kind,paint]=icons[key]||['crate','#b5c4cd'];
    const description=Object.hasOwn(XP_TICKETS,key)?t('stock',{n:number(stock)})+' · '+t('stockHelp')
     :['expand','double','triple'].includes(key)?'보유 '+p.growth.areaInventory[key]+' · 격납고에서 장착'
     :key==='startGold'?'새 스테이지 시작 시 1개 자동 사용'
     :key==='stone'?t('stockParts',{n:number(p.growth.ascensionStones)})
     :key==='fusionCore'?t('stockParts',{n:number(p.growth.fusionCores)})
     :key==='chosenFollower'?t('pickFollower')
     :key==='randomFollower'?t('randomUnit'):null;
    return <button className="sr52-shop-row" key={key} type="button" data-shop-item={key} aria-pressed={active} style={{'--row-tone':paint}}
      onClick={()=>{setPicked(key);setMessage('');}}>
      <FacilityIcon kind={kind} color={paint} size={39}/>
      <span className="sr52-shop-name"><strong>{formatName(product)}</strong>{(description||left!==null)&&<small>{description||left+'/'+product.limit+'회 남음'}</small>}</span>
      <span className="sr52-shop-price"><FacilityIcon kind="coin" size={17}/><b>{number(product.price)}</b></span>
    </button>;
   })}
  </div>
  <div className="sr52-shop-tray">
   {chosen&&<label className="sr52-shop-choice"><span>{t('pickFollower')}</span><select aria-label="색상 선택" value={color} onChange={e=>setColor(e.target.value)}>{BASIC.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>}
   <div className="sr52-shop-count">
    <div className="sr52-shop-which"><strong>{name}</strong><small>{t('selectedQuantity')}</small></div>
    <div className="sr52-shop-quantity" role="group" aria-label={t('quantity',{n:number(qty)})}>
     <button className="sr52-shop-step" type="button" aria-label={t('minus')} disabled={qty<=1} onClick={()=>amend(id,qty-1)}>−</button>
     <output>{number(qty)}</output>
     <button className="sr52-shop-step" type="button" aria-label={t('plus')} disabled={qty>=max} onClick={()=>amend(id,qty+1)}>+</button>
    </div>
   </div>
   <div className="sr52-shop-footer">
    <div><small>{message||t('confirmationHint')}</small><b>{t('total',{gold:number(expected)})}</b></div>
    <button type="button" className="sr52-shop-buy" disabled={!max} onClick={purchase}>{t('buy')}</button>
   </div>
   <div className="sr52-shop-status" role="status">{message}</div>
  </div>
 </section>;
}
export default localized(Shop);
