import React from 'react';
import FacilityIconV51 from './FacilityIconV51.jsx';
import {localized} from './i18n.jsx';
import {dungeonCombatText} from './dungeonCombatCopyV64.js';
import './DailyDungeonsV50.css';

const dungeonIcons=['crate','radar','fleet','safe','chip'];
const dungeonColors=['#bcabde','#92bec0','#a3c6ab','#dec183','#d7a38b'];
const rewardIcons=['ticket','coin','ticket','coin','coin'];

export function DungeonEmblem({kind,size=40,reward=false}){
  return <FacilityIconV51 size={size} kind={(reward?rewardIcons:dungeonIcons)[kind]} color={dungeonColors[kind]}/>;
}
function DungeonIdentity({info,size=32}){
  return <span className="sr51-dungeon-identity">
    <DungeonEmblem kind={info.kind} size={size}/>
    <strong>{info.name}</strong>
    <small>{info.difficulty}단계</small>
  </span>;
}
export const DungeonIdentityV51=localized(DungeonIdentity);

export function DungeonCombatHudV64({progress,armor=0,locale}) {
  const {mode,value,goal,remaining,limit}=progress;
  const label=dungeonCombatText(mode,locale,{goal});
  const seconds=Math.max(0,Math.ceil(remaining??limit));
  return <div className="sr64-dungeon-hud" data-dungeon-mode={mode}>
    <span>{label}</span>
    <b className="sr64-dungeon-progress" data-value={value} data-goal={goal}>{Math.min(goal,Math.floor(value??0))}/{goal}{mode==='survive'?'s':''}</b>
    {mode==='armor'&&armor>0&&<small>{dungeonCombatText('shield',locale,{count:armor})}</small>}
    <strong className="sr64-dungeon-timer" role="timer" data-remaining={seconds} data-urgent={seconds<=5}>{dungeonCombatText('countdown',locale,{seconds})}</strong>
  </div>;
}

const failureMessages={
  timeout:'제한 시간이 끝나기 전에 목표를 완료하지 못했습니다.',
  destroyed:'기체가 파괴되었습니다.',
  incomplete:'던전 목표를 완료하지 못했습니다.',
};
function DungeonOutcome({info,won,failure,failureDetail,rewarded,progress,locale}){
  return <section className="sr51-dungeon-outcome" data-dungeon-kind={info.kind}
    data-dungeon-outcome={won?'clear':'fail'} aria-labelledby="sr51-dungeon-outcome-heading">
    <DungeonIdentityV51 info={info} size={38}/>
    <h2 id="sr51-dungeon-outcome-heading">{won?'일일 던전 클리어':'일일 던전 실패'}</h2>
    {progress&&<small>{dungeonCombatText(progress.mode,locale,{goal:progress.goal})} · {Math.min(progress.goal,Math.floor(progress.value??0))}/{progress.goal}{progress.mode==='survive'?'s':''}</small>}
    {won&&(rewarded?
      <div className="sr51-dungeon-outcome-reward">
        <DungeonEmblem kind={info.kind} reward size={28}/>
        <span><small>획득 보상</small><strong>{info.reward}</strong></span>
        <b>{info.kind===1?info.amount+'초':info.kind===4?'+'+info.amount:'×'+info.amount}</b>
      </div>:<p>던전 보상이 지급되지 않았습니다.</p>)}
    {won&&rewarded&&<small>{{0:'장비에서 사용',1:'남은 시간은 다음 연구에 자동 적용',2:'격납고 → 부하 슬롯에서 사용',3:'상점·장비 승천에서 사용',4:'다음 일반 전투 시작 시 자동 적용'}[info.kind]}</small>}
    {!won&&<>
      <p>{failureDetail||failureMessages[failure]||failureMessages.incomplete}</p>
      <strong>도전 횟수가 차감되지 않았습니다.</strong>
    </>}
  </section>;
}
export const DungeonOutcomeV51=localized(DungeonOutcome);
