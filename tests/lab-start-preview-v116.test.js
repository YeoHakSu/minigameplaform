import assert from 'node:assert/strict';
import test from 'node:test';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {labBattleStartingStat, LAB_BATTLE_START_STAT_KEYS} from '../src/games/star-breaker/core/labV50.js';
test('each of the seven research previews equals the fresh battle stat before equipment and buffs',()=>{
 const canvas={width:320,height:480,getContext:()=>null};
 const battle=campaign=>new GameEngine(canvas,{campaign,readOnlyPreview:true});
 // Changing the HP level from 17 to 18 crosses a 100-level core milestone.
 const permanent={damage:10,attackSpeed:22,critDamage:10,crit:22,maxHp:17,regen:8,goldRate:10};
 const campaign={permanent};
 const seen={};
 for(const key of LAB_BATTLE_START_STAT_KEYS) {
   const levels=[0,permanent[key],permanent[key]+1,999];
   for (const lv of levels) {
     const e=battle({permanent:{...permanent,[key]:lv}});
     const actual={...e.coreCombatStats,regen:e.healRate,goldRate:e.goldRate,maxHp:e.player.maxHp};
     assert.equal(labBattleStartingStat(campaign,key,lv),actual[key],key+' '+lv);
   }
   seen[key]=labBattleStartingStat(campaign,key,permanent[key]+1);
 }
 assert.equal(seen.maxHp,560);
 assert.equal(seen.damage,12);
 assert.equal(seen.goldRate,1.1);
 assert.equal(labBattleStartingStat(campaign,'goldGain',10),null);
});
