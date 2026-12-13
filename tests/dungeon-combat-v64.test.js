import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {combatDungeonMission} from '../src/games/star-breaker/core/dungeonCombatV64.js';
import {dungeonInfo,dungeonAllowed} from '../src/games/star-breaker/core/growthV31.js';
import {finishCampaign} from '../src/games/star-breaker/core/campaignV30.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const begin=(id,width=390,height=550)=>{
 let now=0;
 const game=new GameEngine({width,height,getContext:()=>({})},{campaignTrial:id,trialClock:()=>now});
 game.running=true;game.state.start();assert.equal(game.startTrial(id),true);
 return [game,(ms)=>{now=ms;return now;}];
};

test('V64 retains every dungeon ID and reward but gives each one a distinct combat mission',()=>{
 const ids=[1,2,4,3,5];
 assert.deepEqual(ids.map(id=>combatDungeonMission(dungeonInfo(id)).mode),['boss','bosses','kills','survive','armor']);
 for(let id=1;id<=50;id++){
  const dungeon=dungeonInfo(id),mission=combatDungeonMission(dungeon);
  assert.equal(mission.limit,mission.mode==='survive'?25:30);
  assert.ok(dungeon.amount>0);
  assert.ok(mission.goal>0);
 }
});

test('one real boss starts outside view and its defeat resolves a single clear',()=>{
 const [game]=begin(1);
 const [boss]=game.enemies;
 assert.equal(game.enemies.length,1);
 assert.ok(boss.isBoss);assert.equal(boss.trialArmor,0);assert.equal(boss.trialId,1);
 assert.ok(boss.enteringView);
 assert.equal(game.targetVisible(boss),false);
 assert.equal(game.startTrial(1),false);
 game.defeatEnemy(boss);game.defeatEnemy(boss);game.updateTrials();
 assert.equal(game.trialProgress.value,1);
 assert.equal(game.trialProgress.status,'won');
 assert.equal(game.campaignWon,true);
});

test('four distinct combat bosses launch outside camera view; the first three kills do not clear',()=>{
 const [game]=begin(2);
 game.state.elapsedTime=4;game.spawnTrialCombat(0);
 assert.equal(game.enemies.length,4);
 assert.equal(new Set(game.enemies.map(b=>b.colorId)).size,4);
 assert.ok(game.enemies.every(b=>b.enteringView&&!game.targetVisible(b)));
 for(const enemy of game.enemies.slice(0,3)){
  game.defeatEnemy(enemy);
  assert.equal(game.trialProgress.status,'active');
 }
 game.defeatEnemy(game.enemies[3]);
 assert.equal(game.trialProgress.value,4);
 assert.equal(game.trialProgress.status,'won');
});

test('kill quota requires plentiful weak ordinary enemies and stops immediately on exact quota',()=>{
 const [game]=begin(4);
 const quota=game.trialProgress.goal;
 while(game.enemies.length<quota)game.spawnTrialCombat(.4);
 assert.ok(game.enemies.every(e=>e.dungeonNormal&&!e.isBoss&&e.type==='normal'&&e.hp===game.dungeonMission.normal.hp));
 for(const enemy of game.enemies.slice(0,quota-1))game.defeatEnemy(enemy);
 assert.equal(game.trialProgress.value,quota-1);assert.equal(game.campaignWon,false);
 game.defeatEnemy(game.enemies[quota-1]);
 assert.equal(game.trialProgress.value,quota);
 assert.equal(game.campaignWon,true);
});

test('survival counts down at current speed, without retroactively applying between speed changes',()=>{
 const [game,clock]=begin(3);
 clock(2_000);assert.equal(game.trialProgress.remaining,23);
 assert.equal(game.setSpeed(2),2);
 clock(5_000);assert.equal(game.trialProgress.remaining,17);
 clock(13_499);game.updateTrials();assert.equal(game.campaignWon,false);
 clock(13_500);game.updateTrials();assert.equal(game.trialProgress.status,'won');
 assert.equal(game.trialProgress.value,25);
});

test('manual pause freezes countdown, including while backgrounded; resume keeps the exact remainder',()=>{
 const [game,clock]=begin(3);game.setSpeed(2);
 clock(2_000);game.pause();assert.equal(game.trialProgress.value,4);
 clock(42_000);game.onTrialVisibility();assert.equal(game.trialProgress.remaining,21);
 game.setSpeed(1);game.resume();
 clock(62_999);game.updateTrials();assert.equal(game.trialProgress.status,'active');
 clock(63_000);game.updateTrials();assert.equal(game.trialProgress.status,'won');
});

test('app switching without manual pause counts at the current speed for survival and boss timeouts',()=>{
 const before=globalThis.document;
 try{
  globalThis.document={visibilityState:'visible',addEventListener(){},removeEventListener(){}};
  const [survival,tick]=begin(3);survival.setSpeed(2);tick(2_000);
  globalThis.document.visibilityState='hidden';survival.onTrialVisibility();
  tick(7_000);globalThis.document.visibilityState='visible';survival.onTrialVisibility();
  assert.equal(survival.trialProgress.remaining,11);
  tick(12_500);survival.updateTrials();assert.equal(survival.trialProgress.status,'won');
  const [boss,clock]=begin(1);boss.setSpeed(2);globalThis.document.visibilityState='hidden';
  clock(15_000);globalThis.document.visibilityState='visible';boss.onTrialVisibility();
  assert.equal(boss.trialProgress.failure,'timeout');
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}
});

test('shield boss shields actually absorb hits and boss timeout wins over a late kill',()=>{
 const [game]=begin(5),boss=game.enemies[0],hp=boss.hp,armor=boss.trialArmor;
 assert.ok(armor>0);
 for(let i=0;i<armor;i++){assert.equal(boss.takeDamage(999),false);assert.equal(boss.hp,hp);}
 assert.equal(boss.trialArmor,0);assert.ok(boss.takeDamage(999));game.awardEnemy(boss);
 assert.equal(game.trialProgress.status,'won');
 const [late,clock]=begin(5);
 clock(30_001);late.defeatEnemy(late.enemies[0]);
 assert.equal(late.trialProgress.failure,'timeout');
 assert.equal(late.trialProgress.value,0);
 assert.equal(late.finishTrial(true),false);
 assert.equal(late.trialProgress.status,'failed');
});

test('normal arena controls clear all five tier-1 dungeons with fresh gear and 40 gold',()=>{
 for(const id of [1,2,3,4,5]){
  const random=Math.random;let seed=27;
  try{
   Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
   const [game,clock]=begin(id);
   assert.equal(game.gold,40);
   const order=id===3?['maxHp','attackSpeed','regen','damage']:id===4?['attackSpeed','damage','attackSpeed','maxHp']:['damage','attackSpeed'];
   for(let frame=0;frame<=1_800&&!game.state.gameOver;frame++){
    clock(frame*1_000/60);
    if(frame%9===0)game.buyUpgrade(order[frame/9%order.length]);
    game.update(1/60);
   }
   assert.equal(game.trialProgress.status,'won','dungeon '+id+' using normal battle shooting and purchases');
  }finally{Math.random=random;}
 }
});

test('engine clears feed existing single-award rewards; failures never spend a try',()=>{
 const now=Date.now();
 const [game]=begin(1);game.defeatEnemy(game.enemies[0]);
 const run={id:game.runId,stage:1,trialId:1,won:game.campaignWon,kills:0,bosses:0,seconds:1};
 const failed=finishCampaign(null,{...run,id:run.id+'-failed-attempt',won:false},now);
 assert.equal(failed.growth.used[0],0);
 const clear=finishCampaign(failed,run,now);
 assert.equal(clear.growth.used[0],1);
 assert.equal(clear.growth.coins,failed.growth.coins+9000);
 assert.equal(clear.growth.relicTickets,failed.growth.relicTickets);
 assert.equal(dungeonAllowed(clear.growth,6,now),true);
 assert.equal(finishCampaign(clear,run,now).growth.used[0],1);
});

test('V86 references tier × 10 + 1 without truncating late dungeon scaling at campaign cap',()=>{
 const ids=[1,2,3,4,5];
 for(const tier of [1,10,49,50,100]){
  const [one,four,survive,kills,armor]=ids.map(id=>combatDungeonMission(dungeonInfo((tier-1)*5+id)));
  assert.ok([one,four,survive,kills,armor].every(x=>x.referenceStage===tier*10+1&&x.limit<=30));
  assert.equal(one.bossHp,four.bossHp*4*.8);
  assert.ok(kills.goal < kills.normal.initial+Math.floor((kills.limit-5)/kills.normal.interval));
 }
 const one=(tier)=>combatDungeonMission(dungeonInfo((tier-1)*5+1));
 assert.ok(one(100).bossHp>one(50).bossHp);
 assert.ok(one(100).bossDamage>one(50).bossDamage);
 const [game]=begin(496);
 assert.equal(game.enemies[0].maxHp,one(100).bossHp);
});

test('research base pays rising in-battle gold per boss without changing the separate clear reward',()=>{
 for(const [tier,base] of [[1,50],[2,51],[50,99],[100,149]]){
  const id=(tier-1)*5+2,[game]=begin(id);
  const original=game.gold;
  const boss=game.enemies[0];
  game.defeatEnemy(boss);
  assert.equal(game.gold-original,base);
  assert.equal(dungeonInfo(id).amount,20*tier);
 }
 const [other]=begin(496),before=other.gold;
 other.defeatEnemy(other.enemies[0]);assert.equal(other.gold-before,50);
});

test('dungeon auto summon may advance the next scheduled boss, not add any extra bosses',()=>{
 const [game]=begin(2);game.autoBossSummon=true;
 for(let i=0;i<4;i++){
  game.spawnTrialCombat(0);
  const alive=game.enemies.filter(e=>e.isBoss&&e.alive);
  assert.equal(alive.length,1);
  game.defeatEnemy(alive[0]);
 }
 assert.equal(game.trialBossesSpawned,4);
 assert.equal(game.campaignWon,true);
});
test('supply depot boss uses exactly 80% of total research base boss HP for every matching tier',()=>{
 for(let tier=1;tier<=100;tier++){
  const base=(tier-1)*5;
  const depot=combatDungeonMission(dungeonInfo(base+1)),research=combatDungeonMission(dungeonInfo(base+2));
  assert.equal(research.bosses.length,4);
  assert.equal(depot.bossHp,research.bossHp*research.bosses.length*.8);
 }
});

test('Follower Supply Base requires exactly 31 kills at all 100 tiers',()=>{
 for(let tier=1;tier<=100;tier++){
  const id=(tier-1)*5+4,mission=combatDungeonMission(dungeonInfo(id));
  assert.equal(mission.mode,'kills');
  assert.equal(mission.goal,31);
 }
});
