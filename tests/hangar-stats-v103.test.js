import test from 'node:test';
import assert from 'node:assert/strict';
import {hangarBaseStats} from '../src/games/star-breaker/core/hangarStatsV103.js';

test('hangar shows start stats including research without modifying the saved campaign',()=>{
 const original={permanent:{damage:10,attackSpeed:4,maxHp:2,crit:5,critDamage:3,regen:30},labEffectsV77:{stats:{damage:0,attackSpeed:0,maxHp:0,crit:0,critDamage:0,regen:0}},shopLevels:{damage:400,regen:400}};
 const saved=structuredClone(original),plain=hangarBaseStats({}),researched=hangarBaseStats(original);
 assert.deepEqual(original,saved);
 assert.deepEqual(Object.keys(researched),['damage','attackSpeed','maxHp','regen','crit','critDamage']);
 assert.ok(researched.damage>plain.damage&&researched.attackSpeed>plain.attackSpeed&&researched.maxHp>plain.maxHp);
 assert.ok(researched.crit>plain.crit&&researched.critDamage>plain.critDamage);
 assert.equal(researched.regen,9);
});
