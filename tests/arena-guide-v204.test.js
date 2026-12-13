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
 assert.match(read('App.jsx'),/onRankings=\{betaProfile\?undefined:\(\)=>setRankingsOpen\('stage'\)\}/);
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
