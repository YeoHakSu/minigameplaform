import test from 'node:test';
import assert from 'node:assert/strict';
import {facilityUnlockedByClear,STARTER_MILESTONES,RELEASE_FACILITY_MILESTONES} from '../src/starterProgressionV157.js';
test('facility milestones gate the first real unlock clear, not replays, losses or dungeons',()=>{
 assert.deepEqual(RELEASE_FACILITY_MILESTONES,{arena:15,guild:20});
 for(const stage of [STARTER_MILESTONES.arena,STARTER_MILESTONES.guild]){
  const before={clear:Array.from({length:stage-1},(_,i)=>i+1)};
  const after={clear:[...before.clear,stage]};
  const win={stage,won:true};
  assert.equal(facilityUnlockedByClear(before,after,win),true);
  assert.equal(facilityUnlockedByClear(after,after,win),false);
  assert.equal(facilityUnlockedByClear(before,before,win),false);
  assert.equal(facilityUnlockedByClear(before,after,{...win,won:false}),false);
  assert.equal(facilityUnlockedByClear(before,after,{...win,trialId:101}),false);
  assert.equal(facilityUnlockedByClear({...before,betaV76:true},after,win),false);
  assert.equal(facilityUnlockedByClear(before,after,{...win,stage:stage+1}),false);
 }
});
