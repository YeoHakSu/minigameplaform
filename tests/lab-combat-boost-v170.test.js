import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {LAB_BATTLE_START_STAT_KEYS,LAB_COMBAT_BOOST_IDS,LAB_DISPLAY_TREES,labTechLevel,labBattleStartingLevels,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const all=(keys,n)=>Object.fromEntries(keys.map(key=>[key,n]));
const canvas={width:390,height:840,getContext:()=>({})};
const keys=LAB_BATTLE_START_STAT_KEYS,ids=LAB_COMBAT_BOOST_IDS;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);
const make=(labV50={},permanent=all(keys,10))=>new GameEngine(canvas,{campaign:{permanent,labV50}});
test('research starts from zero separately and persists its own timers and levels',()=>{
 const init=normalizeCampaign({permanent:all(keys,12)});
 assert.deepEqual(labBattleStartingLevels(init),all(keys,12));
 assert.deepEqual(ids.map(k=>labTechLevel(init,k)),keys.map(()=>0));
 assert.equal(scheduleLabResearch(init,'boost:damage',123455),init);
 const training={...init,labV50:{...init.labV50,startGold:1,'boost:maxHp':1}};
 const start=scheduleLabResearch(training,'boost:damage',123456);
 const next=scheduleLabResearch(start,'time',123457);
 const lab=readLabSchedule(next);
 const done=settleLabResearch(JSON.parse(JSON.stringify(next)),lab.active.endsAt+lab.queued.durationMs);
 assert.equal(labTechLevel(done,'boost:damage'),1);
 assert.equal(labTechLevel(done,'boost:critDamage'),0);
 assert.equal(labTechLevel(done,'time'),1);
 assert.deepEqual(labBattleStartingLevels(done),all(keys,12));
 assert.deepEqual(LAB_DISPLAY_TREES.find(t=>t.id==='starting').rows.flat().sort(),keys.map(k=>'stat:'+k).sort());
 assert.deepEqual(LAB_DISPLAY_TREES.find(t=>t.id==='combat').rows.flat().filter(k=>k.startsWith('boost:')).sort(),[...ids].sort());
});
test('five stats multiply by 1.5, and crit bonuses add separately at max',()=>{
 const base=make(),boost=make(all(ids,50));
 const a=base.coreCombatStats,b=boost.coreCombatStats;
 near(b.damage,a.damage*1.5);near(b.attackSpeed,a.attackSpeed*1.5);
 near(b.crit,a.crit+.20);near(b.critDamage,a.critDamage+2.50);
 near(boost.player.maxHp,base.player.maxHp*1.5);
 near(boost.hpUpgradeGain,base.hpUpgradeGain*1.5);
 near(boost.healRate,base.healRate*1.5);near(boost.goldRate,base.goldRate*1.5);
 assert.deepEqual(boost.shopLevels,base.shopLevels);
 assert.equal(boost.getShop()[0].cost,base.getShop()[0].cost);
 const max=make(all(ids,50),all(keys,50));near(max.coreCombatStats.crit,.40);
 max.shopLevels.crit+=1;near(max.coreCombatStats.crit,.41);
 max.shopLevels.crit+=200;near(max.coreCombatStats.crit,1);
});
test('saved battle keeps its HP fraction and does not stack the multiplier on reload',()=>{
 const old=make();old.player.hp=old.player.maxHp*.4;
 const initial=JSON.parse(JSON.stringify(old.snapshot()));delete initial.researchHpMultiplierV170;
 const boost=make({'boost:maxHp':50});boost.restore(initial);
 near(boost.player.maxHp,old.player.maxHp*1.5);near(boost.player.hp/boost.player.maxHp,.4);
 const again=make({'boost:maxHp':50});again.restore(JSON.parse(JSON.stringify(boost.snapshot())));
 near(again.player.maxHp,boost.player.maxHp);near(again.player.hp,boost.player.hp);
});

test('both researched crit chance tracks add 0.4 percentage points; paid battle levels keep 1 point',()=>{
 const e=make({'boost:crit':1},{crit:1});
 near(e.coreCombatStats.crit,.008);
 const crit=e.getShop().find(i=>i.id==='crit');
 assert.equal(crit.value,'+0.8%');
 assert.equal(crit.next,'+1.8%');
});
