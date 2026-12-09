import test from 'node:test';
import assert from 'node:assert/strict';
import {getBattleSkillLoadout,isLoadoutSkillUnlocked,setBattleSkillEquipped} from '../src/games/star-breaker/core/skillLoadoutV109.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const launch=(campaign,options={})=>{
 const engine=new GameEngine({width:390,height:780,getContext:()=>({})},{campaign,...options});
 engine.running=true;engine.state.start();return engine;
};
test('loadout preserves the three old starters, permits explicit empty slots, and normalizes malformed selections',()=>{
 assert.deepEqual(getBattleSkillLoadout({}),['shockwave','gravity','orbital']);
 assert.deepEqual(getBattleSkillLoadout(normalizeCampaign({battleSkillLoadout:[]})),[]);
 assert.deepEqual(getBattleSkillLoadout({battleSkillLoadout:['repair','orbital','orbital','bogus','gravity','shockwave','barrier']}),['orbital','gravity','shockwave']);
});
test('research unlock, maximum capacity, equip order and explicit removal',()=>{
 const p=normalizeCampaign({labV50:{'skill:barrier':1}});
 assert.equal(isLoadoutSkillUnlocked(p,'barrier'),true);
 assert.equal(isLoadoutSkillUnlocked(p,'repair'),false);
 assert.equal(setBattleSkillEquipped(p,'barrier',true),p);
 const removed=setBattleSkillEquipped(p,'gravity',false);
 assert.equal(setBattleSkillEquipped(removed,'repair',true),removed);
 const selected=setBattleSkillEquipped(removed,'barrier',true);
 assert.deepEqual(getBattleSkillLoadout(normalizeCampaign(selected)),['shockwave','orbital','barrier']);
});
test('engine blocks unequipped skill and resumes with the active battle loadout',()=>{
 const researched={labV50:{'skill:barrier':1,'skill:repair':1}};
 const e=launch({...researched,battleSkillLoadout:['barrier']});
 e.player.hp=10;
 assert.equal(e.activateSkill('repair'),false);
 assert.equal(e.skillStatus.find(s=>s.id==='repair').ready,false);
 assert.equal(e.activateSkill('barrier'),true);
 const resumed=launch({...researched,battleSkillLoadout:['repair']});
 resumed.restore(JSON.parse(JSON.stringify(e.snapshot())));
 assert.deepEqual(resumed.skillLoadout,['barrier']);
 assert.equal(resumed.skillStatus.find(s=>s.id==='barrier').activeRemaining,3);
 assert.equal(resumed.activateSkill('repair'),false);
 assert.deepEqual(launch(researched,{campaignTrial:1}).skillLoadout,[]);
});
