import test from 'node:test';
import assert from 'node:assert/strict';
import {AUTO_UPGRADE_PREFERENCE_KEY,readAutoUpgradePreference,writeAutoUpgradePreference} from '../src/games/star-breaker/core/autoUpgradePreferenceV69.js';
import {upgradePlanDecision} from '../src/games/star-breaker/core/upgradeOrderV61.js';

test('automatic upgrade stays enabled across completed and waiting plans and can explicitly be turned off',()=>{
  const values=new Map();
  const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  assert.equal(readAutoUpgradePreference(storage),false);
  writeAutoUpgradePreference(true,storage);
  assert.equal(values.get(AUTO_UPGRADE_PREFERENCE_KEY),'1');
  const plan=[{id:'damage',target:2}],shop=[{id:'damage',level:0,max:10,cost:2}];
  assert.equal(upgradePlanDecision(plan,shop,0).kind,'wait');
  assert.equal(readAutoUpgradePreference(storage),true);
  assert.equal(upgradePlanDecision([],shop,2).kind,'done');
  shop[0].level=2;
  assert.equal(upgradePlanDecision(plan,shop,2).kind,'done');
  assert.equal(readAutoUpgradePreference(storage),true);
  writeAutoUpgradePreference(false,storage);
  assert.equal(readAutoUpgradePreference(storage),false);
});
