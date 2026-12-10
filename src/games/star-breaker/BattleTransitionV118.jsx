import React from 'react';
import {DungeonEmblem} from '../../DungeonThemeV51.jsx';
import {localized} from '../../i18n.jsx';
import './BattleTransitionV118.css';

export const SHUTTER_OPEN_MS = 1180;
export const SHUTTER_END_MS = 1500;
export const STAGE_REVEAL_DELAY_MS = 140;
export const STAGE_REVEAL_MS = 360;

function BattleEntrance({trial,open}) {
  if(!trial)return <div aria-hidden="true" className="sr118-entrance sr-stage-reveal" data-open={open} style={{'--stage-reveal':STAGE_REVEAL_MS+'ms'}}/>;
  return <div className="sr118-entrance" data-open={open} data-variant={trial?'dungeon':'stage'}
    style={{'--sr118-open':SHUTTER_OPEN_MS+'ms','--sr118-opening':(SHUTTER_END_MS-SHUTTER_OPEN_MS)+'ms'}}>
    <div aria-hidden="true" className="sr118-shutter sr118-shutter-top"/>
    <div aria-hidden="true" className="sr118-shutter sr118-shutter-bottom"/>
    {trial&&<div className="sr118-entry-label" role="status">
      <span>{trial.name}</span>
      <b>{trial.difficulty}단계</b>
    </div>}
  </div>;
}
export const BattleEntranceV118=localized(BattleEntrance);

export function BattleOutcomeArtV118({trial,won}) {
  return <div className="sr118-outcome-art" data-variant={trial?'dungeon':'stage'} aria-hidden="true">
    <svg className="sr118-orbit-art" viewBox="0 0 280 72" preserveAspectRatio="xMidYMid slice" fill="none">
      <path d="M11 17h1m32 7h1m21 33h1m155-43h1m36 13h1m-17 28h1M21 53h1M193 54h1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".58"/>
      <ellipse cx="140" cy="38" rx="116" ry="17" transform="rotate(-8 140 38)" stroke="currentColor" opacity=".28"/>
      {!trial&&<><circle cx="164" cy="56" r="42" fill="currentColor" fillOpacity=".11" stroke="currentColor" strokeOpacity=".5"/>
        <path d="M49 47a116 17 0 0 0 181-21" stroke="currentColor" strokeOpacity=".7"/></>}
      <path d="M8 17v-8h8m256 8v-8h-8M8 55v8h8m256-8v8h-8" stroke="currentColor" opacity=".55"/>
    </svg>
    {trial&&<DungeonEmblem kind={trial.kind} size={36}/>}
    {!trial&&<span className="sr118-outcome-mark">{won?'✓':'!'}</span>}
  </div>;
}
