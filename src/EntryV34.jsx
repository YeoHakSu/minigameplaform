import {RELEASE_VERSION} from './releaseVersion.js';
import {activeLayoutSlots} from './games/star-breaker/core/slotLayouts.js';
import {localized} from './i18n.jsx';
import React from 'react';
import ShipPreview from './ShipPreviewV34.jsx';
import {normalizeCampaign,masteryLevel} from './games/star-breaker/core/campaignV30.js';
function Entry({campaign,snapshot,preparing}){const p=normalizeCampaign(campaign);return <main className="sr34-entry"><div className="sr34-entry-stars" aria-hidden="true"/><section className="sr34-entry-content"><div className="sr34-entry-ship"><ShipPreview campaign={campaign} snapshot={snapshot} demo/></div><div className="sr34-entry-status">계정 Lv.{masteryLevel(p.xp)} · 부하 {p.growth.equipped.length}/{activeLayoutSlots(p.growth.ringLayouts).length}</div><h1>SUPER RUSH</h1><small className="sr34-entry-tag">SPACE DEFENSE</small><div className="sr34-entry-buttons" role="status" aria-live="polite"><small>{preparing?"저장된 기체를 불러오는 중…":"게임 준비 중…"}</small></div><small className="sr34-entry-version">{RELEASE_VERSION}</small></section></main>;}

export default localized(Entry);
