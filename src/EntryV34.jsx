import {activeLayoutSlots} from './games/star-breaker/core/slotLayouts.js';
import {localized} from './i18n.jsx';
import React from 'react';
import ShipPreview from './ShipPreviewV34.jsx';
import {normalizeCampaign,masteryLevel} from './games/star-breaker/core/campaignV30.js';
function Entry({campaign,snapshot,ready,onStart}){const p=normalizeCampaign(campaign);return <main className="sr34-entry"><div className="sr34-entry-stars" aria-hidden="true"/><section className="sr34-entry-content"><div className="sr34-entry-ship"><ShipPreview campaign={campaign} snapshot={snapshot} demo/></div><div className="sr34-entry-status">계정 Lv.{masteryLevel(p.xp)} · 부하 {p.growth.equipped.length}/{activeLayoutSlots(p.growth.ringLayouts).length}</div><h1>SUPER RUSH</h1><small className="sr34-entry-tag">SPACE DEFENSE</small><div className="sr34-entry-buttons"><button type="button" className="sr34-entry-full" disabled={!ready} onClick={()=>onStart(true)}><b>⛶ 전체화면으로 게임 시작하기</b><small>권장 플레이 모드</small></button><button type="button" className="sr34-entry-window" disabled={!ready} onClick={()=>onStart(false)}>창 모드로 시작하기</button>{!ready&&<small role="status">저장된 기체를 불러오는 중…</small>}</div><small className="sr34-entry-version">V65</small></section></main>;}

export default localized(Entry);
