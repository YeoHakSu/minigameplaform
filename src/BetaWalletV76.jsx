import React,{useState} from 'react';
import {BETA_WALLET_LIMIT,betaWallet} from './games/star-breaker/core/betaToolsV76.js';
import {LAB_TECHS,labTechLevel,readLabSchedule} from './games/star-breaker/core/labV50.js';
const labels={
 ko:['보유 골드','스타 크리스탈','장비 열쇠 조각','부하 호출 칩','부하 슬롯 1번 조각','부하 슬롯 2번 조각','전투 시작 추가 골드'],
 en:['Gold balance','Star Crystals','Gear key fragments','Follower call chips','Slot 1 fragments','Slot 2 fragments','Extra starting battle gold']
};
const ids=['coins','crystals','relicTickets','followerEggShards','slot1Shards','slot2Shards','startingGold'];
export default function BetaWalletV76({campaign,locale,onApply,onMaxResearch,onResetResearch}){
 const [draft,setDraft]=useState(null);
 const values=betaWallet(campaign);
 const limit=id=>id==='startingGold'?Number.MAX_SAFE_INTEGER:BETA_WALLET_LIMIT;
 const edit=(id,raw)=>{
  setDraft({id,raw});
  if(!/^\d+$/.test(raw))return;
  const parsed=Number(raw),n=Math.min(limit(id),parsed);
  if(Number.isSafeInteger(n)&&n!==values[id])onApply({[id]:n});
 };
 const names=labels[locale]||labels.en;
 const researchMaxed=Boolean(onMaxResearch&&LAB_TECHS.every(tech=>labTechLevel(campaign,tech.id)>=tech.cap)&&!readLabSchedule(campaign).active);
 return <div className="sr76-beta-wallet">
  <div className="sr76-beta-fields">{ids.map((id,index)=><label key={id}><span>{names[index]}</span>
   <input type="number" inputMode="numeric" min="0" max={id==='startingGold'?undefined:BETA_WALLET_LIMIT} step="1" required
    value={draft?.id===id?draft.raw:values[id]} onBlur={()=>setDraft(null)} onChange={event=>edit(id,event.target.value)} onKeyDown={event=>{if(event.key==='Enter')event.currentTarget.blur();}}/>
  </label>)}
  <label><span>{locale==='ko'?'장비 뽑기 승급 단계':'Equipment draw promotion'}</span>
    <select className="sr78-promotion-select" value={values.partDrawPromotion} onChange={event=>onApply({partDrawPromotion:Number(event.target.value)})}>
     {[0,1,2,3].map(rank=><option key={rank} value={rank}>{locale==='ko'?rank+'단계':'Rank '+rank}</option>)}
    </select>
  </label></div>
  {(onMaxResearch||onResetResearch)&&<div className="sr79-beta-research-actions">
   {onMaxResearch&&<button type="button" onClick={onMaxResearch} disabled={researchMaxed}>{researchMaxed?(locale==='ko'?'모든 연구 만렙 적용됨':'All research maxed'):(locale==='ko'?'모든 연구 만렙으로 설정':'Max out all research')}</button>}
   {onResetResearch&&<button type="button" className="sr79-beta-research-reset" onClick={onResetResearch}>{locale==='ko'?'모든 연구 초기화':'Reset all research'}</button>}
  </div>}
 </div>;
}
