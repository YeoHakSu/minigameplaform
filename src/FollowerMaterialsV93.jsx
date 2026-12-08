import React,{useState} from 'react';
import {translate} from './i18n.jsx';
import {FOLLOWER_BY_ID,MAX_FOLLOWER_RANK,AREA_FOLLOWER_UPGRADE_COST} from './games/star-breaker/core/growthV31.js';
import {materialAllocation} from './followerHangarV93.js';

export default function FollowerMaterials({growth,type,locale,disabled,icon,onInvest,confirmation,area:onlyArea=null}){
 const [values,setValues]=useState(['','']);
 const ko=locale==='ko',n=value=>value.toLocaleString(locale);
 const name=translate(FOLLOWER_BY_ID[type].name,locale),available=materialAllocation(growth,type,0).available;
 return <div className="sr93-follower-materials" data-follower-materials={type}>
  <header>{icon}<div><strong>{name}</strong><small>{ko?'공용 재료':'Shared materials'} <b>{n(available)}</b></small></div></header>
  {(onlyArea===null?[0,1]:[onlyArea]).map(area=>{
   const progress=materialAllocation(growth,type,area),max=progress.rank>=MAX_FOLLOWER_RANK;
   const quantity=Math.min(progress.amount,Number(values[area]||1));
   const title=ko?(area+1)+'번 영역 · '+name:'Area '+(area+1)+' · '+name;
   return <section key={area} data-material-area={area+1}>
    <div className="sr93-material-caption"><strong>{title}</strong><small>{max?(ko?'최대 승급':'Max rank'):(ko?'승급 ':'Rank ')+progress.rank+' · '+progress.progress+'/'+AREA_FOLLOWER_UPGRADE_COST}</small></div>
    {!max&&<progress value={progress.progress} max={AREA_FOLLOWER_UPGRADE_COST} aria-label={title}/>}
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
