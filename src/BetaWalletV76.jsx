import {DrawTicketIcon,ticketName} from './DrawTicketV115.jsx';
import React,{useState} from 'react';
import {BETA_WALLET_LIMIT,betaWallet} from './games/star-breaker/core/betaToolsV76.js';
import {LAB_TECHS,LAB_TREE,getLabTech,labTechLevel,readLabSchedule} from './games/star-breaker/core/labV50.js';
import {researchTechName} from './ResearchV36.jsx';
const labels={
 ko:['보유 골드','스타 크리스탈','장비 열쇠 조각','부하 호출 칩','부하 슬롯 조각','전투 시작 추가 골드'],
 en:['Gold balance','Star Crystals','Gear key fragments','Follower call chips','Follower slot fragments','Extra starting battle gold']
};
const ids=['coins','crystals','relicTickets','followerEggShards','slotShards','startingGold'];
export default function BetaWalletV76({campaign,locale,onApply,onMaxResearch,onResetResearch,onStepResearch}){
 const [draft,setDraft]=useState(null);
 const [showResearch,setShowResearch]=useState(false);
 const values=betaWallet(campaign);
 const limit=id=>id==='startingGold'?Number.MAX_SAFE_INTEGER:BETA_WALLET_LIMIT;
 const edit=(id,raw)=>{
  setDraft({id,raw});
  if(!/^\d+$/.test(raw))return;
  const parsed=Number(raw),n=Math.min(limit(id),parsed);
  if(Number.isSafeInteger(n)&&n!==values[id])onApply({[id]:n});
 };
 const names=labels[locale]||labels.en;
 const ko=locale==='ko';
 const treeNames=ko?['전투','장비','스킬','지원']:['Combat','Equipment','Skills','Support'];
 const researchMaxed=Boolean(onMaxResearch&&LAB_TECHS.every(tech=>labTechLevel(campaign,tech.id)>=tech.cap)&&!readLabSchedule(campaign).active);
 return <div className="sr76-beta-wallet">
  <div className="sr76-beta-fields">{ids.map((id,index)=>{const ticket=id==='followerEggShards'?'follower':id==='slotShards'?'slot':null;return <label key={id}><span>{ticket?<DrawTicketIcon kind={ticket} locale={locale} decorative/>:names[index]}</span>
   <input type="number" aria-label={ticket?ticketName(ticket,locale):undefined} inputMode="numeric" min="0" max={id==='startingGold'?undefined:BETA_WALLET_LIMIT} step="1" required
    value={draft?.id===id?draft.raw:values[id]} onBlur={()=>setDraft(null)} onChange={event=>edit(id,event.target.value)} onKeyDown={event=>{if(event.key==='Enter')event.currentTarget.blur();}}/>
  </label>;})}
  <label><span>{locale==='ko'?'장비 뽑기 승급 단계':'Equipment draw promotion'}</span>
    <select className="sr78-promotion-select" value={values.partDrawPromotion} onChange={event=>onApply({partDrawPromotion:Number(event.target.value)})}>
     {[0,1,2,3].map(rank=><option key={rank} value={rank}>{locale==='ko'?rank+'단계':'Rank '+rank}</option>)}
    </select>
  </label></div>
  {(onMaxResearch||onResetResearch)&&<div className="sr79-beta-research-actions">
   {onMaxResearch&&<button type="button" onClick={onMaxResearch} disabled={researchMaxed}>{researchMaxed?(locale==='ko'?'모든 연구 만렙 적용됨':'All research maxed'):(locale==='ko'?'모든 연구 만렙으로 설정':'Max out all research')}</button>}
   {onResetResearch&&<button type="button" className="sr79-beta-research-reset" onClick={onResetResearch}>{locale==='ko'?'모든 연구 초기화':'Reset all research'}</button>}
  </div>}
  {onStepResearch&&<section className="sr113-beta-research">
   <button type="button" aria-expanded={showResearch} aria-controls="sr113-beta-research-list"
    onClick={()=>setShowResearch(v=>!v)}>{ko?'개별 연구 레벨':'Individual research levels'}</button>
   {showResearch&&<div id="sr113-beta-research-list">{LAB_TREE.map((tree,index)=><section key={tree.id}>
    <h3>{treeNames[index]}</h3>
    {tree.rows.flat().map(id=>{
     const tech=getLabTech(id),name=researchTechName(tech,locale),level=Math.min(tech.cap,labTechLevel(campaign,id));
     return <div key={id} className="sr113-beta-research-row" data-beta-research={id}>
      <span>{name}</span>
      <div className="sr113-beta-stepper">
       <button type="button" disabled={level<=0} onClick={()=>onStepResearch(id,-1)}
        aria-label={ko?name+' 레벨 낮추기':'Decrease '+name}>‹</button>
       <output aria-label={ko?name+' 레벨':name+' level'}>Lv. {level}</output>
       <button type="button" disabled={level>=tech.cap} onClick={()=>onStepResearch(id,1)}
        aria-label={ko?name+' 레벨 올리기':'Increase '+name}>›</button>
      </div>
     </div>;
    })}
   </section>)}</div>}
  </section>}
 </div>;
}
