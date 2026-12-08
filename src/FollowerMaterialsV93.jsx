import React from 'react';
import {translate} from './i18n.jsx';
import {BASIC,FOLLOWER_BY_ID,MAX_FOLLOWER_RANK,FOLLOWER_EXCHANGE_COST} from './games/star-breaker/core/growthV31.js';
import {materialAllocation} from './followerHangarV93.js';

export default function FollowerMaterials({growth,type,locale,disabled,icon,onInvest,exchange,area:onlyArea=null}){
 const ko=locale==='ko',n=value=>value.toLocaleString(locale);
 const name=translate(FOLLOWER_BY_ID[type].name,locale),available=materialAllocation(growth,type,0).available;
 return <div className="sr93-follower-materials" data-follower-materials={type}>
  <header>{icon}<div><strong>{name}</strong><small>{ko?<>{'재료 '}<b>{n(available)}</b>{'개'}</>:<>Materials: <b>{n(available)}</b></>}</small></div></header>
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
   const remaining=progress.cost-progress.progress,canUpgrade=!max&&remaining>0&&progress.available>=remaining;
   const title=ko?(area+1)+'번 영역 · '+name:'Area '+(area+1)+' · '+name;
   return <section key={area} data-material-area={area+1}>

    <div className="sr93-material-caption">
     <strong>{title}</strong>
     <small>{max?(ko?'최대 승급':'Max rank'):(ko?'승급 ':'Rank ')+progress.rank}</small>
    </div>
    {!max&&<div className="sr99-follower-upgrade">
     <small>{ko?'필요 재료 '+n(remaining)+'개':'Materials needed: '+n(remaining)}</small>
     <button type="button" data-invest-materials={area+1} disabled={disabled||!canUpgrade} onClick={()=>onInvest(type,area,remaining)}>
      {ko?'강화하기':'Upgrade'}
     </button>
     {!canUpgrade&&<small>{ko?'재료가 '+n(remaining-progress.available)+'개 부족합니다.':n(remaining-progress.available)+' more materials needed.'}</small>}
    </div>}
   </section>;
  })}
 </div>;
}
