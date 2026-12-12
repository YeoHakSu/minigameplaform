import test from 'node:test';
import assert from 'node:assert/strict';
import {DUNGEONS,DUNGEON_MAX_LEVEL,dungeonId,dungeonInfo,dungeonReturnId} from '../src/games/star-breaker/core/growthV31.js';
test('a clear selects the next tier of the same dungeon; no advance on failure or past 100',()=>{
 for(let index=0;index<DUNGEONS.length;index++){
  if(DUNGEONS[index].retired)continue;
  for(const tier of [1,33,99,100]){
   const id=dungeonId(tier,index);
   assert.equal(dungeonReturnId(id,false),id);
   const next=dungeonInfo(dungeonReturnId(id,true));
   assert.equal(next.kind,DUNGEONS[index].legacyKind);
   assert.equal(next.difficulty,Math.min(tier+1,DUNGEON_MAX_LEVEL));
  }
 }
 assert.equal(dungeonReturnId(0,true),false);
});
