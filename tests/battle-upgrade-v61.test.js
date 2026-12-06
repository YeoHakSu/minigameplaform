import { test } from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {
  DEFAULT_UPGRADE_ORDER, normalizeUpgradeOrder, moveUpgradeOrder, nextPriorityUpgrade
} from '../src/games/star-breaker/core/upgradeOrderV61.js';
globalThis.window ??= {addEventListener(){}, removeEventListener(){}};
const engine = config => {
  const e = new GameEngine({width:400,height:620,getContext:()=>({})},config);
  e.running=true;
  e.state.start();
  return e;
};

test('Manual upgrades cap every item at 10 before research and preserve gold at the cap',()=>{
  const e = engine();
  assert.ok(e.getShop().every(item=>item.max===10));
  e.gold=1000; // Fund the cap check explicitly; fresh campaign balance is zero.
  for(let level=0;level<10;level++) assert.equal(e.buyUpgrade('damage'),true);
  const gold = e.gold;
  assert.equal(e.buyUpgrade('damage'),false);
  assert.equal(e.shopLevels.damage,10);
  assert.equal(e.gold,gold);
});

test('The first completed research level raises all battle upgrade caps to 11',()=>{
  const e = engine({campaign:{labV50:{upgradeCap:1}}});
  assert.ok(e.getShop().every(item=>item.max===11));
  e.gold=1000;
  for(let level=0;level<11;level++) assert.equal(e.buyUpgrade('damage'),true);
  assert.equal(e.buyUpgrade('damage'),false);
  assert.equal(e.shopLevels.damage,11);
});

test('A legacy auto-upgrade selection cannot buy upgrades in a restored battle',()=>{
  const saved={...engine().snapshot(),autoUpgrades:['damage','maxHp']};
  const current=engine();
  current.restore(saved);
  for(let i=0;i<12;i++) current.update(.25);
  assert.equal(current.shopLevels.damage,0);
  assert.equal(current.shopLevels.maxHp,0);
  assert.equal(current.snapshot().autoUpgrades,undefined);
});

test('Saved order validates IDs and the priority button only selects an affordable upgrade',()=>{
  assert.deepEqual(normalizeUpgradeOrder(['crit','invalid','crit']),['crit',...DEFAULT_UPGRADE_ORDER.filter(key=>key!=='crit')]);
  assert.deepEqual(moveUpgradeOrder(DEFAULT_UPGRADE_ORDER,'damage',-1),DEFAULT_UPGRADE_ORDER);
  const order=moveUpgradeOrder(DEFAULT_UPGRADE_ORDER,'attackSpeed',-1);
  assert.deepEqual(order.slice(0,2),['attackSpeed','damage']);
  const items=[{id:'attackSpeed',cost:4,locked:true},{id:'damage',cost:9},{id:'crit',cost:1,capped:true},{id:'maxHp',cost:3}];
  assert.equal(nextPriorityUpgrade(items,order,4).id,'maxHp');
  assert.equal(nextPriorityUpgrade(items,order,10).id,'damage');
  assert.equal(nextPriorityUpgrade(items,order,0),undefined);
});
