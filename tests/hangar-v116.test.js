import assert from 'node:assert/strict';
import test from 'node:test';
import {hangarSwipeV116} from '../src/hangarSwipeV116.js';

test('left and right swipes loop through all four adjacent hangar views',()=>{
 const screens=[null,'relics','followers','slots'];
 for(const [index,screen] of screens.entries()){
  const left=hangarSwipeV116(screen,1),right=hangarSwipeV116(screen,-1);
  assert.equal(left,screens[(index+1)%4]);
  assert.equal(right,screens[(index+3)%4]);
  assert.equal(hangarSwipeV116(left,-1),screen);
  assert.equal(hangarSwipeV116(right,1),screen);
  assert.equal(hangarSwipeV116(screen,0),screen);
 }
});

test('directly opening the follower tab preserves the same swipe neighbors',()=>{
 assert.equal(hangarSwipeV116('followers',1),'slots');
 assert.equal(hangarSwipeV116('followers',-1),'relics');
 assert.equal(hangarSwipeV116(undefined,1),'relics');
 assert.equal(hangarSwipeV116('unknown',-1),'unknown');
});
