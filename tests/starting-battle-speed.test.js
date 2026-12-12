import assert from 'node:assert/strict';
import test from 'node:test';
import {battleOpeningSpeed,startingBattleSpeed,nextStartingBattleSpeed} from '../src/games/star-breaker/core/startingBattleSpeed.js';

test('starting speed uses only speeds unlocked for this campaign',()=>{
 assert.equal(startingBattleSpeed(),1);
 assert.equal(startingBattleSpeed({startingBattleSpeed:5}),1);
 assert.equal(nextStartingBattleSpeed({startingBattleSpeed:1}),2);
 assert.equal(nextStartingBattleSpeed({startingBattleSpeed:2}),.5);
 const researched={startingBattleSpeed:4,labV50:{speedResearchV109:true,speedResearch:2}};
 assert.equal(startingBattleSpeed(researched),4);
 assert.equal(nextStartingBattleSpeed(researched),.5);
});
test('only a fresh normal battle uses the lobby preference',()=>{
 const campaign={startingBattleSpeed:2};
 assert.equal(battleOpeningSpeed(campaign),2);
 for(const mode of ['continuing','guided','trial'])assert.equal(battleOpeningSpeed(campaign,{[mode]:true}),1);
});
