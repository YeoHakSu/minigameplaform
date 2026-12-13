import {dungeonResearchDurationOrderCopy} from './researchDurationOrderCopy.js';
import {CurrencyIcon} from "./CurrencyIconV121.jsx";
import {DrawTicketAmount,ticketKindForDungeon} from './DrawTicketV115.jsx';
import React,{useRef,useState} from 'react';
import {sweepCampaignDungeon} from './games/star-breaker/core/campaignV30.js';
import {applyDungeonResearchCredit} from './games/star-breaker/core/labV50.js';
import {localized} from './i18n.jsx';
import {
  DUNGEONS,DUNGEON_DAILY_LIMIT,dungeonId,dungeonInfo,
  dungeonTierOptions,
} from './games/star-breaker/core/growthV31.js';
import {DungeonEmblem,DungeonRewardList} from './DungeonThemeV51.jsx';
import {betaDungeonsOpen,canChallengeDungeon,dungeonClearRecorded,dungeonPickerV97,stepDungeonTier} from './games/star-breaker/core/betaDungeonV97.js';
import {combatDungeonMission} from './games/star-breaker/core/dungeonCombatV64.js';
import {dungeonCombatText} from './dungeonCombatCopyV64.js';

const dungeonUi={
  ko:['열기','이전 단계','다음 단계'],
  en:['Open','Previous tier','Next tier'],
  ja:['開く','前の段階','次の段階'],
  'zh-CN':['打开','上一阶','下一阶'],
  es:['Abrir','Nivel anterior','Nivel siguiente'],
  fr:['Ouvrir','Palier précédent','Palier suivant'],
  de:['Öffnen','Vorherige Stufe','Nächste Stufe'],
  pt:['Abrir','Nível anterior','Próximo nível'],
};
const ui=(locale,index)=>(dungeonUi[locale]||dungeonUi.en)[index];
const namesOfTiers={ko:'{n}단계',en:'Stage {n}',ja:'ステージ {n}','zh-CN':'第 {n} 阶段',es:'Nivel {n}',fr:'Palier {n}',de:'Stufe {n}',pt:'Nível {n}'};
const sweepId=()=>globalThis.crypto?.randomUUID?.()||'sweep-'+Date.now()+'-'+Math.random();

function DungeonDetail({index,value,onChange,onTrial,now,btn,disabled=false,locale,askConfirm,onBetaDungeonReset,initialTier}){
  const [selectedStage,setSelectedStage]=useState(initialTier??null);
  const [notice,setNotice]=useState(null);
  const researchRule=useRef(null);
  const dungeon=DUNGEONS[index];
  const {highest,max,remain}=dungeonPickerV97(value,index,now);
  const beta=betaDungeonsOpen(value);
  const tier=Math.min(max,selectedStage??highest);
  const info=dungeonInfo(dungeonId(tier,index));
  function moveTier(delta){
    const next=stepDungeonTier(tier,delta);
    if(next!==tier){setSelectedStage(next===highest?null:next);setNotice(null);}
  }
  const mission=combatDungeonMission(info);
  const cleared=dungeonClearRecorded(value,info.id,now);
  const allowed=!disabled&&canChallengeDungeon(value,info.id,now);
  const canSweep=allowed&&canChallengeDungeon(value,info.id,now,true);
  function sweep(){
    if(!canSweep||remain<1)return;
    const r=sweepCampaignDungeon(value,info.id,sweepId(),now);
    if(r.awarded)onChange(applyDungeonResearchCredit(r.campaign,now));
    setNotice({id:info.id,count:r.awarded?1:0,actual:r.reward});
  }
  const clearedSweeps=notice?.id===info.id?notice:null;
  return <article className="sr50-dungeon-card sr66-dungeon-detail" data-dungeon-kind={dungeon.legacyKind} aria-labelledby="sr66-dungeon-title">
      <header>
        <div className="sr51-dungeon-card-name"><strong id="sr66-dungeon-title">{dungeon.name}</strong></div>
        <div className="sr76-dungeon-count"><b className="sr51-dungeon-attempts">{remain}/{DUNGEON_DAILY_LIMIT}회{remain>0?' 남음':''}</b>
          {onBetaDungeonReset&&<button className="sr76-dungeon-reset" type="button" disabled={disabled}
             onClick={()=>askConfirm?.('베타 도전권 초기화','이 테스트에서 현재 열려 있는 던전의 도전권을 각각 2회로 되돌립니다. 일반 저장과 기존 클리어 기록은 변경되지 않습니다.',onBetaDungeonReset,'2회로 초기화')}>베타 도전권 초기화</button>}
        </div>
      </header>
      <div className="sr124-dungeon-hero" aria-hidden="true"><DungeonEmblem kind={dungeon.legacyKind} size={94}/></div>
      <div className="sr66-dungeon-tier-picker">
        <button type="button" aria-label={ui(locale,1)} disabled={tier<=1} onClick={()=>moveTier(-1)}><span aria-hidden="true">‹</span></button>
        <div role="status" aria-atomic="true"><b data-dungeon-stage-number><span className="sr96-visually-hidden">{(namesOfTiers[locale]??namesOfTiers.en).replace('{n}',tier)}</span><span className="sr101-dungeon-tier" aria-hidden="true">{tier.toLocaleString(locale)}</span></b><small>{cleared?'클리어 단계':beta?(locale==='ko'?'테스트 도전 단계':'Test challenge'):tier>highest?(locale==='ko'?'미해금 단계':'Locked stage'):'최고 도전 단계'}</small></div>
        <button type="button" aria-label={ui(locale,2)} disabled={tier>=max} onClick={()=>moveTier(1)}><span aria-hidden="true">›</span></button>
      </div>
      <div className="sr50-dungeon-tier sr66-dungeon-reward-box">
        <DungeonRewardList info={info} className="sr65-dungeon-preview"/>
        <small className="sr65-dungeon-mission">{dungeonCombatText(mission.mode,locale,{goal:mission.goal})} · {dungeonCombatText('limit',locale,{seconds:mission.limit})}</small>
        <small>{dungeonCombatText('unpaused',locale)}</small>
        {info.kind===1&&<>
          <button type="button" className="sr-dungeon-research-info" aria-haspopup="dialog" aria-label={dungeon.reward}
            onClick={()=>researchRule.current?.showModal()}>ⓘ</button>
          <dialog ref={researchRule} className="sr-dungeon-research-dialog" aria-labelledby="sr-dungeon-research-rule-title">
            <strong id="sr-dungeon-research-rule-title">{dungeon.reward}</strong>
            <p data-research-duration-order>{dungeonResearchDurationOrderCopy(locale)}</p>
            <form method="dialog"><button type="submit" autoFocus>닫기</button></form>
          </dialog>
        </>}
      </div>
      <div className="sr50-dungeon-actions sr77-dungeon-actions">
        <button type="button" className="sr85-dungeon-sweep" onClick={sweep} disabled={!canSweep}>소탕</button>
        <button type="button" className="sr77-dungeon-start" onClick={()=>onTrial(info.id)} disabled={!allowed}>도전 시작</button>
      </div>
      {clearedSweeps&&<div className="sr56-dungeon-notice" role="status">
        {clearedSweeps.count?<><small>소탕 {clearedSweeps.count}회 완료</small><DungeonRewardList info={info} count={clearedSweeps.count} actual={clearedSweeps.actual} className="sr65-dungeon-sweep"/></>:<small>소탕 불가</small>}
      </div>}
  </article>;
}
const DailyDungeonDetail=localized(DungeonDetail);
function DailyDungeons(props){
 const prior=dungeonInfo(props.initialDungeonId);
 const restoredIndex=prior&&!prior.retired?DUNGEONS.findIndex(d=>d.legacyKind===prior.kind):-1;
 const [chosen,setChosen]=useState(()=>Math.max(0,restoredIndex));
 return <section className="sr50-dungeons sr56-dungeons" aria-label="일일 던전">
  <div className="sr50-dungeons-intro">
   <small>실패 횟수 미차감 · 던전별 2회 · 클리어한 난이도 소탕</small>
  </div>
  <div className="sr66-dungeon-choices">
    {DUNGEONS.map((d,index)=>{
      if(d.retired)return null;
      const {highest,remain}=dungeonTierOptions(props.value.growth,index,props.now);
      const preview=dungeonInfo(dungeonId(highest,index));
      const mission=combatDungeonMission(preview), ticket=ticketKindForDungeon(d.legacyKind);
      return <button type="button" key={d.legacyKind} className="sr66-dungeon-choice" aria-pressed={chosen===index}
        data-dungeon-kind={d.legacyKind} data-exhausted={remain===0||undefined} onClick={()=>setChosen(index)}>
        <span className="sr124-dungeon-orb"><DungeonEmblem kind={d.legacyKind} size={40}/></span>
        <span className="sr66-dungeon-summary">
          <strong>{d.name}</strong>
          <small className="sr66-dungeon-row-condition">{dungeonCombatText(mission.mode,props.locale,{goal:mission.goal})}</small>
          <small className="sr66-dungeon-row-reward">{ticket?<DrawTicketAmount kind={ticket} locale={props.locale} amount={d.legacyKind===2?preview.slot1Amount+preview.slot2Amount:preview.amount}/>:d.legacyKind===0?<><CurrencyIcon kind="gold"/> {d.reward}</>:d.reward}</small>
        </span>
        <b className="sr66-dungeon-left" data-exhausted={remain===0||undefined}>{remain===0&&<span className="sr-dungeon-done-check" aria-hidden="true">✓</span>}{remain}/{DUNGEON_DAILY_LIMIT}회{remain>0?' 남음':''}</b>
      </button>;
    })}
  </div>
  <section className="sr66-dungeon-detail-region">
    <DailyDungeonDetail key={chosen} {...props} index={chosen} initialTier={chosen===restoredIndex?prior.difficulty:undefined}/>
  </section>
 </section>;
}
export default localized(DailyDungeons);
