import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Player from '../src/games/star-breaker/entities/Player.js';
import {campaignContactDamage} from '../src/games/star-breaker/core/stageEconomyV77.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const build=(stage,trial=0)=>new GameEngine({width:360,height:780,getContext:()=>({})},{campaignStage:stage,campaignTrial:trial});
const enemy=(g,damage)=>({x:g.player.x,y:g.player.y,radius:15,damage,alive:true});

test('shorter recovery is limited to campaign 200 and 400; default player and dungeon remain unchanged',()=>{
 const p=new Player(0,0);p.takeDamage(10);assert.equal(p.invulnerableTime,.5);
 for(const [stage,trial,recovery] of [[1,0,.5],[199,0,.5],[200,0,.4],[201,0,.5],[399,0,.5],[400,0,.4],[401,0,.5],[200,1,.5],[400,3,.5]]){
  const g=build(stage,trial);g.enemies=[enemy(g,10),enemy(g,10)];
  g.checkPlayerCollisions();assert.equal(g.player.hp,g.player.maxHp-10);
  assert.equal(g.player.invulnerableTime,recovery);
  g.player.updateStatusEffects(.401);g.checkPlayerCollisions();
  assert.equal(g.player.hp,g.player.maxHp-(recovery===.4?20:10));
 }
});
test('a fully absorbed hit uses the same stage cooldown without changing mitigation',()=>{
 const g=build(400);g.enemies=[enemy(g,42)];g.relicShield=100;
 g.checkPlayerCollisions();assert.equal(g.player.hp,g.player.maxHp);assert.equal(g.relicShield,58);assert.equal(g.player.invulnerableTime,.4);
 g.checkPlayerCollisions();assert.equal(g.relicShield,58);
 g.player.updateStatusEffects(.4);g.checkPlayerCollisions();assert.equal(g.relicShield,16);
});
test('fixed sustained-contact comparison uses identical HP, recovery and enemy damage',()=>{
 for(const stage of [200,400]){
  const run=override=>{
   const g=build(stage);g.player.hp=g.player.maxHp=1041;
   const damage=campaignContactDamage(stage).normal;g.enemies=[enemy(g,damage),enemy(g,damage)];
   if(override)Object.defineProperty(g,'contactRecovery',{value:.5});
   let hits=0;
   for(let i=0;i<600;i++){
    g.state.elapsedTime=i/120;g.player.updateStatusEffects(1/120);
    const prior=g.player.hp;g.checkPlayerCollisions();if(g.player.hp<prior)hits++;
    g.player.heal(35.14/120);
   }
   return {hits,hp:g.player.hp};
  };
  const old=run(true),next=run(false);
  assert.ok(next.hits>old.hits);
  assert.ok(next.hp<old.hp);
 }
});
