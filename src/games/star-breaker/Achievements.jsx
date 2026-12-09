import {backdropDismiss} from '../../backdropDismissV101.js';
import React, { useEffect, useRef, useState } from 'react';
import { LANGUAGES, localized } from '../../i18n.jsx';
import { ACHIEVEMENTS, achievementReward, achievementRows, pendingAchievementIds } from './core/achievements.js';
import './AchievementsV51.css';

const fleetMilestones = new Set(['capture', 'followers', 'collection', 'fusion', 'ascend', 'veteran', 'stars', 'formation']);
const relicMilestones = new Set(['draw', 'extra', 'sell', 'saleGold', 'perfect', 'relics', 'equip', 'stock', 'quality', 'specialist']);
const Crystal = () => <svg className="v64-ach-crystal" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false"><path d="m10 1.8 7 5.2-2.5 7.6-4.5 3.7-4.5-3.7L3 7l7-5.2Z" stroke="currentColor" strokeWidth="1.6"/><path d="m10 5 3.6 4.6L10 15l-3.6-5.4L10 5Z" fill="currentColor"/></svg>;
const crystalLabels=['크리스탈','Crystals','クリスタル','水晶','Cristales','Cristaux','Kristalle','Cristais'];

function achievementCategory(id) {
  const [group, key] = id.split(':');
  if (group === 'relic' || (group === 'account' && (relicMilestones.has(key) || key === 'gearOption'))) return 'relic';
  if (['fleet', 'hex', 'max'].includes(group) || id === 'first:recruit' || (group === 'account' && fleetMilestones.has(key))) return 'fleet';
  if (group === 'account' && (/^(research|lab)/.test(key) || key === 'storage')) return 'research';
  if (group === 'account' && (key === 'trials' || key === 'chips' || key.startsWith('dungeon'))) return 'dungeon';
  return 'combat';
}


const categories = {
  combat: ['전투','Combat','戦闘','战斗','Combate','Combat','Kampf','Combate'],
  dungeon: ['일일 던전','Daily dungeons','デイリー','每日地牢','Mazmorras','Donjons','Dungeons','Masmorras'],
  fleet: ['부하·슬롯','Fleet & slots','艦隊・スロット','部下与槽位','Flota','Flotte','Flotte','Frota'],
  relic: ['장비','Equipment','装備','装备','Equipo','Équipement','Ausrüstung','Equipamento'],
  research: ['연구소','Research','研究所','研究所','Investigación','Recherche','Forschung','Pesquisa']
};
const historyLabel=['이전 업적','Past achievements','過去の実績','历史成就','Logros anteriores','Anciens succès','Frühere Erfolge','Conquistas anteriores'];
const categoryKeys=Object.keys(categories);

const art = {
  combat: <><path d="m4 3 7 7-2 2-7-7V3h2Zm16 0h2v2l-7 7-2-2 7-7Z"/><path d="m10 13 2 2-4 4 1 1-2 2-5-5 2-2 1 1 5-3Zm4 0 5 3 1-1 2 2-5 5-2-2 1-1-4-4 2-2Z"/></>,
  fleet: <><path d="M12 2c3 3 4 6 4 10v3l-4 4-4-4v-3c0-4 1-7 4-10Zm0 6.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" fillRule="evenodd"/><path d="M7 12 3 15v4l5-2-1-5Zm10 0 4 3v4l-5-2 1-5Zm-6 8h2l-1 3-1-3Z"/></>,
  research: <path d="M9 2h6v2h-1v4l5.6 8.2a3 3 0 0 1-2.5 4.8H6.9a3 3 0 0 1-2.5-4.8L10 8V4H9V2Zm3 2h-.1v4.6L8.7 13h6.6l-3.2-4.4V4H12Zm-2 12a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm4 1a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Z" fillRule="evenodd"/>,
  relic: <><path d="m12 2 8 6-3 9-5 5-5-5-3-9 8-6Zm0 3L8 9l4 9 4-9-4-4Z" fillRule="evenodd"/><path d="m12 8 2 3-2 3-2-3 2-3Z"/></>,
  dungeon: <path fillRule="evenodd" d="M3 3h4v4h3V3h4v4h3V3h4v18h-7v-5a2 2 0 0 0-4 0v5H3V3Zm3 8v3h2v-3H6Zm10 0v3h2v-3h-2Z"/>
};

function Achievements({ locale='ko', profile={}, ids=[], claimed=[], onClaim, onClose }) {
  const [category,setCategory]=useState('combat');
  const listRef=useRef(null);
  useEffect(()=>{if(listRef.current)listRef.current.scrollTop=0;},[category]);
  const languageIndex=Math.max(0,LANGUAGES.findIndex(([code])=>code===locale));
  const crystalLabel=crystalLabels[languageIndex];
  const earned = new Set(ids);
  const claimedIds = new Set(claimed);
  const rank = a => earned.has(a.id) ? (claimedIds.has(a.id) ? 2 : 0) : 1;
  const rows=achievementRows(ids);
  const pending = pendingAchievementIds(ids,claimed);
  const earnedCount = ACHIEVEMENTS.filter(a => earned.has(a.id)).length;
  const totalPendingCrystals = pending.reduce((sum,id) => sum + achievementReward(id), 0);
  const format = new Intl.NumberFormat(locale);
  const visible=rows.filter(a=>achievementCategory(a.id)===category).sort((a,b)=>rank(a)-rank(b));
  const oldClaimed=visible.filter(a=>a.retired&&rank(a)===2);
  const closeOnEscape = event => {
    if (event.key !== 'Escape' || event.defaultPrevented || !onClose) return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  };
  const renderItem = a => {
          const status = rank(a) === 0 ? 'ready' : rank(a) === 2 ? 'claimed' : 'pending';
          const reward = format.format(achievementReward(a.id));
          return <article key={a.id} data-done={earned.has(a.id)} data-category={category} data-status={status} className="v47-ach-row v51-ach-row">
            <div className="v47-ach-main">
              <span className="v51-ach-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor">{art[category]}</svg></span>
              <div className="v51-ach-copy">
                <strong className="v64-ach-condition" id={'v64-ach-'+a.id}>{a.description}</strong>
                <small className="v64-ach-name">{a.name}</small>
                {a.read && <small className="v51-ach-progress">{format.format(Math.min(a.goal, Math.floor(a.read(profile))))} / {format.format(a.goal)}</small>}
              </div>
              {status==='ready' && onClaim ? <button type="button" className="sr42-ach-reward v51-ach-claim" aria-describedby={'v64-ach-'+a.id} onClick={() => onClaim(a.id)}>
                <strong className="v51-ach-rp"><Crystal/><span>{crystalLabel} +{reward}</span></strong>
                <span>보상 받기</span>
              </button> : <div className="v64-ach-state">
                {status!=='claimed' && <span className="v64-ach-future"><Crystal/><span>{reward} {crystalLabel}</span></span>}
                <span>{status==='claimed'?'수령 완료':status==='ready'?'달성 · 미수령':'진행 중'}</span>
              </div>}
            </div>
          </article>;
  };
  return <div className="v20-overlay" {...backdropDismiss(onClose)}>
    <div className="v46-achievements v47-achievements v51-achievements" role="dialog" aria-modal="true" aria-label="업적" onKeyDown={closeOnEscape}>
      <header>
        <div>
          <h2>🏆 업적</h2>
          <p>{earnedCount} / {ACHIEVEMENTS.length} 달성 · 미수령 {pending.length}</p>
        </div>
        <button type="button" className="v54-ach-close" autoFocus onClick={onClose} aria-label="닫기">×</button>
      </header>
      <button type="button" className="sr42-ach-reward v51-ach-bulk" disabled={!pending.length || !onClaim} onClick={() => onClaim('all')}>
        <span className="v64-ach-bulk-content"><span>모든 보상 받기</span>
        {pending.length>0 && <strong className="v51-ach-rp"><Crystal/><span>{crystalLabel} +{format.format(totalPendingCrystals)}</span></strong>}</span>
      </button>
      <nav className="v74-ach-tabs" aria-label="업적 분류">
        {categoryKeys.map(key=>{
          const ready=rows.filter(a=>rank(a)===0&&achievementCategory(a.id)===key).length;
          return <button key={key} type="button" aria-pressed={key===category} onClick={()=>setCategory(key)}>
            <span>{categories[key][languageIndex]}</span>
            {ready>0 && <b aria-label={'미수령 '+ready}>{ready}</b>}
          </button>;
        })}
      </nav>
      <div ref={listRef} className="v46-ach-list" role="region" aria-label={categories[category][languageIndex]} tabIndex={0}>
        {visible.filter(a=>!(a.retired&&rank(a)===2)).map(renderItem)}
        {oldClaimed.length>0 && <details key={category} className="v74-ach-history">
          <summary>{historyLabel[languageIndex]} · {oldClaimed.length}</summary>
          {oldClaimed.map(renderItem)}
        </details>}
      </div>
    </div>
  </div>;
}
export default localized(Achievements);
