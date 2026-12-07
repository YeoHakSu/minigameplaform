import React,{useState} from 'react';
import {BETA_WALLET_LIMIT,betaWallet} from './games/star-breaker/core/betaToolsV76.js';
import {LAB_TECHS,labTechLevel,readLabSchedule} from './games/star-breaker/core/labV50.js';
const labels={
 ko:['보유 골드','스타 크리스탈','장비 열쇠 조각','부하 호출 칩','부하 슬롯 1번 조각','부하 슬롯 2번 조각','전투 시작 추가 골드'],
 en:['Gold balance','Star Crystals','Gear key fragments','Follower call chips','Slot 1 fragments','Slot 2 fragments','Extra starting battle gold']
};
const ids=['coins','crystals','relicTickets','followerEggShards','slot1Shards','slot2Shards','startingGold'];
export default function BetaWalletV76({campaign,locale,onApply,onMaxResearch,onResetResearch}){
 const [changes,setChanges]=useState({}),[saved,setSaved]=useState(false);
 const values={...betaWallet(campaign),...changes};
 const edit=(id,value)=>{setSaved(false);setChanges(previous=>({...previous,[id]:value}));};
 const names=labels[locale]||labels.en;
 const researchMaxed=Boolean(onMaxResearch&&LAB_TECHS.every(tech=>labTechLevel(campaign,tech.id)>=tech.cap)&&!readLabSchedule(campaign).active);
 return <form className="sr76-beta-wallet" onSubmit={event=>{event.preventDefault();onApply(changes);setChanges({});setSaved(true);}}>
  <div className="sr76-beta-fields">{ids.map((id,index)=><label key={id}><span>{names[index]}</span>
   <input type="number" inputMode="numeric" min="0" max={id==='startingGold'?undefined:BETA_WALLET_LIMIT} step="1" required
    value={values[id]} onChange={event=>edit(id,event.target.value)}/>
  </label>)}
  <label><span>{locale==='ko'?'장비 뽑기 승급 단계':'Equipment draw promotion'}</span>
    <select className="sr78-promotion-select" value={values.partDrawPromotion} onChange={event=>edit("partDrawPromotion",event.target.value)}>
     {[0,1,2,3].map(rank=><option key={rank} value={rank}>{locale==='ko'?rank+'단계':'Rank '+rank}</option>)}
    </select>
  </label></div>
  <button type="submit">{locale==='ko'?'재화 적용':'Apply balances'}</button>
  {(onMaxResearch||onResetResearch)&&<div className="sr79-beta-research-actions">
   {onMaxResearch&&<button type="button" onClick={onMaxResearch} disabled={researchMaxed}>{researchMaxed?(locale==='ko'?'모든 연구 만렙 적용됨':'All research maxed'):(locale==='ko'?'모든 연구 만렙으로 설정':'Max out all research')}</button>}
   {onResetResearch&&<button type="button" className="sr79-beta-research-reset" onClick={onResetResearch}>{locale==='ko'?'모든 연구 초기화':'Reset all research'}</button>}
  </div>}
  {saved&&<small role="status">{locale==='ko'?'이 기기의 베타 저장에만 적용했습니다.':'Applied to this device’s beta save only.'}</small>}
 </form>;
}
