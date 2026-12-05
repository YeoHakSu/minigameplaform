import React,{useRef} from 'react';
import {translate} from './i18n.jsx';
import {ASCEND_XP,XP_TICKETS} from './games/star-breaker/core/growthV31.js';
import {shopText} from './ShopStringsV51.js';
import FacilityIcon from './FacilityIconV51.jsx';
import './ShopV51.css';

export default function FollowerXpTickets({locale='ko',follower,name,stock,askConfirm,onSpend,disabled=false}) {
 const latest=useRef(onSpend);latest.current=onSpend;
 const number=n=>n.toLocaleString(locale),t=(key,values)=>shopText(key,locale,values);
 return <div className="sr51-xp-stock" data-follower-xp-tickets>
  <strong>{t('xpTitle')}</strong>
  {Object.entries(XP_TICKETS).map(([id,xp])=>{
   const apply=Math.min(xp,ASCEND_XP-follower.xp),count=stock[id]||0;
   return <div className="sr51-xp-stock-row" key={id} data-xp-ticket={id}>
    <span><FacilityIcon kind="exp" color="#a1bfeb" size={18}/> {number(xp)} EXP · {t('stock',{n:number(count)})}</span>
    <button type="button" disabled={disabled||!count||apply<=0}
     onClick={()=>askConfirm(t('use'),t('apply',{unit:translate(name,locale),xp:number(apply)}),()=>latest.current(follower.id,id,apply),t('use'))}>{t('useButton',{xp:number(apply)})}</button>
   </div>;
  })}
 </div>;
}
