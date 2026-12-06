import test from 'node:test';
import assert from 'node:assert/strict';
import {BOSS_AUTO_PREFERENCE_KEY,readBossAutoPreference,writeBossAutoPreference} from '../src/games/star-breaker/core/bossAutoPreferenceV67.js';

test('boss automatic summon uses one legacy-compatible preference, off by default',()=>{
  const values=new Map();
  const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  assert.equal(readBossAutoPreference(storage),false);
  assert.equal(writeBossAutoPreference(true,storage),true);
  assert.equal(values.get(BOSS_AUTO_PREFERENCE_KEY),'1');
  assert.equal(readBossAutoPreference(storage),true);
  assert.equal(writeBossAutoPreference(false,storage),false);
  assert.equal(readBossAutoPreference(storage),false);
});

test('unavailable storage defaults to off and does not break the current toggle',()=>{
  const blocked={getItem(){throw Error('Unavailable');},setItem(){throw Error('Unavailable');}};
  assert.equal(readBossAutoPreference(blocked),false);
  assert.equal(writeBossAutoPreference(true,blocked),true);
});
