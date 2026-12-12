import {DrawTicketIcon,ticketName} from './DrawTicketV115.jsx';
import React,{useState} from 'react';
import {BETA_WALLET_LIMIT,betaWallet,betaSlotArea2,betaDrawPromotions} from './games/star-breaker/core/betaToolsV76.js';
import {LAB_TECHS,LAB_DISPLAY_TREES,OUTER_SLOT_RESEARCH,getLabTech,labTechLevel,readLabSchedule} from './games/star-breaker/core/labV50.js';
import {researchTechName} from './ResearchV36.jsx';

const labels={
 ko:['보유 골드','크리스탈','장비 열쇠 조각','부하 호출 칩','부하 슬롯 조각','전투 시작 추가 골드'],
 en:['Gold balance','Crystals','Gear key fragments','Follower call chips','Follower slot fragments','Extra starting battle gold']
};
const ids=['coins','crystals','relicTickets','followerEggShards','slotShards','startingGold'];
const limit=id=>id==='startingGold'?Number.MAX_SAFE_INTEGER:BETA_WALLET_LIMIT;

export default function BetaWalletV76({campaign,locale,onApply,onMaxFunds,onArea2,onPromotion,onMaxResearch,onResetResearch,onStepResearch}){
 const [draft,setDraft]=useState(null),[tab,setTab]=useState('wallet'),[opened,setOpened]=useState('combat');
 const values=betaWallet(campaign),promotions=betaDrawPromotions(campaign);
 const edit=(id,raw)=>{
  setDraft({id,raw});
  if(!/^\d+$/.test(raw))return;
  const n=Math.min(limit(id),Number(raw));
  if(Number.isSafeInteger(n)&&n!==values[id])onApply({[id]:n});
 };
 const names=labels[locale]||labels.en,ko=locale==='ko';
 const treeNames=ko?['전투','시작 강화','장비','스킬','부하','지원']:['Combat','Starting upgrades','Equipment','Skills','Followers','Support'];
 const tabNames=ko?['재화','연구','승급']:['Resources','Research','Promotion'];
 const researchMaxed=Boolean(onMaxResearch&&LAB_TECHS.every(t=>labTechLevel(campaign,t.id)>=t.cap)&&betaSlotArea2(campaign)&&!readLabSchedule(campaign).active);
 const walletMaxed=ids.every(id=>values[id]===limit(id));
 const outer=betaSlotArea2(campaign);
 const categoryIds=['wallet','research','promotion'];
 const tierName=n=>ko?n+'단계':'Rank '+n;
 return <div className="sr76-beta-wallet sr160-resource-settings">
  <nav className="sr32-subtabs sr160-beta-tabs" aria-label={ko?'설정 분류':'Settings categories'}>
   {categoryIds.map((id,i)=><button key={id} type="button" aria-pressed={id===tab}
     onClick={()=>{setDraft(null);setTab(id);}}>{tabNames[i]}</button>)}
  </nav>
  {tab==='wallet'&&<>
   <button className="sr160-beta-max" data-beta-max-wallet type="button" onClick={()=>{setDraft(null);onMaxFunds();}} disabled={!onMaxFunds||walletMaxed}>
    {walletMaxed?(ko?'모든 재화 최대치 적용됨':'All resources maxed'):(ko?'모든 재화 최대치로':'Max all resources')}
   </button>
   <div className="sr76-beta-fields">{ids.map((id,index)=>{const ticket=id==='followerEggShards'?'follower':id==='slotShards'?'slot':null;return <label key={id}><span>{ticket?<DrawTicketIcon kind={ticket} locale={locale} decorative/>:names[index]}</span>
    <input type="number" data-beta-wallet-id={id} aria-label={ticket?ticketName(ticket,locale):names[index]} inputMode="numeric" min="0" max={limit(id)} step="1" required
     value={draft?.id===id?draft.raw:values[id]} onBlur={()=>setDraft(null)} onChange={event=>edit(id,event.target.value)} onKeyDown={event=>{if(event.key==='Enter')event.currentTarget.blur();}}/>
   </label>;})}</div>
   {onArea2&&<div className="sr160-beta-toggle"><span>{ko?'2번 영역':'Area 2'}</span>
    <button type="button" role="switch" data-beta-area2 aria-checked={outer} aria-label={ko?'2번 영역':'Area 2'} onClick={()=>onArea2(!outer)}>{outer?'ON':'OFF'}</button>
   </div>}
  </>}
  {tab==='promotion'&&onPromotion&&<>
   <button type="button" className="sr160-beta-max" data-beta-max-promotion onClick={()=>onPromotion({equipment:3,slots:2})} disabled={promotions.equipment===3&&promotions.slots===2}>{ko?'모든 뽑기 승급 최대치로':'Max all draw promotions'}</button>
   <div className="sr76-beta-fields">{[['equipment',3,ko?'장비 뽑기 승급':'Equipment draw promotion'],['slots',2,ko?'부하 슬롯 뽑기 승급':'Follower-slot draw promotion']].map(([id,max,label])=><label key={id}><span>{label}</span>
    <select data-beta-promotion={id} className="sr78-promotion-select" value={promotions[id]} onChange={event=>onPromotion({[id]:Number(event.target.value)})}>
     {Array.from({length:max+1},(_,n)=><option key={n} value={n}>{tierName(n)}</option>)}
    </select></label>)}</div>
  </>}
  {tab==='research'&&<>
   <div className="sr79-beta-research-actions">
    {onMaxResearch&&<button type="button" onClick={onMaxResearch} disabled={researchMaxed}>{researchMaxed?(ko?'모든 연구 만렙 적용됨':'All research maxed'):(ko?'모든 연구 만렙으로 설정':'Max out all research')}</button>}
    {onResetResearch&&<button type="button" className="sr79-beta-research-reset" onClick={onResetResearch}>{ko?'모든 연구 초기화':'Reset all research'}</button>}
   </div>
   {onStepResearch&&<div id="sr113-beta-research-list">{LAB_DISPLAY_TREES.map((tree,index)=><section key={tree.id}>
    <button type="button" className="sr160-beta-research-category" aria-expanded={opened===tree.id} onClick={()=>setOpened(v=>v===tree.id?'':tree.id)}>{treeNames[index]} <span aria-hidden="true">{opened===tree.id?'▾':'›'}</span></button>
    {opened===tree.id&&[...tree.rows.flat(),...(tree.id==='followers'?[OUTER_SLOT_RESEARCH]:[])].map(id=>{
     const tech=getLabTech(id),name=researchTechName(tech,locale),level=Math.min(tech.cap,id===OUTER_SLOT_RESEARCH?Number(outer):labTechLevel(campaign,id));
     return <div key={id} className="sr113-beta-research-row" data-beta-research={id}>
      <span>{name}</span><div className="sr113-beta-stepper">
       <button type="button" disabled={level<=0} onClick={()=>onStepResearch(id,-1)} aria-label={ko?name+' 레벨 낮추기':'Decrease '+name}>‹</button>
       <output aria-label={ko?name+' 레벨':name+' level'}>Lv. {level}</output>
       <button type="button" disabled={level>=tech.cap} onClick={()=>onStepResearch(id,1)} aria-label={ko?name+' 레벨 올리기':'Increase '+name}>›</button>
      </div></div>;
    })}
   </section>)}</div>}
  </>}
 </div>;
}
