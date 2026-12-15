import test from 'node:test';
import assert from 'node:assert/strict';
import {battleGoldAmount} from '../src/walletAmountsV58.js';

test('battle gold HUD suppresses tiny residual decimals while retaining readable and compact values',()=>{
 for(const locale of ['ko','en','ja','zh-CN','es','fr','de','pt']){
  const local=value=>value.toLocaleString(locale);
  assert.deepEqual(battleGoldAmount(.1+.2-.3,locale),{shown:'0',exact:'0'});
  assert.equal(battleGoldAmount(.004,locale).shown,'0');
  assert.equal(battleGoldAmount(.04,locale).shown,'0');
  assert.equal(battleGoldAmount(12.9999,locale).shown,local(12.9));
  assert.equal(battleGoldAmount(999.999,locale).shown,local(999.9));
  assert.deepEqual(battleGoldAmount(12.34,locale),{shown:local(12.3),exact:local(12.3)});
  assert.equal(battleGoldAmount(12,locale).shown,'12');
  assert.equal(battleGoldAmount(1000,locale).shown,'1k');
  assert.equal(battleGoldAmount(101100,locale).shown,local(101.1)+'k');
  assert.equal(battleGoldAmount(1100000,locale).shown,local(1.1)+'m');
 }
});
