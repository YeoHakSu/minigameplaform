import test from 'node:test';
import assert from 'node:assert/strict';
import {combatDungeonMission} from '../src/games/star-breaker/core/dungeonCombatV64.js';
import {dungeonCombatText} from '../src/dungeonCombatCopyV64.js';
import {DUNGEONS,dungeonId,dungeonInfo} from '../src/games/star-breaker/core/growthV31.js';

test('all five combat objective labels and actual deadlines work in all eight languages',()=>{
  for(const locale of ['ko','en','ja','zh-CN','es','fr','de','pt']){
    const goals=new Set(DUNGEONS.map((_,i)=>{
      const info=dungeonInfo(dungeonId(1,i));
      const mission=combatDungeonMission(info);
      const label=dungeonCombatText(mission.mode,locale,{goal:mission.goal});
      const timer=dungeonCombatText('limit',locale,{seconds:mission.limit});
      assert.ok(label);
      assert.match(timer,new RegExp(String(mission.limit)));
      return label;
    }));
    assert.equal(goals.size,5);
  }
});
