import {walletAmount} from "./walletAmountsV58.js";
import {CurrencyIcon} from './CurrencyIconV121.jsx';
import {DrawTicketAmount,ticketKindForDungeon,ticketName} from './DrawTicketV115.jsx';
import React from 'react';
import FacilityIconV51 from './FacilityIconV51.jsx';
import {localized} from './i18n.jsx';
import {dungeonCombatText} from './dungeonCombatCopyV64.js';
import {dungeonRewardParts} from './dungeonRewardV65.js';
import './DailyDungeonsV50.css';

const dungeonIcons=['crate','radar','fleet','fleetPick','chip'];
const dungeonColors=['#bcabde','#92bec0','#a3c6ab','#dec183','#d7a38b'];
const rewardIcons=['coin','radar','chip','fleetPick','coin'];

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
function RewardList({info,count,actual,className,locale,showTicketLabels=false}){
  const parts=dungeonRewardParts(info,count,actual), ticket=ticketKindForDungeon(info?.kind);
  return <ul className={'sr65-dungeon-rewards '+(className||'')} aria-label="던전 보상">
    {parts.map(({label,amount,unit,repeat})=><li key={label} className={label==='골드'?'sr65-dungeon-coins':undefined}>
      {ticket&&label!=='골드'?<>{showTicketLabels&&<span>{ticketName(ticket,locale)}</span>}<DrawTicketAmount kind={ticket} amount={amount} locale={locale} prefix="+"/></>:<><span>{label==='골드'&&<CurrencyIcon kind="gold"/>}{label}</span><b title={unit==='s'?undefined:walletAmount(amount,locale).exact}>{unit==='s'?amount+'초':'+'+walletAmount(amount,locale).shown}{repeat?' ×'+repeat:''}</b></>}
    </li>)}
  </ul>;
}
export const DungeonRewardList=localized(RewardList);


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
function DungeonOutcome({info,won,failure,failureDetail,rewarded,reward,progress,locale,compact=false}){
  return <section className="sr51-dungeon-outcome" data-dungeon-kind={info.kind}
    data-dungeon-outcome={won?'clear':'fail'} data-compact={compact||undefined}
    aria-labelledby={compact?'sr125-result-title':'sr51-dungeon-outcome-heading'}>
    {!compact&&<><DungeonIdentityV51 info={info} size={38}/>
    <h2 id="sr51-dungeon-outcome-heading">{won?'일일 던전 클리어':'일일 던전 실패'}</h2></>}
    {progress&&<small>{dungeonCombatText(progress.mode,locale,{goal:progress.goal})} · {Math.min(progress.goal,Math.floor(progress.value??0))}/{progress.goal}{progress.mode==='survive'?'s':''}</small>}
    {won&&(rewarded?
      <div className="sr51-dungeon-outcome-reward">
        <div><small>획득 보상</small><DungeonRewardList info={info} actual={reward} showTicketLabels={compact}/></div>
      </div>:<p>던전 보상이 지급되지 않았습니다.</p>)}
    {won&&rewarded&&reward?.outerUnlocked&&<strong className="sr65-dungeon-unlocked">2번 영역 기본 슬롯 획득</strong>}
    {!won&&<>
      <p>{failureDetail||failureMessages[failure]||failureMessages.incomplete}</p>
      <strong>도전 횟수가 차감되지 않았습니다.</strong>
    </>}
  </section>;
}
export const DungeonOutcomeV51=localized(DungeonOutcome);
