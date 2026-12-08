import test from 'node:test';
import assert from 'node:assert/strict';
import {menuMusicScreenEnabled} from '../src/useMenuMusicV74.js';
test('menu score stays enabled in rankings and arena, but not the campaign battle',()=>{
 const home={startupReady:true,locale:'ko',firstBattlePending:false,activeGame:null};
 for(const rankingsOpen of [null,'stage','arena']) assert.equal(menuMusicScreenEnabled({...home,rankingsOpen}),true);
 for(const patch of [{activeGame:'star-breaker'},{startupReady:false},{firstBattlePending:true},{locale:null}])
  assert.equal(menuMusicScreenEnabled({...home,...patch}),false);
});
