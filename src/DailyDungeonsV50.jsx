import React,{useId,useState} from 'react';
import {localized} from './i18n.jsx';
import {
  DUNGEONS,DUNGEON_DAILY_LIMIT,DUNGEON_MAX_LEVEL,dungeonId,dungeonInfo,
  dungeonTierOptions,dungeonAllowed,rewardDungeon,
} from './games/star-breaker/core/growthV31.js';
import {DungeonEmblem} from './DungeonThemeV51.jsx';

const sweepId=()=>globalThis.crypto?.randomUUID?.()||'sweep-'+Date.now()+'-'+Math.random();

function DailyDungeons({value,onChange,onTrial,now,btn,disabled=false}){
  const [index,setIndex]=useState(0);
  const [selectedStage,setSelectedStage]=useState('');
  const [notice,setNotice]=useState('');
  const panelId=useId();
  const dungeon=DUNGEONS[index];
  const {highest,cleared,prior,remain}=dungeonTierOptions(value.growth,index,now);
  const chosen=prior.includes(selectedStage)?selectedStage:'';
  const info=dungeonInfo(dungeonId(chosen||highest,index));
  const allowed=!disabled&&dungeonAllowed(value.growth,info.id,now);
  const canSweep=allowed&&dungeonAllowed(value.growth,info.id,now,true);
  function select(next){
    if(next===index)return;
    setIndex(next);setSelectedStage('');setNotice('');
  }
  function sweep(count){
    if(!canSweep||remain<count)return;
    let growth=value.growth, points=value.currency||0, done=0;
    for(let i=0;i<count;i++){
      const r=rewardDungeon(growth,info.id,sweepId(),now,true);
      if(!r.awarded)break;
      growth=r.growth;points+=r.points;done++;
    }
    if(done)onChange({...value,growth,currency:points});
    setNotice(done?'소탕 '+done+'회 완료 · '+info.reward+' ×'+info.amount*done:'소탕 불가');
  }
  return <section className="sr50-dungeons" aria-label="일일 던전">
    <div className="sr50-dungeons-intro">
      <strong>일일 던전 · KST 자정 초기화</strong>
      <small>실패 횟수 미차감 · 던전별 2회 · 클리어한 난이도 소탕</small>
    </div>
    <div className="sr54-dungeon-rows">
      {DUNGEONS.map((item,i)=><button
        type="button" className="sr54-dungeon-row" key={item.legacyKind} data-dungeon-kind={item.legacyKind}
        aria-pressed={index===i} aria-controls={panelId} onClick={()=>select(i)}
      >
        <DungeonEmblem kind={item.legacyKind} size={31}/>
        <strong>{item.name}</strong>
        <small>{item.reward}</small>
      </button>)}
    </div>
    <article id={panelId} className="sr50-dungeon-card sr54-dungeon-detail" data-dungeon-kind={dungeon.legacyKind}>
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
      </div>
      <small>{dungeon.desc}</small>
      <div className="sr50-dungeon-reward">
        <strong><DungeonEmblem kind={info.kind} reward size={21}/><span>{info.reward}</span><b>×{info.amount}</b></strong>
        <small>{info.goal?'목표 '+info.goal:'제한 '+info.time+'초'}</small>
      </div>
      <small className="sr50-dungeon-progress">최고 기록 {cleared}/{DUNGEON_MAX_LEVEL}단계</small>
      <div className="sr50-dungeon-actions">
        {btn('도전',()=>onTrial(info.id),!allowed)}
        {btn('1회 소탕',()=>sweep(1),!canSweep)}
        {btn('2회 소탕',()=>sweep(2),!canSweep||remain<2)}
      </div>
      {notice&&<strong role="status">{notice}</strong>}
    </article>
  </section>;
}
export default localized(DailyDungeons);
