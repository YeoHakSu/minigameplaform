import React from 'react';
import {translate} from './i18n.jsx';
import {FOLLOWER_DRAW_COUNTS} from './games/star-breaker/core/growthV31.js';
import './FollowerBulkDrawV79.css';

const localeCopy={
 ko:['뽑기 횟수','{n}회','선택한 횟수까지 {n}개 부족','{n}개 획득'],
 en:['Draw quantity','{n} draws','{n} more needed','{n} obtained'],
 ja:['抽選回数','{n}回','選んだ回数まであと{n}個','{n}個獲得'],
 'zh-CN':['抽取次数','{n}次','还差{n}个','获得{n}个'],
 es:['Cantidad de tiradas','{n} tiradas','Faltan {n}','{n} obtenidos'],
 fr:['Nombre de tirages','{n} tirages','Il en manque {n}','{n} obtenus'],
 de:['Anzahl der Ziehungen','{n} Ziehungen','Noch {n} benötigt','{n} erhalten'],
 pt:['Número de sorteios','{n} sorteios','Faltam {n}','{n} obtidos'],
};
const label=(locale,index,value)=> (localeCopy[locale]||localeCopy.en)[index].replace('{n}',value?.toLocaleString(locale));
export function FollowerBulkControls({locale,balance,price,count,onCount,disabled}){
 const total=count*price;
 return <>
  <div className="sr79-draw-counts" role="group" aria-label={label(locale,0)}>
   {FOLLOWER_DRAW_COUNTS.map(n=><button key={n} type="button" aria-pressed={count===n} data-draw-count={n}
    disabled={disabled||balance<n*price} onClick={()=>onCount(n)}>{label(locale,1,n)}</button>)}
  </div>
  <progress aria-label={label(locale,0)} max={total} value={Math.min(total,balance)}/>
  <small>{balance>=total?translate('지금 뽑을 수 있습니다.',locale):label(locale,2,total-balance)} · {translate('일일 던전 보상',locale)}</small>
 </>;
}
export function FollowerBulkResult({ids,locale,renderItem}){
 if(!ids?.length)return null;
 const byType=new Map();
 for(const id of ids)byType.set(id,(byType.get(id)||0)+1);
 return <div className="sr57-slot-result sr79-bulk-result" role="status" data-bulk-result={ids.length}>
  <b>{label(locale,3,ids.length)}</b>
  <ul>{[...byType].map(([id,n])=><li key={id}>{renderItem(id)} <span>×{n}</span></li>)}</ul>
 </div>;
}
