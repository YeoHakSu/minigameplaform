import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import { normalizeCampaign, statResearchBonus } from '../src/games/star-breaker/core/campaignV30.js';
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
test('V87 base critical hit is 1x and battle +5pp and research +10pp are additive',()=>{
 const p=fresh(); p.permanent.critDamage=30;
 assert.equal(statResearchBonus(p,'critDamage',0),0);
 assert.equal(statResearchBonus(p,'critDamage',1),.10);
 assert.equal(statResearchBonus(p,'critDamage',30),3);
 assert.equal(engine({campaign:fresh()}).coreCombatStats.critDamage,1);
 const e=engine({campaign:p});
 e.shopLevels.critDamage=10;
 assert.equal(e.coreCombatStats.critDamage,4.5);
});
test('Display and actual PvE stats share both research bonuses before and after battle upgrades',()=>{
 const p=fresh(); p.permanent.damage=17; p.permanent.attackSpeed=30;
 const e=engine({campaign:p}); e.running=true; e.state.start(); e.state.level=7; e.gold=10000;
 assert.equal(e.coreCombatStats.damage,1.34);
 const base=engine({campaign:fresh()});
 assert.equal(e.coreCombatStats.attackSpeed,base.coreCombatStats.attackSpeed*1.6);
 const before=e.getShop().find(x=>x.id==='damage');
 assert.equal(e.buyUpgrade('damage'),true);
 assert.equal(before.next,e.getShop().find(x=>x.id==='damage').value);
 assert.equal(e.coreCombatStats.damage,2.68);
 assert.equal(Number(before.next),2.7);
 assert.equal(e.buyUpgrade('attackSpeed'),true);
 base.running=true;base.state.start();base.gold=10000;
 assert.equal(base.buyUpgrade('attackSpeed'),true);
 assert.equal(e.weaponManager.weapons.laser.cooldown,base.weaponManager.weapons.laser.cooldown);
 assert.equal(e.coreCombatStats.attackSpeed,1.6/e.weaponManager.weapons.laser.cooldown);
});

test('V87 restores a current-format snapshot without erasing gold, upgrades or XP',()=>{
 const p=fresh();p.permanent.critDamage=30;
 const a=engine({campaign:p});
 a.running=true;a.state.start();a.gold=1200;a.state.level=7;a.state.xp=13;
 assert.ok(a.buyUpgrade('damage'));
 for(let i=0;i<10;i++)assert.ok(a.buyUpgrade('critDamage'));
 const save=JSON.parse(JSON.stringify(a.snapshot()));
 const b=engine({campaign:p});b.restore(save);
 assert.equal(b.state.level,7);
 assert.equal(b.state.xp,13);
 assert.equal(b.gold,a.gold);
 assert.deepEqual(b.shopLevels,a.shopLevels);
 assert.equal(b.coreCombatStats.critDamage,4.5);
 assert.equal(b.coreCombatStats.damage,a.coreCombatStats.damage);
});
