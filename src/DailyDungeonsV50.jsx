import React,{useState} from 'react';
import {applyDungeonResearchCredit} from './games/star-breaker/core/labV50.js';
import {localized} from './i18n.jsx';
import {
  DUNGEONS,DUNGEON_DAILY_LIMIT,dungeonId,dungeonInfo,
  dungeonTierOptions,dungeonAllowed,rewardDungeon,SLOT2_DUNGEON_TIER,
} from './games/star-breaker/core/growthV31.js';
import {DungeonEmblem,DungeonRewardList} from './DungeonThemeV51.jsx';
import {dungeonRewardUsage} from './dungeonRewardV65.js';
import {combatDungeonMission} from './games/star-breaker/core/dungeonCombatV64.js';
import {dungeonCombatText} from './dungeonCombatCopyV64.js';

const dungeonUi={
  ko:['열기','이전 단계','다음 단계','부하 슬롯 조각'],
  en:['Open','Previous tier','Next tier','Ally slot fragments'],
  ja:['開く','前の段階','次の段階','部下スロットのかけら'],
  'zh-CN':['打开','上一阶','下一阶','部下槽位碎片'],
  es:['Abrir','Nivel anterior','Nivel siguiente','Fragmentos de ranura'],
  fr:['Ouvrir','Palier précédent','Palier suivant','Fragments d’emplacement'],
  de:['Öffnen','Vorherige Stufe','Nächste Stufe','Slotfragmente'],
  pt:['Abrir','Nível anterior','Próximo nível','Fragmentos de espaço'],
};
const ui=(locale,index)=>(dungeonUi[locale]||dungeonUi.en)[index];
const sweepId=()=>globalThis.crypto?.randomUUID?.()||'sweep-'+Date.now()+'-'+Math.random();

function DungeonDetail({index,value,onChange,onTrial,now,btn,disabled=false,locale,askConfirm,onBetaDungeonReset}){
  const [selectedStage,setSelectedStage]=useState(null);
  const [notice,setNotice]=useState(null);
  const dungeon=DUNGEONS[index];
  const {highest,remain}=dungeonTierOptions(value.growth,index,now);
  const tier=Math.min(highest,selectedStage??highest);
  const info=dungeonInfo(dungeonId(tier,index));
  function moveTier(delta){
    const next=Math.max(1,Math.min(highest,tier+delta));
    if(next!==tier){setSelectedStage(next===highest?null:next);setNotice(null);}
  }
  const mission=combatDungeonMission(info);
  const unlocking=info.kind===2&&!value.growth.slotOuterUnlocked;
  const allowed=!disabled&&dungeonAllowed(value.growth,info.id,now);
  const canSweep=allowed&&dungeonAllowed(value.growth,info.id,now,true);
  function sweep(count){
    if(!canSweep||remain<count)return;
    let growth=value.growth, done=0;
    const actual={amount:0,bonusCoins:0,slot1Amount:0,slot2Amount:0};
    for(let i=0;i<count;i++){
      const r=rewardDungeon(growth,info.id,sweepId(),now,true);
      if(!r.awarded)break;
      growth=r.growth;done++;
      for(const k of Object.keys(actual))actual[k]+=r.reward?.[k]??0;
    }
    if(done)onChange(applyDungeonResearchCredit({...value,growth},now));
    setNotice({id:info.id,count:done,actual});
  }
  const clearedSweeps=notice?.id===info.id?notice:null;
  return <article className="sr50-dungeon-card sr66-dungeon-detail" data-dungeon-kind={dungeon.legacyKind} aria-labelledby="sr66-dungeon-title">
      <header>
        <div className="sr51-dungeon-card-name"><DungeonEmblem kind={dungeon.legacyKind} size={33}/><strong id="sr66-dungeon-title">{dungeon.name}</strong></div>
        <div className="sr76-dungeon-count"><b className="sr51-dungeon-attempts">{remain}/{DUNGEON_DAILY_LIMIT}회 남음</b>
          {onBetaDungeonReset&&<button className="sr76-dungeon-reset" type="button" disabled={disabled}
             onClick={()=>askConfirm?.('베타 도전권 초기화','별도 베타 저장에서만 던전 5곳의 도전권을 각각 2회로 되돌립니다. 일반 저장과 기존 클리어 기록은 변경되지 않습니다.',onBetaDungeonReset,'2회로 초기화')}>베타 도전권 초기화</button>}
        </div>
      </header>
      <div className="sr66-dungeon-tier-picker">
        <button type="button" aria-label={ui(locale,1)} onClick={()=>moveTier(-1)} disabled={tier<=1}><span aria-hidden="true">‹</span></button>
        <div role="status" aria-atomic="true"><b>{tier}단계</b><small>{tier<highest?'클리어 단계':'최고 도전 단계'}</small></div>
        <button type="button" aria-label={ui(locale,2)} onClick={()=>moveTier(1)} disabled={tier>=highest}><span aria-hidden="true">›</span></button>
      </div>
      <div className="sr50-dungeon-tier sr66-dungeon-reward-box">
        <DungeonRewardList info={info} className="sr65-dungeon-preview"/>
        <small className="sr65-dungeon-mission">{dungeonCombatText(mission.mode,locale,{goal:mission.goal})} · {dungeonCombatText('limit',locale,{seconds:mission.limit})}</small>
      </div>
      <div className="sr50-dungeon-actions sr77-dungeon-actions">
        <button type="button" className="sr77-dungeon-start" onClick={()=>onTrial(info.id)} disabled={!allowed}>도전 시작</button>
        <div className="sr77-dungeon-sweeps">
          <button type="button" onClick={()=>sweep(1)} disabled={!canSweep}>1회 소탕</button>
          <button type="button" onClick={()=>sweep(2)} disabled={!canSweep||remain<2}>2회 소탕</button>
        </div>
      </div>
      <div className="sr56-dungeon-notice" role="status">
        {clearedSweeps?
          (clearedSweeps.count?<><small>소탕 {clearedSweeps.count}회 완료</small><DungeonRewardList info={info} count={clearedSweeps.count} actual={clearedSweeps.actual} className="sr65-dungeon-sweep"/></>:<small>소탕 불가</small>):
          <small>{unlocking?SLOT2_DUNGEON_TIER+'단계 첫 클리어: 2번 영역과 기본 슬롯 해금':dungeonRewardUsage[info.kind]}</small>}
      </div>
  </article>;
}
const DailyDungeonDetail=localized(DungeonDetail);
function DailyDungeons(props){
 const [chosen,setChosen]=useState(0);
 return <section className="sr50-dungeons sr56-dungeons" aria-label="일일 던전">
  <div className="sr50-dungeons-intro">
   <strong>일일 던전 · KST 자정 초기화</strong>
   <small>실패 횟수 미차감 · 던전별 2회 · 클리어한 난이도 소탕</small>
   <small>{dungeonCombatText('unpaused',props.locale)}</small>
  </div>
  <section className="sr66-dungeon-detail-region">
    <DailyDungeonDetail key={chosen} {...props} index={chosen}/>
  </section>
  <div className="sr66-dungeon-choices">
    {DUNGEONS.map((d,index)=>{
      const {highest,remain}=dungeonTierOptions(props.value.growth,index,props.now);
      const mission=combatDungeonMission(dungeonInfo(dungeonId(highest,index)));
      return <button type="button" key={d.legacyKind} className="sr66-dungeon-choice" aria-pressed={chosen===index}
        data-dungeon-kind={d.legacyKind} onClick={()=>setChosen(index)}>
        <DungeonEmblem kind={d.legacyKind} size={29}/>
        <span className="sr66-dungeon-summary">
          <strong>{d.name}</strong>
          <small className="sr66-dungeon-row-condition">{dungeonCombatText(mission.mode,props.locale,{goal:mission.goal})}</small>
          <small className="sr66-dungeon-row-reward">{d.legacyKind===2?ui(props.locale,3):d.reward}</small>
        </span>
        <b className="sr66-dungeon-left" data-exhausted={remain===0||undefined}>{remain}/{DUNGEON_DAILY_LIMIT}회 남음</b>
        <span className="sr66-dungeon-open">{ui(props.locale,0)}</span>
      </button>;
    })}
  </div>
 </section>;
}
export default localized(DailyDungeons);
