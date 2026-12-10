import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {BOSS_INTERVAL} from '../src/games/star-breaker/core/balance.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import {finalThreatLevel,finalThreatWarning} from '../src/games/star-breaker/core/finalThreatV90.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=(trial=0)=>new GameEngine({width:360,height:780,getContext:()=>({})},{campaignStage:1,campaignTrial:trial});
const atFinal=()=>{
 const engine=make();engine.running=true;engine.state.start();
 engine.state.elapsedTime=962;engine.bossSpawnCount=6;
 assert.ok(engine.quickBoss());assert.equal(engine.enemies.at(-1).colorId,'purple');
 assert.equal(engine.nextBossTime,962+BOSS_INTERVAL);
 return engine;
};

test('threat begins 60 seconds after the actual purple spawn; every 30 seconds adds a step',()=>{
 const engine=make();engine.state.elapsedTime=9999;engine.bossSpawnCount=6;
 assert.equal(engine.finalThreatLevel,0);
 const final=atFinal();
 for(const [offset,level] of [[0,0],[59.999,0],[60,1],[89.999,1],[90,2],[120,3],[180,5]]){
  final.state.elapsedTime=962+offset;assert.equal(final.finalThreatLevel,level);
 }
 assert.equal(finalThreatLevel({elapsedTime:1000,nextBossTime:30,bossSpawnCount:7,campaignTrial:1}),0);
});

test('actual contact increases identically for normal and bosses without changing their base attack or HP',()=>{
 for(const isBoss of [false,true])for(const [offset,loss] of [[59,10],[60,11],[90,12],[120,13]]){
  const e=atFinal();
  if(!isBoss)e.spawnEnemy({type:'normal'});
  const enemy=e.enemies.at(-1);e.enemies=[enemy];enemy.x=e.player.x;enemy.y=e.player.y;enemy.damage=10;
  const hp=enemy.hp,own=e.player.hp;e.state.elapsedTime=962+offset;
  e.checkPlayerCollisions();
  assert.ok(Math.abs(own-e.player.hp-loss)<1e-9,JSON.stringify({isBoss,offset,loss,damage:own-e.player.hp}));
  assert.equal(enemy.hp,hp);assert.equal(enemy.damage,10);
 }
});

test('pause cannot announce; legacy and current saves reuse the final spawn time; warning occurs once',()=>{
 const e=atFinal(),last=e.nextBossTime;
 e.state.elapsedTime=1020;e.speed=5;e.state.paused=true;e.update(2);assert.equal(e.state.elapsedTime,1020);assert.equal(e.takeFinalThreatWarning(),0);
 e.state.paused=false;e.update(.25);assert.equal(e.nextBossTime,last);
 const old=e.snapshot();delete old.finalThreatWarned;
 const restored=make();restored.running=true;restored.restore(old);assert.equal(restored.finalThreatLevel,0);
 restored.state.elapsedTime=1022;assert.equal(restored.takeFinalThreatWarning(),1);
 assert.equal(restored.takeFinalThreatWarning(),0);
 const again=make();again.running=true;again.restore(restored.snapshot());again.state.elapsedTime=1052;
 assert.equal(again.finalThreatLevel,2);assert.equal(again.takeFinalThreatWarning(),0);
 assert.match(finalThreatWarning('ko',2,true),/\+20%.*보라색/);
 assert.match(finalThreatWarning('ko',2,false),/남은 보스/);
});

test('orbital contact subtracts exactly the cast attack, leaving HP and shield rules intact',()=>{
 const e=atFinal(),boss=e.enemies.at(-1),before=boss.hp;
 // This fixture exercises contact damage after the boss has entered the view.
 Object.assign(boss,{x:e.player.x+180,y:e.player.y,enteringView:false});
 boss.fleetVulnerable=1;boss.fleetVulnerability=1;
 boss.addStatusEffect({id:'weaken',duration:10,value:.3});
 boss.trialArmor=1;
 const shoot=()=>{
  const p=new Projectile({x:boss.x,y:boss.y,target:e.player,damage:7});
  p.orbitalShot=true;e.weaponManager.projectiles=[p];e.enemies=[boss];
  e.checkProjectileCollisions();assert.ok(p.destroyed);
 };
 shoot();
 assert.equal(boss.trialArmor,0);assert.equal(boss.hp,before);
 shoot();
 assert.equal(boss.hp,before-7);
 assert.equal(e.damageStats['궤도 지원'],8);
});
