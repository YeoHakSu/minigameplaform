import React,{useState} from 'react';
import {applyDungeonResearchCredit} from './games/star-breaker/core/labV50.js';
import {localized} from './i18n.jsx';
import {
  DUNGEONS,DUNGEON_DAILY_LIMIT,dungeonId,dungeonInfo,
  dungeonTierOptions,dungeonAllowed,rewardDungeon,
} from './games/star-breaker/core/growthV31.js';
import {DungeonEmblem} from './DungeonThemeV51.jsx';
import {combatDungeonMission} from './games/star-breaker/core/dungeonCombatV64.js';
import {dungeonCombatText} from './dungeonCombatCopyV64.js';

const sweepId=()=>globalThis.crypto?.randomUUID?.()||'sweep-'+Date.now()+'-'+Math.random();

function DungeonCard({index,value,onChange,onTrial,now,btn,disabled=false,locale}){
  const [selectedStage,setSelectedStage]=useState('');
  const [notice,setNotice]=useState('');
  const dungeon=DUNGEONS[index];
  const {highest,cleared,prior,remain}=dungeonTierOptions(value.growth,index,now);
  const chosen=prior.includes(selectedStage)?selectedStage:'';
  const info=dungeonInfo(dungeonId(chosen||highest,index));
  const mission=combatDungeonMission(info);
  const allowed=!disabled&&dungeonAllowed(value.growth,info.id,now);
  const canSweep=allowed&&dungeonAllowed(value.growth,info.id,now,true);
  function sweep(count){
    if(!canSweep||remain<count)return;
    let growth=value.growth, done=0, reward=0;
    for(let i=0;i<count;i++){
      const r=rewardDungeon(growth,info.id,sweepId(),now,true);
      if(!r.awarded)break;
      growth=r.growth;reward+=info.kind===2?r.tickets:info.amount;done++;
    }
    if(done)onChange(applyDungeonResearchCredit({...value,growth},now));
    setNotice(done?'소탕 '+done+'회 완료 · '+info.reward+(info.kind===1?' '+reward+'초':' ×'+reward):'소탕 불가');
  }
  return <article className="sr50-dungeon-card sr56-dungeon-card" data-dungeon-kind={dungeon.legacyKind}>
      <header>
        <div className="sr51-dungeon-card-name"><DungeonEmblem kind={dungeon.legacyKind} size={33}/><strong>{dungeon.name}</strong></div>
        <b className="sr51-dungeon-attempts">{remain}/{DUNGEON_DAILY_LIMIT}회 남음</b>
      </header>
      <div className="sr50-dungeon-tier">
        <div><b>{info.difficulty}단계</b><small>{chosen?'클리어 단계':'최고 도전 단계'}</small></div>
        {!!prior.length&&<select className="sr50-dungeon-select" aria-label="이전 클리어 단계"
          value={chosen} onChange={e=>{setSelectedStage(Number(e.target.value)||'');setNotice('');}}>
          <option value="">최고 단계</option>
          {prior.map(level=><option key={level} value={level}>{level}단계 ✓</option>)}
        </select>}
        <div className="sr56-dungeon-reward">
        <strong><DungeonEmblem kind={info.kind} reward size={21}/><span>{info.reward}</span><b>{info.kind===1?info.amount+'초':info.kind===4?'+'+info.amount:'×'+info.amount}</b></strong>
        <small>{dungeonCombatText(mission.mode,locale,{goal:mission.goal})} · {dungeonCombatText('limit',locale,{seconds:mission.limit})}</small>
        </div>
      </div>
      <div className="sr50-dungeon-actions">
        {btn('도전',()=>onTrial(info.id),!allowed)}
        {btn('1회 소탕',()=>sweep(1),!canSweep)}
        {btn('2회 소탕',()=>sweep(2),!canSweep||remain<2)}
      </div>
      <small className="sr56-dungeon-notice" role="status">{notice||({0:'장비에서 사용',1:'남은 시간은 다음 연구에 자동 적용',2:'격납고 → 부하 슬롯에서 사용',3:'상점·장비 승천에서 사용',4:'다음 일반 전투 시작 시 자동 적용'})[info.kind]}</small>
  </article>;
}
const DailyDungeonCard=localized(DungeonCard);
function DailyDungeons(props){
 return <section className="sr50-dungeons sr56-dungeons" aria-label="일일 던전">
  <div className="sr50-dungeons-intro">
   <strong>일일 던전 · KST 자정 초기화</strong>
   <small>실패 횟수 미차감 · 던전별 2회 · 클리어한 난이도 소탕</small>
   <small>{dungeonCombatText('unpaused',props.locale)}</small>
  </div>
  {DUNGEONS.map((d,index)=><DailyDungeonCard key={d.legacyKind} {...props} index={index}/>)}
 </section>;
}
export default localized(DailyDungeons);
