import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_AUTO_PREFERENCE_KEY,BOSS_PRIORITY_PREFERENCE_KEY,
  readBossAutoPreference,readBossPriorityPreference,writeBossAutoPreference,writeBossPriorityPreference,
} from '../src/games/star-breaker/core/bossAutoPreferenceV67.js';

const store = () => {
  const values=new Map();
  return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
};

test('boss target preference is distinct from summoning and falls back for legacy saves',()=>{
  const storage=store();
  assert.equal(readBossPriorityPreference(storage),null);
  assert.equal(readBossAutoPreference(storage),false);
  assert.notEqual(BOSS_PRIORITY_PREFERENCE_KEY,BOSS_AUTO_PREFERENCE_KEY);
  assert.equal(writeBossPriorityPreference(true,storage),true);
  assert.equal(readBossPriorityPreference(storage),true);
  assert.equal(readBossAutoPreference(storage),false);
  assert.equal(writeBossAutoPreference(true,storage),true);
  assert.equal(writeBossPriorityPreference(false,storage),false);
  assert.equal(readBossPriorityPreference(storage),false);
  assert.equal(readBossAutoPreference(storage),true);
});
