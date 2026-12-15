import {battleGoldAmount,displayAmount,walletAmount} from '../../walletAmountsV58.js';
import LobbyReturnButton from '../../LobbyReturnButton.jsx';
import {backdropDismiss} from '../../backdropDismissV101.js';
import {localized,translate} from '../../i18n.jsx';
import React from 'react';
import {COLORS,SHAPES} from './core/Fleet.js';
import {chapterStageLabel} from './core/stagePickerV78.js';
import './BattleStatsV84.css';

function BattleStats({stats:s,trial=false,onClose,onTogglePlay,playing=false,locale='ko'}){
 if(!s)return null;
 const num=(v,d=1)=>Number(v||0).toLocaleString(locale,{maximumFractionDigits:d});
 const short=v=>displayAmount(v,locale);
 const exact=v=>walletAmount(v,locale).exact;
 const time=Math.floor(s.time),units=s.units||[],entries=Object.entries(s.damageStats||{}).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
 const total=entries.reduce((sum,[,v])=>sum+Number(v),0);
 const row=(name,value,key=name,title)=><div className="v52-stat-row" key={key}><dt>{name}</dt><dd title={title}>{value}</dd></div>;
 return <div className="v20-overlay" {...backdropDismiss(onClose)}><div className="v20-modal v52-stat-modal sr84-stat-modal" role="dialog" aria-modal="true" aria-label="전투 통계">
  <header className="sr84-stat-heading">
   <h2>전투 통계</h2>
   {onTogglePlay&&<button type="button" className="sr84-stat-battle-toggle" data-playing={playing} onClick={onTogglePlay}>{playing?'전투 정지':'전투 재개'}</button>}
  </header>
  <div className="v52-stat-scroll">
   <section>
    <h3>전투 진행</h3>
    <dl>
     {row('생존 시간',Math.floor(time/60)+':'+String(time%60).padStart(2,'0'))}
     {row('현재 스테이지',trial?num(s.chapter,0):chapterStageLabel(s.chapter))}
     {row('적 처치',num(s.kills,0))}
     {row('보스 처치',num(s.bossKills,0))}
    </dl>
   </section>
   <section>
    <h3>실제 적용 능력치 · 본체</h3>
    <dl>
     {row('체력',short(s.hp)+' / '+short(s.maxHp),undefined,exact(s.hp)+' / '+exact(s.maxHp))}
     {row('공격력',short(s.damage),undefined,exact(s.damage))}
     {row('공격속도',num(s.attackSpeed)+' 회/초')}
     {row('치명타 피해',num(s.critDamage*100)+'%')}
     {row('치명타 확률',num(s.crit*100)+'%')}
     {row('발사체',num(s.projectileCount,0)+'발')}
     {row('초당 체력 회복',short(s.healRate)+' HP/s',undefined,exact(s.healRate)+' HP/s')}
     {row('초당 골드 생산',battleGoldAmount(s.goldRate,locale).shown+' G/s',undefined,battleGoldAmount(s.goldRate,locale).exact+' G/s')}
    </dl>
    <p className="v52-stat-note">장비 · 영구 강화 · 업적을 반영한 게임 내 1초 기준 수치입니다.</p>
   </section>
   <section>
    <h3>부하 능력치</h3>
    {units.length?<dl>{units.map(u=>row((u.slot+1)+'. '+translate(COLORS[u.colorId].name,locale)+' · '+translate(SHAPES[u.shape].name,locale)+(u.stars?' · ★'+num(u.stars,0):''),u.description,u.slot))}</dl>:<p className="v52-stat-note">현재 장착된 부하가 없습니다.</p>}
   </section>
   <section>
    <h3>피해량</h3>
    <dl>{row('누적 피해량',short(total),undefined,exact(total))}
     {entries.map(([name,value])=>row(name,short(value)+' · '+num(total?value/total*100:0,1)+'%',name,exact(value)))}
    </dl>
    {s.partial&&<p className="v52-stat-note">이전 버전의 저장 게임은 본체의 과거 피해량이 누락되어 있습니다. 갱신 이후 피해량부터 집계됩니다.</p>}
    {!entries.length&&<p className="v52-stat-note">아직 피해량 기록이 없습니다.</p>}
    <p className="v52-stat-note">실제로 감소한 체력과 보호막을 합산합니다. 과잉 피해는 제외합니다.</p>
   </section>
   <section>
    <h3>경제 통계</h3>
    <dl>
     {row('보유 골드',short(s.gold)+' G',undefined,exact(s.gold)+' G')}
     {row('누적 골드 획득',battleGoldAmount(s.totalGold,locale).shown+' G',undefined,battleGoldAmount(s.totalGold,locale).exact+' G')}
     {row('보너스 골드 획득',battleGoldAmount(s.bonusGold,locale).shown+' G',undefined,battleGoldAmount(s.bonusGold,locale).exact+' G')}
    </dl>
    {s.partial&&<p className="v52-stat-note">이전 버전에서 자동 생산으로 얻은 보너스 골드는 일부 누락될 수 있습니다.</p>}
   </section>
  </div>
  <div className="v52-stat-actions sr106-lobby-return-row sr126-dialog-back"><LobbyReturnButton locale={locale} label="닫기" onClick={onClose}/><span aria-hidden="true">닫기</span></div>
 </div></div>;
}

export default localized(BattleStats);
