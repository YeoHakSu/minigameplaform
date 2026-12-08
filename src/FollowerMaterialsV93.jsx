import React,{useState} from 'react';
import {translate} from './i18n.jsx';
import {BASIC,FOLLOWER_BY_ID,MAX_FOLLOWER_RANK,FOLLOWER_EXCHANGE_COST} from './games/star-breaker/core/growthV31.js';
import {materialAllocation} from './followerHangarV93.js';

export default function FollowerMaterials({growth,type,locale,disabled,icon,onInvest,confirmation,exchange,area:onlyArea=null}){
 const [values,setValues]=useState(['','']);
 const ko=locale==='ko',n=value=>value.toLocaleString(locale);
 const name=translate(FOLLOWER_BY_ID[type].name,locale),available=materialAllocation(growth,type,0).available;
 return <div className="sr93-follower-materials" data-follower-materials={type}>
  <header>{icon}<div><strong>{name}</strong><small>{ko?'공용 재료':'Shared materials'} <b>{n(available)}</b></small></div></header>
  {exchange&&<section className="sr97-material-exchange" aria-label={ko?'공용 재료 교환':'Exchange shared materials'}>
   <div className="sr93-material-caption"><strong>{ko?'공용 재료 교환':'Exchange materials'}</strong><small>{ko?'같은 재료 2기 → 다른 재료 1기':'2 of this type → 1 of another'}</small></div>
   <div className="sr94-shared-materials sr97-exchange-items">
    {BASIC.filter(target=>target.id!==type).map(target=><button type="button" key={target.id} data-exchange-target={target.id} disabled={disabled||available<FOLLOWER_EXCHANGE_COST} aria-pressed={exchange.pending?.to===target.id} onClick={()=>exchange.onChoose(type,target.id)}>
     {exchange.renderIcon(target.id)}<small>{translate(target.name,locale)}</small>
    </button>)}
   </div>
   {available<FOLLOWER_EXCHANGE_COST&&<small>{ko?'교환 가능한 여분 재료가 2기 필요합니다.':'Two eligible spare materials are required.'}</small>}
   {exchange.pending?.from===type&&<div className="sr94-material-confirm" role="group" aria-label={ko?'재료 교환 확인':'Confirm material exchange'}>
    <span>{name} ×2 → {translate(FOLLOWER_BY_ID[exchange.pending.to].name,locale)} ×1</span>
    <button type="button" onClick={exchange.onCancel}>{ko?'취소':'Cancel'}</button>
    <button type="button" data-confirm-follower-exchange disabled={disabled||available<FOLLOWER_EXCHANGE_COST} onClick={exchange.onConfirm}>{ko?'교환':'Exchange'}</button>
   </div>}
  </section>}
  {(onlyArea===null?[0,1]:[onlyArea]).map(area=>{
   const progress=materialAllocation(growth,type,area),max=progress.rank>=MAX_FOLLOWER_RANK;
   const quantity=Math.min(progress.amount,Number(values[area]||1));
   const title=ko?(area+1)+'번 영역 · '+name:'Area '+(area+1)+' · '+name;
   return <section key={area} data-material-area={area+1}>
    <div className="sr93-material-caption"><strong>{title}</strong><small>{max?(ko?'최대 승급':'Max rank'):(ko?'승급 ':'Rank ')+progress.rank+' · '+progress.progress+'/'+progress.cost}</small></div>
    {!max&&<progress value={progress.progress} max={progress.cost} aria-label={title}/>}
    {!max&&<div className="sr93-material-controls">
     <input type="number" inputMode="numeric" min="1" max={Math.max(1,progress.amount)} value={values[area]} placeholder="1" aria-label={ko?'사용할 재료 수':'Material quantity'} disabled={disabled||!progress.amount}
      onChange={e=>{const value=e.target.value;setValues(v=>v.map((old,i)=>area===i?value:old));}}/>
     <button type="button" disabled={disabled||!progress.amount} onClick={()=>setValues(v=>v.map((old,i)=>area===i?String(progress.amount):old))}>{ko?'최대':'Max'}</button>
     <button type="button" data-invest-materials={area+1} disabled={disabled||!Number.isSafeInteger(quantity)||quantity<1} onClick={()=>{onInvest(type,area,quantity);setValues(v=>v.map((old,i)=>area===i?'':old));}}>{ko?'넣기':'Add'}</button>
    </div>}
    {confirmation?.(area)}
   </section>;
  })}
 </div>;
}
