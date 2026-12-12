import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {upgradeCost} from '../src/games/star-breaker/core/betaConfig.js';
import {upgradePlanDecision} from '../src/games/star-breaker/core/upgradeOrderV61.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const caps={damage:50,attackSpeed:50,maxHp:50,crit:50,critDamage:50,goldRate:50,regen:30};
const engine=(campaign={})=>{
  const e=new GameEngine({width:390,height:840,getContext:()=>({})},{campaign});
  e.running=true;e.state.start();e.gold=1e14;
  return e;
};
const near=(value,target)=>assert.ok(Math.abs(value-target)<1e-9,`${value} ≠ ${target}`);
test('research is independent of 40 paid levels and all seven resulting stats are correct',()=>{
  const e=engine({permanent:{...caps,goldGain:50},labV50:{upgradeCap:30}});
  assert.equal(e.totalUpgradeLevel,330);
  near(e.player.maxHp,1400);
  near(e.coreCombatStats.damage,51);
  assert.equal(e.permanent.goldGain,.5);
  for(const id of Object.keys(caps)){
    const quote=e.getShop().find(v=>v.id===id);
    assert.equal(quote.level,caps[id]);
    assert.equal(quote.battleLevel,0);
    assert.equal(quote.researchLevel,caps[id]);
    assert.equal(quote.max,caps[id]+40);
    assert.equal(quote.cost,upgradeCost(id,quote.base,0));
    const before=e.gold;
    assert.equal(e.buyUpgrade(id),true);
    assert.equal(before-e.gold,quote.cost);
    assert.equal(e.getShop().find(v=>v.id===id).cost,upgradeCost(id,quote.base,1));
    for(let i=1;i<40;i++)assert.equal(e.buyUpgrade(id),true);
    assert.equal(e.buyUpgrade(id),false);
  }
  assert.equal(e.totalUpgradeLevel,610);
  near(e.coreCombatStats.damage,91);
  near(e.coreCombatStats.attackSpeed,11.125);
  near(e.coreCombatStats.crit,.6); // 50 researched levels at 0.4 pp and 40 paid levels at 1 pp.
  near(e.coreCombatStats.critDamage,5.5);
  near(e.player.maxHp,2500);
  near(e.healRate,21);
  near(e.goldRate,9);
});

test('configured auto-upgrade targets count paid levels and use purchased-level gold pricing',()=>{
  const e=engine({permanent:{damage:10}});
  const plan=[{id:'damage',target:2}];
  const decide=()=>upgradePlanDecision(plan,e.getShop(),e.gold);
  assert.equal(decide().item.level,10);
  assert.equal(decide().item.cost,upgradeCost('damage',2,0));
  assert.equal(e.buyUpgrade('damage'),true);assert.equal(e.buyUpgrade('damage'),true);
  assert.equal(decide().kind,'done');
  assert.equal(e.shopLevels.damage,12);
});

test('legacy snapshots migrate once, preserving purchased levels, current health fraction and gold',()=>{
  const old=engine();assert.ok(old.buyUpgrade('maxHp'));assert.ok(old.buyUpgrade('damage'));old.player.hp=60;
  const snapshot=old.snapshot();delete snapshot.shopResearchLevels;
  const resumed=engine({permanent:{damage:10,maxHp:5}});resumed.restore(snapshot);
  assert.equal(resumed.getShop().find(v=>v.id==='damage').battleLevel,1);
  near(resumed.coreCombatStats.damage,12);near(resumed.player.maxHp,220);near(resumed.player.hp,110);
  assert.equal(resumed.gold,old.gold);
  const restored=engine({permanent:{damage:20,maxHp:15}});restored.restore(resumed.snapshot());
  near(restored.player.maxHp,220);near(restored.player.hp,110);near(restored.coreCombatStats.damage,12);
  assert.equal(restored.getShop().find(v=>v.id==='damage').researchLevel,10);
});


test('a full research bonus cannot change affordability or the gold charged in battle',()=>{
  const e=engine({permanent:{damage:50}});
  e.gold=1;
  assert.equal(e.buyUpgrade('damage'),false);
  assert.equal(e.gold,1);
  e.gold=2;
  assert.equal(e.buyUpgrade('damage'),true);
  assert.equal(e.gold,0);
  const next=e.getShop().find(v=>v.id==='damage');
  assert.equal(next.cost,3);
  assert.deepEqual([next.researchLevel,next.battleLevel,next.level],[50,1,51]);
  near(e.coreCombatStats.damage,52);
});
