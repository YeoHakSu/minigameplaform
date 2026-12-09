import test from 'node:test';
import assert from 'node:assert/strict';
import {aiUpgradeCopy} from '../src/games/star-breaker/aiUpgradeCopyV92.js';
import {nextUpgradeMode} from '../src/games/star-breaker/core/autoUpgradeV92.js';

test('V108 distinguishes the fixed order, adaptive upgrade, and disabled mode in Korean',()=>{
  assert.equal(aiUpgradeCopy('ko','plan').modeLabel,'순서 강화');
  assert.equal(aiUpgradeCopy('ko','ai').modeLabel,'자동 강화');
  assert.equal(aiUpgradeCopy('ko','ai').status,'ON');
  assert.equal(aiUpgradeCopy('ko','manual').status,'OFF');
  assert.deepEqual(['manual','plan','ai'].map(nextUpgradeMode),['plan','ai','manual']);
});
