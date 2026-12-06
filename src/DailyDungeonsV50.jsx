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

const sweepId=()=>globalThis.crypto?.randomUUID?.()||'sweep-'+Date.now()+'-'+Math.random();

function DungeonCard({index,value,onChange,onTrial,now,btn,disabled=false,locale}){
  const [selectedStage,setSelectedStage]=useState('');
  const [notice,setNotice]=useState(null);
  const dungeon=DUNGEONS[index];
  const {highest,cleared,prior,remain}=dungeonTierOptions(value.growth,index,now);
  const chosen=prior.includes(selectedStage)?selectedStage:'';
  const info=dungeonInfo(dungeonId(chosen||highest,index));
  const mission=combatDungeonMission(info);
  const focus=value.growth.slotRewardFocus;
  const remainder=value.growth.slotFocusRemainder||0;
  const preview=focus==='outer'&&info.slot2Amount>0
    ?{...info,focusSlot2Amount:info.slot2Amount+Math.floor((info.slot1Amount+remainder)/3)}
    :info;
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
    setNotice({id:info.id,focus,count:done,actual});
  }
  const clearedSweeps=notice?.id===info.id?notice:null;
  return <article className="sr50-dungeon-card sr56-dungeon-card" data-dungeon-kind={dungeon.legacyKind}>
      <header>
        <div className="sr51-dungeon-card-name"><DungeonEmblem kind={dungeon.legacyKind} size={33}/><strong>{dungeon.name}</strong></div>
        <b className="sr51-dungeon-attempts">{remain}/{DUNGEON_DAILY_LIMIT}회 남음</b>
      </header>
      <div className="sr50-dungeon-tier">
        <div><b>{info.difficulty}단계</b><small>{chosen?'클리어 단계':'최고 도전 단계'}</small></div>
        {!!prior.length&&<select className="sr50-dungeon-select" aria-label="이전 클리어 단계"
          value={chosen} onChange={e=>{setSelectedStage(Number(e.target.value)||'');setNotice(null);}}>
          <option value="">최고 단계</option>
          {prior.map(level=><option key={level} value={level}>{level}단계 ✓</option>)}
        </select>}
        <DungeonRewardList info={preview} focus={focus} className="sr65-dungeon-preview"/>
        <small className="sr65-dungeon-mission">{dungeonCombatText(mission.mode,locale,{goal:mission.goal})} · {dungeonCombatText('limit',locale,{seconds:mission.limit})}</small>
      </div>
      <div className="sr50-dungeon-actions">
        {btn('도전',()=>onTrial(info.id),!allowed)}
        {btn('1회 소탕',()=>sweep(1),!canSweep)}
        {btn('2회 소탕',()=>sweep(2),!canSweep||remain<2)}
      </div>
      <div className="sr56-dungeon-notice" role="status">
        {clearedSweeps?
          (clearedSweeps.count?<><small>소탕 {clearedSweeps.count}회 완료</small><DungeonRewardList info={info} focus={clearedSweeps.focus} count={clearedSweeps.count} actual={clearedSweeps.actual} className="sr65-dungeon-sweep"/></>:<small>소탕 불가</small>):
          <small>{unlocking?SLOT2_DUNGEON_TIER+'단계 첫 클리어: 2번 영역과 기본 슬롯 해금':dungeonRewardUsage[info.kind]}</small>}
      </div>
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
  {props.value.growth.slotOuterUnlocked&&
    <fieldset className="sr65-dungeon-focus" data-dungeon-kind="2">
      <legend>부하 슬롯 던전 보상</legend>
      <label><input type="radio" name="sr65-slot-focus" value="both" disabled={props.disabled} checked={props.value.growth.slotRewardFocus!=='outer'}
        onChange={()=>props.onChange({...props.value,growth:{...props.value.growth,slotRewardFocus:'both'}})}/>1·2번 조각 함께</label>
      <label><input type="radio" name="sr65-slot-focus" value="outer" disabled={props.disabled} checked={props.value.growth.slotRewardFocus==='outer'}
        onChange={()=>props.onChange({...props.value,growth:{...props.value.growth,slotRewardFocus:'outer'}})}/>2번 조각에 집중</label>
      <small>2번 조각이 나오는 단계에만 적용 · 1번 조각 3개를 2번 조각 1개로 교환</small>
    </fieldset>}
  <div className="sr65-dungeon-cards">{DUNGEONS.map((d,index)=><DailyDungeonCard key={d.legacyKind} {...props} index={index}/>)}</div>
 </section>;
}
export default localized(DailyDungeons);
