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

test('PvE uses the combat HUD and manual skills, and freezes its clock during tutorial cards',()=>{
 const s=read('ArenaPveV203.jsx');
 assert.match(s,/tower-screen sr100-battle sr122-thumb-fan sr139-metallic-hud/);
 assert.match(s,/onPointerMove/);
 assert.match(s,/onQueueSkill=\{queueSkill\} manualOnly/);
 assert.match(s,/while\(!guidePaused\.current&&carry>=PVE_FRAME_SECONDS/);
 assert.match(s,/onClose\(null,true\)/);
 for(const prompt of ['다음은 PvE입니다.','처치 수가 같으면','정식 PvE에서 전투 중 나가면'])assert.equal(arenaV203Rows.find(row=>row[0].startsWith(prompt)).length,8);
});
