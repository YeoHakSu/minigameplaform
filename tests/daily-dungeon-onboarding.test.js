import test from 'node:test';
import assert from 'node:assert/strict';
import {lobbyFacilityLocked} from '../src/starterProgressionV157.js';
import {dailyDungeonGuideStep,enrollDailyDungeonGuide,finishDailyDungeonGuide} from '../src/dailyDungeonOnboarding.js';
test('shop is open at launch and five ordinary lobby features unlock at their milestones in order',()=>{
 const cases=[['followers',1],['research',2],['trial',5],['arena',15],['guild',20]];
 assert.equal(lobbyFacilityLocked([], 'shop'),false);
 for(const [key,milestone] of cases){
  const before=cases.map(c=>c[1]).filter(n=>n<milestone);
  assert.equal(lobbyFacilityLocked(before,key),true,key);
  assert.equal(lobbyFacilityLocked([...before,milestone],key),false,key);
 }
 assert.equal(lobbyFacilityLocked([20],'guild'),true);
});
test('only the first genuine 1-5 win schedules an explanation; opening a dungeon never starts a run',()=>{
 const before={clear:[1,2,3,4]},after={clear:[1,2,3,4,5]},run={id:'battle',stage:5,won:true};
 for(const wrong of [{trialId:1},{won:false},{stage:6}])assert.equal(enrollDailyDungeonGuide(before,after,{...run,...wrong}),after);
 assert.equal(enrollDailyDungeonGuide(after,after,run),after);
 const p=enrollDailyDungeonGuide(before,after,run);
 assert.equal(dailyDungeonGuideStep(p),'dailyDungeonMenu');
 assert.equal(dailyDungeonGuideStep(p,{open:true}),'dailyDungeonOpen');
 assert.equal(dailyDungeonGuideStep(p,{facility:'trial'}),'dailyDungeonInfo');
 assert.equal(dailyDungeonGuideStep(finishDailyDungeonGuide(p),{facility:'trial'}),null);
});
