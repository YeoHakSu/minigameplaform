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
test('starts empty even with completed research; legacy loadouts retain only explicit researched skills',()=>{
 const p={labV50:{'skill:shockwave':1,'skill:orbital':1,'skill:barrier':1}};
 assert.deepEqual(getBattleSkillLoadout({}),[]);
 assert.deepEqual(getBattleSkillLoadout(p),[]);
 assert.deepEqual(normalizeCampaign({battleSkillLoadout:['shockwave','gravity','orbital']}).battleSkillLoadout,[]);
 assert.deepEqual(normalizeCampaign({...p,battleSkillLoadout:['repair','orbital','orbital','bogus','gravity','shockwave','barrier']}).battleSkillLoadout,['orbital','shockwave','barrier']);
});
test('research unlock, maximum capacity, equip order and explicit removal',()=>{
 const p=normalizeCampaign({labV50:{'skill:barrier':1,'skill:shockwave':1,'skill:gravity':1,'skill:orbital':1},battleSkillLoadout:['shockwave','gravity','orbital']});
 assert.equal(isLoadoutSkillUnlocked(p,'barrier'),true);
 assert.equal(isLoadoutSkillUnlocked(p,'repair'),false);
 assert.equal(isLoadoutSkillUnlocked({},'gravity'),false);
 assert.equal(setBattleSkillEquipped(p,'barrier',true),p);
 const removed=setBattleSkillEquipped(p,'gravity',false);
 assert.equal(setBattleSkillEquipped(removed,'repair',true),removed);
 const selected=setBattleSkillEquipped(removed,'barrier',true);
 assert.deepEqual(getBattleSkillLoadout(normalizeCampaign(selected)),['shockwave','orbital','barrier']);
});
test('level-zero legacy snapshot cannot put skills back in battle or resume an orbital strike',()=>{
 const old=launch({labV50:{'skill:orbital':1},battleSkillLoadout:['orbital']}).snapshot();
 old.battleSkillLoadout=['shockwave','gravity','orbital'];
 old.battleSkills.pending={model:93,startedAt:0,damage:2,count:40,next:0};
 const resumed=launch({});resumed.restore(old);
 assert.deepEqual(resumed.skillLoadout,[]);
 assert.equal(resumed.skills.pending,null);
 assert.equal(resumed.skillStatus.every(s=>!s.unlocked&&!s.ready),true);
 resumed.skillLoadout=['orbital'];
 assert.equal(resumed.activateSkill('orbital'),false);
});
test('engine blocks unequipped skill and resumes with the active battle loadout',()=>{
 const researched={labV50:{'skill:barrier':1,'skill:repair':1}};
 const e=launch({...researched,battleSkillLoadout:['barrier']});
 e.state.elapsedTime=5;e.player.hp=10;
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
