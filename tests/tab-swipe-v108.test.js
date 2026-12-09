import test from 'node:test';
import assert from 'node:assert/strict';
import {tabSwipeDirection} from '../src/useSwipeTabsV108.js';

test('swipes switch adjacent tabs only for decisive horizontal gestures',()=>{
 assert.equal(tabSwipeDirection(-64,7,210),1);
 assert.equal(tabSwipeDirection(66,-8,240),-1);
 assert.equal(tabSwipeDirection(35,0,150),0);
 assert.equal(tabSwipeDirection(-64,56,230),0);
 assert.equal(tabSwipeDirection(3,89,230),0);
 assert.equal(tabSwipeDirection(-150,5,900),0);
});
