import assert from 'node:assert/strict';
import test from 'node:test';
import {hangarSwipeV116} from '../src/hangarSwipeV116.js';
test('overview stays the midpoint and gear and slots both swipe directly back to overview',()=>{
 assert.equal(hangarSwipeV116(null,1),'relics');
 assert.equal(hangarSwipeV116(null,-1),'slots');
 assert.equal(hangarSwipeV116('relics',-1),null);
 assert.equal(hangarSwipeV116('slots',1),null);
 assert.equal(hangarSwipeV116('relics',1),'relics');
 assert.equal(hangarSwipeV116('slots',-1),'slots');
 assert.equal(hangarSwipeV116('followers',1),'relics');
 assert.equal(hangarSwipeV116('followers',-1),'slots');
 assert.equal(hangarSwipeV116('followers',0),'followers');
});
