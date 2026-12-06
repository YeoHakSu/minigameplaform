import React from 'react';
import { localized, translate } from '../../i18n.jsx';
import { ACHIEVEMENTS, achievementReward } from './core/achievements.js';
import './AchievementsV51.css';

const fleetMilestones = new Set(['capture', 'followers', 'collection', 'fusion', 'ascend', 'veteran', 'stars', 'formation', 'chips']);
const relicMilestones = new Set(['draw', 'extra', 'sell', 'saleGold', 'perfect', 'relics', 'equip', 'stock', 'quality', 'specialist']);
const Coin = () => <svg className="v64-ach-coin" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6"/><path d="M10 5.5 13.6 10 10 14.5 6.4 10 10 5.5Z" fill="currentColor"/></svg>;

function achievementCategory(id) {
  const [group, key] = id.split(':');
  if (group === 'relic' || (group === 'account' && relicMilestones.has(key))) return 'relic';
  if (['fleet', 'hex', 'max'].includes(group) || id === 'first:recruit' || (group === 'account' && fleetMilestones.has(key))) return 'fleet';
  if (id === 'first:upgrade' || (group === 'account' && (/^(research|lab)/.test(key) || key === 'storage'))) return 'research';
  if (group === 'account' && (key === 'trials' || key.startsWith('dungeon'))) return 'dungeon';
  return 'combat';
}

const art = {
  combat: <><path d="m4 3 7 7-2 2-7-7V3h2Zm16 0h2v2l-7 7-2-2 7-7Z"/><path d="m10 13 2 2-4 4 1 1-2 2-5-5 2-2 1 1 5-3Zm4 0 5 3 1-1 2 2-5 5-2-2 1-1-4-4 2-2Z"/></>,
  fleet: <><path d="M12 2c3 3 4 6 4 10v3l-4 4-4-4v-3c0-4 1-7 4-10Zm0 6.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" fillRule="evenodd"/><path d="M7 12 3 15v4l5-2-1-5Zm10 0 4 3v4l-5-2 1-5Zm-6 8h2l-1 3-1-3Z"/></>,
  research: <path d="M9 2h6v2h-1v4l5.6 8.2a3 3 0 0 1-2.5 4.8H6.9a3 3 0 0 1-2.5-4.8L10 8V4H9V2Zm3 2h-.1v4.6L8.7 13h6.6l-3.2-4.4V4H12Zm-2 12a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm4 1a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Z" fillRule="evenodd"/>,
  relic: <><path d="m12 2 8 6-3 9-5 5-5-5-3-9 8-6Zm0 3L8 9l4 9 4-9-4-4Z" fillRule="evenodd"/><path d="m12 8 2 3-2 3-2-3 2-3Z"/></>,
  dungeon: <path fillRule="evenodd" d="M3 3h4v4h3V3h4v4h3V3h4v18h-7v-5a2 2 0 0 0-4 0v5H3V3Zm3 8v3h2v-3H6Zm10 0v3h2v-3h-2Z"/>
};

function Achievements({ locale='ko', profile={}, ids=[], claimed=[], onClaim, onClose }) {
  const earned = new Set(ids);
  const claimedIds = new Set(claimed);
  const rank = a => earned.has(a.id) ? (claimedIds.has(a.id) ? 2 : 0) : 1;
  const pending = ACHIEVEMENTS.filter(a => rank(a) === 0);
  const earnedCount = ACHIEVEMENTS.filter(a => earned.has(a.id)).length;
  const totalPendingGold = pending.reduce((sum,a) => sum + achievementReward(a.id), 0);
  const format = new Intl.NumberFormat(locale);
  const closeOnEscape = event => {
    if (event.key !== 'Escape' || event.defaultPrevented || !onClose) return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  };
  return <div className="v20-overlay">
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
        {pending.length>0 && <strong className="v51-ach-rp"><Coin/><span>{translate('골드 +'+format.format(totalPendingGold),locale)}</span></strong>}</span>
      </button>
      <div className="v46-ach-list" tabIndex={0}>
        {[...ACHIEVEMENTS].sort((a,b) => rank(a) - rank(b)).map(a => {
          const status = rank(a) === 0 ? 'ready' : rank(a) === 2 ? 'claimed' : 'pending';
          const category = achievementCategory(a.id);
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
                <strong className="v51-ach-rp"><Coin/><span>{translate('골드 +'+reward,locale)}</span></strong>
                <span>보상 받기</span>
              </button> : <div className="v64-ach-state">
                {status!=='claimed' && <span className="v64-ach-future"><Coin/><span>{reward} {translate('골드',locale)}</span></span>}
                <span>{status==='claimed'?'수령 완료':status==='ready'?'달성 · 미수령':'진행 중'}</span>
              </div>}
            </div>
          </article>;
        })}
      </div>
    </div>
  </div>;
}
export default localized(Achievements);
