import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arenaV203Rows} from '../src/localeArenaV203.js';
const read=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
test('arena only switches modes; stage board is a distinct lobby route',()=>{
 const s=read('ArenaV72.jsx');
 assert.match(s,/const board=initialTab==='stage'\?'stage':'arena'/);
 assert.doesNotMatch(s,/setBoard/);
 assert.match(s,/aria-label="아레나 모드"[^\n]+>PvP<[^\n]+>PvE</);
 assert.match(read('App.jsx'),/onRankings=\{betaProfile(?:\|\|tutorialReplay)?\?undefined:\(\)=>setRankingsOpen\('stage'\)\}/);
});
test('replay skip stops animation and reveals the existing result; it is not a tutorial target',()=>{
 const s=read('ArenaV72.jsx'),fn=s.split('const skipReplay=()=>{')[1].split('};')[0];
 assert.match(fn,/skipped\.current=true/);assert.match(fn,/setFinished\(true\)/);
 assert.doesNotMatch(fn,/call\(|simulateArena|guideNext|onClose|onCampaignChange/);
 assert.match(s,/if\(skipped\.current\)return/);
 assert.match(s,/disabled=\{!explained\}>건너뛰기/);
 assert.match(s,/tutorial&&explained&&finished&&<ArenaGuideV204[^\n]+data-arena-result/);
 assert.doesNotMatch(s,/target=[^\n]*data-arena-skip/);
 assert.match(s,/if\(guide===2\)\{guideNext\(2\);setMode\('pve'\);\}/);
});
test('arena guide reuses existing coaching styles and explains optional skip in eight languages',()=>{
 const g=read('ArenaGuideV204.jsx');
 for(const k of ['sr157-spotlight','sr157-coach','sr157-close-hint'])assert.match(g,new RegExp(k));
 assert.match(read('ArenaPresetsV203.css'),/border:3px solid #f5f8ff/);
 assert.equal(arenaV203Rows.find(r=>r[0]==='건너뛰기').length,8);
 assert.equal(arenaV203Rows.find(r=>r[0].startsWith('PvP 전투는 자동으로 진행됩니다. 건너뛰기')).length,8);
});
test('preset selection expands in the arena, not in an operating-system select dialog',()=>{
 const s=read('ArenaV72.jsx');
 assert.doesNotMatch(s,/<select\b/);
 assert.match(s,/aria-controls="arena-preset-choices"/);
 assert.match(s,/<div id="arena-preset-choices"[^\n]+role="group"/);
 assert.match(s,/presetOpen\?'\[data-arena-preset-target=true\]'/);
 assert.match(s,/if\(presetOpen\)\{setPresetOpen\(false\);presetToggle.current\?\.focus\(\);return true;\}/);
 assert.match(read('ArenaOrbitalV205.css'),/\.sr203-arena-mode\s*\{\s*flex:0 0 auto/);
});
test('arena uses compact buttons, keeps per-player badges and drops the large league reference strip',()=>{
 const s=read('ArenaV72.jsx'),css=read('ArenaOrbitalV205.css');
 assert.doesNotMatch(s,/sr113-arena-ladder/);
 assert.match(s,/league=\{r.league\}/);
 assert.match(css,/\.sr204-replay-tools>button\s*\{[^}]*height:36px/);
 assert.match(css,/data-arena-practice[^}]*width:max-content/);
});
test('PvP renders round game bullets in both ranked and practice replay',()=>{
 const s=read('ArenaV72.jsx');
 assert.match(s,/const timeline=useMemo\(\(\)=>practiceTimeline\(match\)/);
 assert.match(s,/getWeaponConfig\('laser'\)\.color/);
 assert.match(s,/<circle className="sr85-bullet-body"/);
 assert.doesNotMatch(s,/sr85-missile-body|f\?\.shots\?\.map/);
});
test('one centered PvP result shows the saved winner and exits via the same result flow',()=>{
 const s=read('ArenaV72.jsx'),css=read('ArenaOrbitalV205.css');
 assert.match(s,/const state=result.winner==='first'\?'승리':result.winner==='second'\?'패배':'무승부'/);
 assert.match(s,/finished\?<div className="sr205-match-result-layer"/);
 assert.match(s,/onClick=\{onClose\} data-arena-result data-arena-primary autoFocus>나가기/);
 assert.match(css,/\.sr205-match-result-layer\s*\{[^}]*place-items:center/);
 assert.match(s,/useAndroidBack\(115,\(\)=>\{if\(!finished\)return false;onClose\(\);return true;\}\)/);
});

test('PvE mounts the real stage UI and pauses only while reading its battle tutorial',()=>{
 const s=read('ArenaPveV203.jsx'),battle=read('games/star-breaker/StarBreaker.jsx');
 assert.match(s,/<StarBreaker/);
 assert.match(battle,/arenaPve\?new ArenaPveCombat/);
 assert.match(battle,/if\(arenaPve.tutorial\)engine.pause\(\)/);
 assert.match(battle,/arenaLesson===1\)engineRef.current\?\.resume\(\)/);
 for(const button of ['보스 우선','보스 자동 소환','골드 생산'])assert.ok(battle.includes(button)||read('games/star-breaker/core/GameEngine.js').includes(button));
 for(const prompt of ['다음은 PvE입니다.','처치 수가 같으면','정식 PvE에서 전투 중 나가면'])assert.equal(arenaV203Rows.find(row=>row[0].startsWith(prompt)).length,8);
});

test('standalone arena overlay never paints the native full-screen tap highlight',()=>{
 const guide=read('ArenaGuideV204.jsx'),css=read('ArenaGuideV207.css');
 assert.equal((guide.match(/createPortal\(<div/g)||[]).length,1);
 assert.match(guide,/data-arena-dim=\{!spotlight\|\|undefined\}/);
 assert.match(css,/-webkit-tap-highlight-color:transparent/);
 assert.match(css,/\.sr157-coach \{animation:none\}/);
 assert.match(css,/:focus-visible \.sr157-coach/);
});
test('PvP renders both actual slots and equipped followers on the match ships',()=>{
 const arena=read('ArenaV72.jsx'),preview=read('ShipPreviewV34.jsx');
 assert.match(arena,/ShipPreview campaign=\{campaign\|\|neutralCampaign\} formation battleFormation/);
 assert.match(arena,/ReplayShip campaign=\{match\.replayCampaigns\?\.\[side\]\}/);
 assert.match(preview,/drawBase\(ctx,e,\{brushedSlots:battleFormation\}\)/);
 assert.match(preview,/!formation\|\|battleFormation\)for\(const u of e\.fleet\.units\)drawModule/);
 assert.match(preview,/if\(formation&&!battleFormation\)e.showSectors=false/);
});

test('PvE boss HP is above the combat field and never intercepts aiming',()=>{
 const battle=read('games/star-breaker/StarBreaker.jsx'),style=read('ArenaPveViewportV205.css');
 assert.match(battle,/ref=\{arenaRef\} className="tower-arena">\s*\{arenaPve&&started&&arenaScore&&<section/);
 assert.match(battle,/aria-valuemax=\{arenaScore.maxHp\} aria-valuenow=\{arenaScore.hp\}/);
 assert.match(style,/sr207-pve-ring-status[^}]*position:absolute[^}]*left:50%[^}]*pointer-events:none/);
});
test('PvP half-size rounds and no-upgrades guidance in all eight locales',()=>{
 const s=read('ArenaV72.jsx');
 assert.match(s,/sr85-bullet-body" r="\.34"/);
 assert.match(s,/결과를 바로 볼 수 있습니다\.\\n전투 강화 레벨은 0으로 고정됩니다/);
 assert.equal(arenaV203Rows.find(r=>r[0].includes('전투 강화 레벨은 0으로 고정됩니다.')).length,8);
});

test('every open lobby facility shares the original wheel-sector outline instead of the whole wheel',()=>{
 const shape=read('LobbyTutorialSpotlight.jsx'),story=read('StarterWalkthroughV157.jsx'),arena=read('ArenaGuideV204.jsx');
 assert.match(shape,/\.sr140-sector\[data-route\]:not\(\[data-locked\]\)/);
 assert.match(shape,/\.sr140-sector-face/);
 assert.match(shape,/vectorEffect="non-scaling-stroke"/);
 assert.match(story,/shape\?<LobbyTutorialSpotlight/); // Hangar, Lab, Skill and Daily Dungeon.
 assert.match(arena,/box\.shape\?<LobbyTutorialSpotlight/); // Arena and Fleet.
 assert.match(story,/menu:'\.sr164-menu-open:not\(:disabled\)'/); // Closed wheel still guides to Menu first.
});

test('only PvE hides the lower immediate summon button, not the upper boss toggles',()=>{
 const battle=read('games/star-breaker/StarBreaker.jsx');
 assert.match(battle,/started&&!arenaPve&&!trialId&&guideVisible\('summon'\)/);
 assert.match(battle,/const canAutoSummonHere=!trialId/);
 assert.match(battle,/aria-label="보스 자동 소환"/);
 assert.match(battle,/guideVisible\('boss'\)&&<button/);
});
