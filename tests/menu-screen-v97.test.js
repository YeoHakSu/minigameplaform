import test from 'node:test';
import assert from 'node:assert/strict';
import {menuMusicScreenEnabled} from '../src/useMenuMusicV74.js';
test('menu score stays enabled in rankings and arena, but not the campaign battle',()=>{
 const home={startupReady:true,locale:'ko',firstBattlePending:false,activeGame:null};
 for(const rankingsOpen of [null,'stage','arena']) assert.equal(menuMusicScreenEnabled({...home,rankingsOpen}),true);
 for(const patch of [{activeGame:'star-breaker'},{startupReady:false},{firstBattlePending:true},{locale:null}])
  assert.equal(menuMusicScreenEnabled({...home,...patch}),false);
});


test('Arena lobby keeps the menu music but PvP and PvE stop it through the result',async()=>{
 const {arenaCombatScene}=await import('../src/useArenaReplayMusic.js');
 const home={startupReady:true,locale:'ko',firstBattlePending:false,activeGame:null};
 for(const [state,scene] of [[{match:null,pveBattle:false},null],[{match:{id:1},pveBattle:false},'pvp'],[{match:null,pveBattle:true},'pve'],[{match:null,pveBattle:false},null]]){
  const arenaCombat=arenaCombatScene(state);
  assert.equal(arenaCombat,scene);
  assert.equal(menuMusicScreenEnabled({...home,arenaCombat}),scene===null);
 }
});
