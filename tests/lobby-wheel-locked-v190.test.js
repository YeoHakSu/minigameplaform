import test from 'node:test';
import assert from 'node:assert/strict';
import {lobbyFacilityLocked,lobbyFacilityLockStage,STARTER_MILESTONES,RELEASE_FACILITY_MILESTONES} from '../src/starterProgressionV157.js';
import {lobbyWheelLockCopy} from '../src/lobbyWheelLockCopy.js';

test('charcoal wheel instructions follow the actual starter milestone and gate rules',()=>{
 for(const [id,label,msg] of [
  ['arena','아레나','2-5 스테이지 클리어 시 아레나가 열립니다.'],
  ['guild','함대','2-10 스테이지 클리어 시 함대가 열립니다.'],
  ['research','연구소','1-2 스테이지 클리어 시 연구소가 열립니다.'],
  ['trial','일일 던전','1-5 스테이지 클리어 시 일일 던전이 열립니다.'],
  ['followers','격납고','1-1 스테이지 클리어 시 격납고가 열립니다.'],
 ]) {
  const stage=lobbyFacilityLockStage([],id);
  assert.equal(stage,STARTER_MILESTONES[id]);
  assert.equal(lobbyWheelLockCopy(label,stage,'ko'),msg);
  assert.equal(lobbyFacilityLocked([],id,true),false);
  assert.equal(lobbyFacilityLockStage([],id,true),null);
 }
 assert.equal(lobbyFacilityLockStage([],'shop'),null);
 assert.equal(lobbyFacilityLockStage([1,2,5,20],'guild'),15);
 assert.equal(lobbyFacilityLockStage([1,2,5,15,20],'guild'),null);
});
test('lock instructions are available across the eight game languages',()=>{
 assert.deepEqual(RELEASE_FACILITY_MILESTONES,{arena:15,guild:20});
 const copies=['ko','en','ja','zh-CN','es','fr','de','pt'].map(locale=>lobbyWheelLockCopy('Arena',STARTER_MILESTONES.arena,locale));
 assert.equal(new Set(copies).size,8);
 assert.ok(copies.every(copy=>copy.includes('2-5')&&copy.includes('Arena')));
});
