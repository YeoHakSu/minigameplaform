import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import { normalizeCampaign } from '../src/games/star-breaker/core/campaignV30.js';
globalThis.window ??= {addEventListener(){},removeEventListener(){}};
const engine=config=>new GameEngine({width:360,height:780,getContext:()=>({})},config);
const fresh=()=>normalizeCampaign({});

test('V87 internal XP level no longer multiplies attack or leaks to battle stats',()=>{
 const e=engine({campaign:fresh()}), before=e.coreCombatStats.damage;
 e.state.level=7; assert.equal(e.coreCombatStats.damage,before);
 e.state.level=60; assert.equal(e.coreCombatStats.damage,before);
 assert.equal(Object.hasOwn(e.battleStats,'level'),false);
 assert.ok(Object.hasOwn(e.state,'xp'));
});
test('Critical damage is 1x at level 0 and adds 5 points per combined level',()=>{
 const p=fresh();p.permanent.critDamage=30;
 assert.equal(engine({campaign:fresh()}).coreCombatStats.critDamage,1);
 const e=engine({campaign:p});e.running=true;e.state.start();e.gold=1e5;
 assert.equal(e.coreCombatStats.critDamage,2.5);
 for(let i=0;i<10;i++)assert.ok(e.buyUpgrade('critDamage'));
 assert.equal(e.coreCombatStats.critDamage,3);
});
test('Display and actual PvE stats share combined levels before and after battle upgrades',()=>{
 const p=fresh();p.permanent.damage=17;p.permanent.attackSpeed=30;
 const e=engine({campaign:p});e.running=true;e.state.start();e.state.level=7;e.gold=10000;
 assert.equal(e.coreCombatStats.damage,18);
 assert.equal(e.coreCombatStats.attackSpeed,4.375);
 const before=e.getShop().find(x=>x.id==='damage');
 assert.equal(e.buyUpgrade('damage'),true);
 assert.equal(before.next,e.getShop().find(x=>x.id==='damage').value);
 assert.equal(e.coreCombatStats.damage,19);assert.equal(Number(before.next),19);
 const speed=e.getShop().find(x=>x.id==='attackSpeed');
 assert.equal(e.buyUpgrade('attackSpeed'),true);
 assert.equal(speed.next,e.getShop().find(x=>x.id==='attackSpeed').value);
 assert.ok(Math.abs(e.coreCombatStats.attackSpeed-4.4875)<1e-9);
});

test('V87 restores a current-format snapshot without erasing gold, upgrades or XP',()=>{
 const p=fresh();p.permanent.critDamage=30;
 const a=engine({campaign:p});
 a.running=true;a.state.start();a.gold=12000;a.state.level=7;a.state.xp=13;
 assert.ok(a.buyUpgrade('damage'));
 for(let i=0;i<10;i++)assert.ok(a.buyUpgrade('critDamage'));
 const save=JSON.parse(JSON.stringify(a.snapshot()));
 const b=engine({campaign:p});b.restore(save);
 assert.equal(b.state.level,7);
 assert.equal(b.state.xp,13);
 assert.equal(b.gold,a.gold);
 assert.deepEqual(b.shopLevels,a.shopLevels);
 assert.equal(b.coreCombatStats.critDamage,3);
 assert.equal(b.coreCombatStats.damage,a.coreCombatStats.damage);
});
