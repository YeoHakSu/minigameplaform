import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {firstSkillHoldCopy} from '../src/ResearchOnboardingCopy.js';
test('cooldown track and progress are circular, start at twelve o’clock, and preserve progress',()=>{
 const source=fs.readFileSync(new URL('../src/games/star-breaker/SkillPanelV88.jsx',import.meta.url),'utf8');
 const gauge=source.match(/<svg className="sr100-skill-cooldown"[\s\S]*?<\/svg>/)[0];
 assert.equal([...gauge.matchAll(/<circle /g)].length,2);
 assert.doesNotMatch(gauge,/<rect /);
 assert.match(gauge,/rotate\(-90 22 22\).*strokeDasharray=\{fill/);
});
test('skill practice has hold-for-details guidance in all supported languages',()=>{
 const langs=['ko','en','ja','zh-CN','es','fr','de','pt'];
 assert.equal(new Set(langs.map(firstSkillHoldCopy)).size,8);
 assert.match(firstSkillHoldCopy('ko'),/길게 누르면.*스킬 정보/);
});
