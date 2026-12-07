import React,{useState} from 'react';
import {BETA_WALLET_LIMIT,betaWallet} from './games/star-breaker/core/betaToolsV76.js';
const labels={
 ko:['보유 골드','연구 포인트 (테스트 잔액)','스타 크리스탈','장비 열쇠 조각','부하 호출 칩','부하 슬롯 1번 조각','부하 슬롯 2번 조각','전투 시작 추가 골드'],
 en:['Gold balance','Research points (test balance)','Star Crystals','Gear key fragments','Follower call chips','Slot 1 fragments','Slot 2 fragments','Extra starting battle gold']
};
const ids=['coins','researchPoints','crystals','relicTickets','followerEggShards','slot1Shards','slot2Shards','startingGold'];
export default function BetaWalletV76({campaign,locale,onApply}){
 const [values,setValues]=useState(()=>betaWallet(campaign)),[saved,setSaved]=useState(false);
 const names=labels[locale]||labels.en;
 return <form className="sr76-beta-wallet" onSubmit={event=>{event.preventDefault();onApply(values);setSaved(true);}}>
  <div className="sr76-beta-fields">{ids.map((id,index)=><label key={id}><span>{names[index]}</span>
   <input type="number" inputMode="numeric" min="0" max={id==='startingGold'?10000:BETA_WALLET_LIMIT} step="1" required
    value={values[id]} onChange={event=>{setSaved(false);setValues({...values,[id]:event.target.value});}}/>
  </label>)}</div>
  <button type="submit">{locale==='ko'?'재화 적용':'Apply balances'}</button>
  {saved&&<small role="status">{locale==='ko'?'이 기기의 베타 저장에만 적용했습니다.':'Applied to this device’s beta save only.'}</small>}
 </form>;
}
