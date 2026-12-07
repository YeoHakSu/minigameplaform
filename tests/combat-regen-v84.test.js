import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const engine=campaign=>{
 const e=new GameEngine({width:360,height:780,getContext:()=>({})},{campaign});
 e.running=true;e.state.start();e.gold=500;return e;
};
const near=(v,n)=>assert.ok(Math.abs(v-n)<1e-9,`${v} ≠ ${n}`);
test('battle regen restores at 70% base contribution with unchanged lab bonus, health and preview',()=>{
 const baseline=engine(),lab=engine({permanent:{regen:5}});
 assert.equal(baseline.player.maxHp,lab.player.maxHp);
 const originalHp=lab.player.maxHp,bonus=lab.permanent.regen;
 assert.ok(bonus>0);
 near(lab.healRate,0);
 assert.equal(baseline.getShop().find(v=>v.id==='regen').next,'0.7 HP/s');
 for(const e of [baseline,lab]){assert.ok(e.buyUpgrade('regen'));assert.ok(e.buyUpgrade('regen'));}
 near(baseline.healRate,1.4);
 near(lab.healRate,1.4+2*bonus);
 assert.equal(lab.player.maxHp,originalHp);
 const saved=lab.snapshot();saved.shopLevels.fleetDamage=saved.shopLevels.regen;delete saved.shopLevels.regen;
 const restored=engine({permanent:{regen:5}});restored.restore(saved);
 near(restored.healRate,lab.healRate);
 near(restored.battleStats.healRate,lab.healRate);
 assert.equal(restored.getShop().find(v=>v.id==='regen').next,`${Number((2.1+bonus*3).toFixed(2))} HP/s`);
 restored.player.hp=originalHp/2;restored.update(.125);
 near(restored.player.hp,originalHp/2+restored.healRate*.125);
});
