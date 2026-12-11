import assert from 'node:assert/strict';
import test from 'node:test';
import {HANGAR_TABS,hangarComingSoon,hangarSwipeV116,isOpenHangarSection} from '../src/hangarSwipeV116.js';

test('left and right swipes loop through the three available hangar views',()=>{
 const screens=[null,'followers','slots'];
 for(const [index,screen] of screens.entries()){
  const left=hangarSwipeV116(screen,1),right=hangarSwipeV116(screen,-1);
  assert.equal(left,screens[(index+1)%3]);
  assert.equal(right,screens[(index+2)%3]);
  assert.equal(hangarSwipeV116(left,-1),screen);
  assert.equal(hangarSwipeV116(right,1),screen);
  assert.equal(hangarSwipeV116(screen,0),screen);
 }
});

test('directly opening the follower tab preserves the same swipe neighbors',()=>{
 assert.equal(hangarSwipeV116('followers',1),'slots');
 assert.equal(hangarSwipeV116('followers',-1),null);
 assert.equal(hangarSwipeV116(undefined,1),'followers');
 assert.equal(hangarSwipeV116('unknown',-1),'unknown');
});

test('equipment is the visible third tab but not a reachable section',()=>{
 assert.deepEqual(HANGAR_TABS.map(t=>t.id),['followers','slots','relics']);
 assert.equal(HANGAR_TABS[2].comingSoon,true);
 assert.equal(isOpenHangarSection('relics'),false);
 assert.equal(hangarSwipeV116('relics',1),'followers');
 assert.equal(hangarSwipeV116('slots',1),null);
 assert.equal(hangarSwipeV116('slots',-1),'followers');
 for(const locale of ['ko','en','ja','zh-CN','es','fr','de','pt'])assert.ok(hangarComingSoon(locale));
});
