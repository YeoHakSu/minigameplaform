import {AchievementCrystalIcon,crystalLabelFor} from '../../AchievementCrystalIcon.jsx';
import LobbyReturnButton from '../../LobbyReturnButton.jsx';
import {backdropDismiss} from '../../backdropDismissV101.js';
import React, { useEffect, useRef, useState } from 'react';
import { LANGUAGES, localized } from '../../i18n.jsx';
import { ACHIEVEMENTS, achievementReward, activeAchievementRows, pendingAchievementIds } from './core/achievements.js';
import {achievementDisplay} from './achievementCopyV173.js';
import './AchievementsV51.css';
import './AchievementsReference.css';
import referenceArt from './achievement-art-reference.webp';

const fleetMilestones = new Set(['capture', 'followers', 'collection', 'fusion', 'ascend', 'veteran', 'stars', 'formation', 'dualFormation','slotDraws','slotCodex','slotMaster','followerLevel','followerRank']);
const relicMilestones = new Set(['draw', 'extra', 'sell', 'saleGold', 'perfect', 'relics', 'equip', 'stock', 'quality', 'specialist']);
const Crystal = () => <AchievementCrystalIcon className="v64-ach-crystal"/>;

function achievementCategory(id) {
  const [group, key] = id.split(':');
  if (group === 'relic' || (group === 'account' && (relicMilestones.has(key) || key === 'gearOption'))) return 'relic';
  if (['fleet', 'hex', 'max'].includes(group) || id === 'first:recruit' || (group === 'account' && fleetMilestones.has(key))) return 'fleet';
  if (group === 'account' && (/^(research|lab)/.test(key) || ['storage','areaUnlock','fiveSpeed','boostBasics'].includes(key))) return 'research';
  if (group === 'account' && (key === 'trials' || key === 'chips' || key === 'dungeonSampler' || key.startsWith('dungeon'))) return 'dungeon';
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

const medals={
  'first:upgrade':'77 620 112 112',
  'account:runs':'75 778 116 116',
  'account:kills':'75 938 116 116',
  'account:bosses':'75 1101 116 116',
  'account:survive':'75 1263 116 116'
};
const ArtSlice=({box,className})=><svg className={className} viewBox={box} aria-hidden="true" focusable="false"><image href={referenceArt} x="0" y="0" width="899" height="1748"/></svg>;
const AchFrame=()=> <svg className="sr-ach-frame" viewBox="0 0 899 1660" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="sr-ach-frame-ink" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#bcabd1"/><stop offset=".17" stopColor="#55505e"/><stop offset=".44" stopColor="#a299b4"/><stop offset=".66" stopColor="#40394a"/><stop offset=".9" stopColor="#b69bbe"/><stop offset="1" stopColor="#695575"/></linearGradient></defs>
  <path d="M17 91 45 64H281L305 47H835L882 89V1609L838 1646H64L17 1609Z" fill="none" stroke="#40384d" strokeWidth="5"/>
  <path d="M21 93 47 68H285L309 51H833L878 91V1607L836 1642H66L21 1607Z" fill="none" stroke="url(#sr-ach-frame-ink)" strokeWidth="2.3"/>
  <path d="M450 1629 465 1645 450 1660 434 1645Z" fill="#493462" stroke="#cdb4e5" strokeWidth="2"/>
  <path d="M450 1634 460 1645 450 1655 439 1645Z" fill="#b194de" stroke="#e7d6ff" strokeWidth="1.4"/>
  <path d="M17 284v19m865-42v26M87 64h108M61 1646h176m432 0h135" fill="none" stroke="#debbfc" strokeOpacity=".76" strokeWidth="2.3"/>
</svg>;
function Achievements({ locale='ko', profile={}, ids=[], claimed=[], onClaim, onClose }) {
  const [category,setCategory]=useState('combat');
  const listRef=useRef(null);
  useEffect(()=>{if(listRef.current)listRef.current.scrollTop=0;},[category]);
  const languageIndex=Math.max(0,LANGUAGES.findIndex(([code])=>code===locale));
  const crystalLabel=crystalLabelFor(locale);
  const earned = new Set(ids);
  const claimedIds = new Set(claimed);
  const rank = a => earned.has(a.id) ? (claimedIds.has(a.id) ? 2 : 0) : 1;
  const rows=activeAchievementRows(ids,claimed);
  const pending = pendingAchievementIds(ids,claimed);
  const earnedCount = ACHIEVEMENTS.filter(a => earned.has(a.id)).length;
  const totalPendingCrystals = pending.reduce((sum,id) => sum + achievementReward(id), 0);
  const format = new Intl.NumberFormat(locale);
  const visible=rows.filter(a=>achievementCategory(a.id)===category);
  const oldClaimed=visible.filter(a=>a.retired&&rank(a)===2);
  const closeOnEscape = event => {
    if (event.key !== 'Escape' || event.defaultPrevented || !onClose) return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  };
  const renderItem = a => {
          const status = rank(a) === 0 ? 'ready' : rank(a) === 2 ? 'claimed' : 'pending';
          const wording=achievementDisplay(a,locale,format);
          const reward = format.format(achievementReward(a.id));
          return <article key={a.chain??a.id} data-achievement-chain={a.chain} data-done={earned.has(a.id)} data-category={category} data-status={status} className="v47-ach-row v51-ach-row">
            <div className="sr-ach-silk" aria-hidden="true"/><div className="v47-ach-main">
              <span className="v51-ach-icon" aria-hidden="true">{(medals[a.id]||medals["account:"+a.chain])?<ArtSlice className="sr-ach-badge-art" box={medals[a.id]||medals["account:"+a.chain]}/>:<svg viewBox="0 0 24 24" fill="currentColor">{art[category]}</svg>}</span>
              <div className="v51-ach-copy">
                <strong className="v64-ach-condition" id={'v64-ach-'+a.id}>{wording.description}</strong>
                {wording.name&&<small className="v64-ach-name">{wording.name}</small>}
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
  return <div className="v20-overlay sr-ach-overlay" {...backdropDismiss(onClose)}>
    <div className="v46-achievements v47-achievements v51-achievements sr-ach-reference" role="dialog" aria-modal="true" aria-label="업적" onKeyDown={closeOnEscape}>
      <AchFrame/>
      <ArtSlice className="sr-ach-nebula" box="160 1416 615 213"/>
      <div className="sr-ach-brand" aria-hidden="true">SUPER RUSH</div>
      <header>
        <ArtSlice className="sr-ach-hero-art" box="530 0 228 316"/>
        <div className="sr-ach-heading">
          <h2><ArtSlice className="sr-ach-trophy" box="73 175 59 64"/><span>업적</span></h2>
          <p>{earnedCount} / {ACHIEVEMENTS.length} 달성 · 미수령 {pending.length}</p>
        </div>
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
      <footer className="sr106-lobby-return-row sr126-dialog-back"><LobbyReturnButton locale={locale} onClick={onClose} label="닫기" autoFocus/></footer>
    </div>
  </div>;
}
export default localized(Achievements);
