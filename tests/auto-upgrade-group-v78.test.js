import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {stageGoldProfile} from '../src/games/star-breaker/core/stageEconomyV77.js';
import {ALL_UPGRADES,DEFAULT_UPGRADE_PLAN,UPGRADE_PLAN_STORAGE_KEY,readUpgradePlan,upgradePlanDecision} from '../src/games/star-breaker/core/upgradeOrderV61.js';

const group={id:ALL_UPGRADES,target:10};
const item=(id,level=0,max=10,cost=4,locked=false)=>({id,level,max,cost,locked,capped:level>=max});

test('all upgrades survives reload and uses the lowest affordable level, then stable stat order',()=>{
 const plan=[group,{id:'damage',target:12}];
 assert.deepEqual(readUpgradePlan({getItem:key=>key===UPGRADE_PLAN_STORAGE_KEY?JSON.stringify(plan):null}),plan);
 const shop=[item('crit',0,10,60),item('attackSpeed',3),item('damage',3,30),item('goldRate',1)];
 assert.equal(upgradePlanDecision(plan,shop,4).item.id,'goldRate');
 shop[3].level=3;
 assert.equal(upgradePlanDecision(plan,shop,4).item.id,'damage');
 const waiting=upgradePlanDecision(plan,shop,3);
 assert.equal(waiting.kind,'wait');
 assert.equal(waiting.index,0);
 assert.equal(waiting.item.id,'crit');
});

test('all upgrades skips missing, locked, already maxed or over-cap stats before advancing',()=>{
 const plan=[group,{id:'attackSpeed',target:2}];
 const shop=[item('damage',10),item('attackSpeed',1,5),item('goldRate',0,20,2,true),item('maxHp',5,5)];
 const next=upgradePlanDecision(plan,shop,4);
 assert.equal(next.kind,'buy');
 assert.equal(next.index,1);
 assert.equal(next.item.id,'attackSpeed');
 assert.deepEqual(next.skipped.map(x=>x.id),['attackSpeed','critDamage','crit','maxHp','regen','goldRate']);
});

test('fresh Stage 1: group spreads purchases, default can exhaust kill gold on attack alone',()=>{
 globalThis.window??={addEventListener(){},removeEventListener(){}};
 const fresh=()=>{
  const game=new GameEngine({width:360,height:780,getContext:()=>({})},{campaignStage:1});
  game.running=true;game.state.start();game.bossPriority=true;
  return game;
 };
 // Supply the entire fixed Stage 1 kill budget, without gold from any other source.
 // Exercise the actual shop/costs and planner without depending on a seeded clear.
 const budget=stageGoldProfile(1).target;
 const use=(game,plan)=>{
  const bought=[];let decision;
  while((decision=upgradePlanDecision(plan,game.getShop(),game.gold)).kind==='buy'){
   assert.equal(game.buyUpgrade(decision.item.id),true);
   bought.push(decision.item.id);
  }
  return {bought,decision};
 };
 const defaults=fresh();assert.equal(defaults.gold,0);defaults.gold=budget;
 const first=use(defaults,DEFAULT_UPGRADE_PLAN);
 assert.deepEqual([...new Set(first.bought)],['damage']);
 assert.equal(defaults.shopLevels.damage,6);
 assert.equal(first.decision.item.id,'damage');
 assert.equal(defaults.gold,1);
 const grouped=fresh();grouped.gold=budget;
 const second=use(grouped,[group]);
 assert.equal(grouped.shopLevels.goldRate??0,0);
 assert.ok(new Set(second.bought).size>1);
 assert.equal(second.decision.index,0);
});
