import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import {sectorBands} from '../src/games/star-breaker/core/combatModules.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
function game({pierceChance=30,outerIntercept=30,outerRing=false}={}){
 const g=new GameEngine({width:520,height:900,getContext:()=>({})},{campaignStage:200,campaign:{
  growth:{slotGachaV65:true,slotOuterUnlocked:outerRing,ringLayouts:['starter',outerRing?'starter':null]},
  labV50:{pierceChance,outerIntercept},
 }});
 g.state.start();g.running=true;return g;
}
function contact(g,offset,type='normal'){
 const v=new Enemy(g.player.x+offset,g.player.y,type);v.hp=v.maxHp=10000;v.isBoss=type==='boss';
 return v;
}
function fire(g,withResearch=true){
 g.firstShotAt=0;
 g.manualAim=true;g.aimAngle=0;
 g.autoAttack(0);
 let s=g.weaponManager.projectiles.at(-1);
 if(!withResearch){
  s=new Projectile({x:s.x,y:s.y,target:{x:s.x+1,y:s.y},damage:s.damage,speed:s.speed,radius:s.radius});
  s.moduleSecondary=true;g.weaponManager.projectiles=[s];
 }
 return s;
}
function chance(v,fn){
 const before=Math.random;let calls=0;
 Math.random=()=>{calls++;return v;};
 try{fn();return calls;}finally{Math.random=before;}
}

test('one probability trial at first normal contact and at most two hits, in travel order',()=>{
 const g=game({outerIntercept:0}),s=fire(g);
 const near=contact(g,20),middle=contact(g,28),far=contact(g,36);
 g.enemies=[far,middle,near];s.x=g.player.x+28;
 const calls=chance(.1,()=>g.checkProjectileCollisions());
 assert.equal(calls,1);assert.equal(s.researchPierce,true);assert.equal(s.piercing,1);
 assert.equal(s.hitTargets.size,2);assert.deepEqual([...s.hitTargets],[near,middle]);
 assert.equal(s.destroyed,true);assert.equal(far.hp,far.maxHp);
});
test('first boss contact, module secondary, zero research and failed roll never get a second hit',()=>{
 for(const scenario of ['boss','secondary','zero','missed roll']){
  const g=game({pierceChance:scenario==='zero'?0:30,outerIntercept:0}),s=fire(g,scenario!=='secondary');
  const a=contact(g,20,scenario==='boss'?'boss':'normal'),b=contact(g,28);
  g.enemies=[a,b];s.x=g.player.x+20;
  const calls=chance(scenario==='missed roll'?.7:.01,()=>g.checkProjectileCollisions());
  assert.equal(calls,scenario==='missed roll'?1:0,scenario);
  assert.equal(s.destroyed,true,scenario);assert.equal(s.hitTargets.size,1);
  assert.equal(b.hp,b.maxHp);
 }
});
test('outer interception respects the actual outermost edge and only boosts the original core portion',()=>{
 for(const outerRing of [false,true]){
  for(const [offset,core,boost] of [[-1,true,false],[0,true,false],[1,true,true],[1,false,false]]){
   const g=game({pierceChance:0,outerRing});
   const boundary=sectorBands(g)[outerRing?1:0].outer;
   assert.equal(Boolean(g.campaign.growth.ringLayouts[1]),outerRing);
   const shot=fire(g,core);const base=shot.damage;
   // Mimic extra damage already supplied by a slot: research does not multiply it.
   shot.damage=2*base;
   const v=contact(g,boundary+offset);g.enemies=[v];shot.x=v.x;
   g.checkProjectileCollisions();
   assert.ok(Math.abs(v.maxHp-v.hp-base*(boost?2.3:2))<1e-8);
   assert.equal(shot.damage,2*base);
  }
 }
});
test('an in-flight researched pierce retains only its one remaining hit after restore',()=>{
 const g=game({outerIntercept:0}),s=fire(g),a=contact(g,20),b=contact(g,140),c=contact(g,155);
 g.enemies=[a,b,c];s.x=a.x;chance(.1,()=>g.checkProjectileCollisions());
 assert.equal(s.destroyed,false);assert.equal(s.hitTargets.size,1);
 const after=game({outerIntercept:0});after.restore(g.snapshot());
 const [shot]=after.weaponManager.projectiles;
 assert.equal(shot.piercing,1);assert.equal(shot.hitTargets.size,1);
 shot.x=after.enemies[1].x;
 chance(.1,()=>after.checkProjectileCollisions());
 assert.equal(shot.destroyed,true);assert.equal(shot.hitTargets.size,2);
});
