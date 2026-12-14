import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetChatCopy} from '../src/fleetChatCopyV211.js';
test('fleet chat copy defines complete labels in eight supported locales',()=>{
 for(const key of ['ko','en','ja','zh','es','fr','de','pt']) {
  const copy=fleetChatCopy(key);
  assert.equal(Object.keys(copy).length,12);
  assert.ok(Object.values(copy).every(v=>typeof v==='string'&&v.length>0));
  assert.deepEqual(fleetChatCopy(key+'-KR'),copy);
 }
 assert.deepEqual(fleetChatCopy('invalid'),fleetChatCopy('en'));
});
