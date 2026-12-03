import React, {useEffect, useRef, useState} from 'react';
import {COLORS} from './core/Fleet.js';
import {relicProgress} from './core/runProgress.js';
import {localizeTree} from '../../i18n.jsx';
import {drawCore} from './core/StationaryBase.js';

const timedIcons = ['◆', '✦', '»', '✶'];

function CorePortrait({tier = 0, upgrades = 0, livesUsed = 0, fleetSize = 0}) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 216, 216);
    ctx.save();
    ctx.scale(.95, .95);
    drawCore(ctx, {
      player:{x:108/.95,y:108/.95},
      state:{elapsedTime:0},
      coreTier:tier,
      totalUpgradeLevel:upgrades,
      fleet:{units:Array(fleetSize)},
      livesUsed,
      autoAim:true,
    }, {showRelics:false});
    ctx.restore();
  }, [tier, upgrades, livesUsed, fleetSize]);
  return <canvas ref={canvas} className="relic-map-core" width={216} height={216} aria-label="내 본체"/>;
}

export default function RevivalPanel({sets = [], core, locale, onToggleRelic}) {
  const [selectedId, setSelectedId] = useState(null);
  const details = useRef(null);
  const list = sets.length ? sets : relicProgress();
  const colors = list.filter(relic => relic.id.startsWith('color:'));
  const timed = list.filter(relic => relic.mode === 'time');
  const special = list.filter(relic => !relic.id.startsWith('color:') && relic.mode !== 'time');
  const selected = list.find(relic => relic.id === selectedId);

  useEffect(() => {
    if (selectedId) details.current?.scrollIntoView({block:'nearest'});
  }, [selectedId]);

  const node = (relic, style, glyph, className) => (
    <button key={relic.id} type="button" className={className} style={style}
      data-claimed={relic.claimed} aria-pressed={selectedId === relic.id}
      aria-label={relic.name + (relic.claimed ? ' · 획득 완료' : ' · 미획득')}
      onClick={() => setSelectedId(relic.id)}>
      {glyph}
    </button>
  );

  return localizeTree(<div className="relic-atlas">
    <div className="relic-atlas-heading"><strong>색상 유물</strong><b>{list.filter(relic => relic.claimed).length}/{list.length} 획득</b></div>
    <div className="relic-map">
      <div className="relic-map-orbit" aria-hidden="true"/>
      {colors.map((relic, index) => (
        <span key={relic.id} className="relic-map-ray" aria-hidden="true"
          data-claimed={relic.claimed} data-selected={selectedId === relic.id}
          style={{'--ray-angle':(-90 + index * 360/colors.length)+'deg', '--relic-color':COLORS[relic.id.slice(6)]?.hex ?? '#dcc9ff'}}/>
      ))}
      <CorePortrait {...core}/>
      <span className="relic-core-caption">내 본체</span>
      {colors.map((relic, index) => {
        const color = relic.id.slice('color:'.length);
        const angle = -Math.PI/2 + index * 2*Math.PI/colors.length;
        return node(relic, {
          left:(50+35*Math.cos(angle))+'%',
          top:(50+35*Math.sin(angle))+'%',
          '--relic-color':COLORS[color]?.hex ?? '#dcc9ff',
        }, <span className="relic-star" data-rainbow={color === 'rainbow'} aria-hidden="true"/>, 'relic-node relic-map-node');
      })}
    </div>
    <div className="relic-details" style={selected ? {'--relic-color':COLORS[selected.id.slice(6)]?.hex ?? '#ffd792'} : undefined} ref={details} aria-live="polite">
      {selected ? <>
        <div className="relic-atlas-heading"><strong>{selected.name}</strong><b>{selected.claimed ? '획득 완료' : '미획득'}</b></div>
        <p>{selected.description}{!selected.claimed && (selected.mode === 'final' ? ' · '+selected.count+'/'+selected.requirements.length : selected.mode === 'time' ? ' · '+Math.floor(selected.progress/60)+'/'+selected.goal/60+'분' : selected.mode === 'boss' ? ' · '+selected.progress+'/'+selected.goal+'기' : '')}</p>
        <p className="relic-effect">{selected.effect}</p>
        {onToggleRelic && <button type="button" onClick={() => onToggleRelic(selected.id)}>{selected.claimed ? '베타에서 비활성화' : '베타에서 활성화'}</button>}
      </> : <p>유물을 누르면 획득 조건과 효과를 볼 수 있습니다.</p>}
    </div>
    <strong>생존 시간 유물</strong>
    <div className="relic-time-nodes">
      {timed.map((relic, index) => node(relic, {'--relic-color':'#ffd792'}, <>
        <span className="relic-time-icon" aria-hidden="true">{timedIcons[index] ?? '✧'}</span>
        <span>{relic.goal/60}분</span>
      </>, 'relic-node relic-time-node'))}
    </div>
    {special.length > 0 && <>
      <strong>특수 유물</strong>
      <div className="relic-time-nodes">
        {special.map(relic => node(relic, {'--relic-color':'#c3afff'}, <>
          <span className="relic-time-icon" aria-hidden="true">✧</span>
          <span>{relic.name}</span>
        </>, 'relic-node relic-time-node'))}
      </div>
    </>}
  </div>, locale);
}
