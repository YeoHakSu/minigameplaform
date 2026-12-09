import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const engine=campaign=>{
 const e=new GameEngine({width:360,height:780,getContext:()=>({})},{campaign});
 e.running=true;e.state.start();e.gold=500;return e;
};
const near=(v,n)=>assert.ok(Math.abs(v-n)<1e-9,`${v} ≠ ${n}`);
test('battle regen restores at 0.3 HP/s per level, with research as starting levels and no multiplier',()=>{
 const baseline=engine(),lab=engine({permanent:{regen:5}});
 assert.equal(baseline.player.maxHp,lab.player.maxHp);
 const originalHp=lab.player.maxHp;
 near(lab.healRate,1.5);
 assert.equal(baseline.getShop().find(v=>v.id==='regen').next,'0.3 HP/s');
 for(const e of [baseline,lab]){assert.ok(e.buyUpgrade('regen'));assert.ok(e.buyUpgrade('regen'));}
 near(baseline.healRate,.6);
 near(lab.healRate,2.1);
 assert.equal(lab.player.maxHp,originalHp);
 const saved=lab.snapshot();
 const restored=engine({permanent:{regen:6}});restored.restore(saved);
 near(restored.healRate,lab.healRate);
 assert.equal(restored.getShop().find(v=>v.id==='regen').researchLevel,5);
 near(restored.battleStats.healRate,lab.healRate);
 assert.equal(restored.getShop().find(v=>v.id==='regen').next,'2.4 HP/s');
 restored.player.hp=originalHp/2;restored.update(.125);
 near(restored.player.hp,originalHp/2+restored.healRate*.125);
 delete saved.shopResearchLevels;
 saved.shopLevels.fleetDamage=2;delete saved.shopLevels.regen;
 const legacy=engine({permanent:{regen:5}});legacy.restore(saved);
 near(legacy.healRate,2.1);
});
