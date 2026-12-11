import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import {autoTargetsCovered,rememberAutoShot} from '../src/games/star-breaker/core/autoShotBudget.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=()=>{
 const e=new GameEngine({width:960,height:1000,getContext:()=>({})},{campaignStage:1});
 e.firstShotAt=0;
 return e;
};
const enemy=(e,dx,dy,hp)=>Object.assign(new Enemy(e.player.x+dx,e.player.y+dy,'normal'),{hp,radius:20,motionX:0,motionY:0});
const fire=e=>{e.weaponManager.weapons.laser.cooldownRemaining=0;e.autoAttack(.01);return e.weaponManager.projectiles.at(-1);};
test('a lethal in-flight shot frees automatic aim for another enemy, or holds fire if no one else is visible',()=>{
 const e=make(),a=enemy(e,120,0,1),b=enemy(e,0,190,100);
 e.enemies=[a,b];
 const first=fire(e),next=fire(e);
 assert.equal(first.dx,1);
 assert.ok(Math.abs(next.dx)<1e-9);
 assert.equal(a.hp,1);
 e.enemies=[a];
 const n=e.weaponManager.projectiles.length;fire(e);assert.equal(e.weaponManager.projectiles.length,n);
 first.destroy();fire(e);assert.equal(e.weaponManager.projectiles.length,n+1);
});
test('nonlethal shots still stack and manual fire is never held',()=>{
 const e=make(),a=enemy(e,120,0,10);e.enemies=[a];
 const first=fire(e);const next=fire(e);
 assert.equal(next.dx,1);assert.notEqual(first,next);
 a.hp=1;e.manualAim=true;e.aimAngle=0;
 const manual=fire(e);assert.notEqual(manual,next);assert.equal(manual.dx,1);
});
test('a missed, blocked, expiring or shielded shot cannot reserve lethal damage',()=>{
 const e=make(),a=enemy(e,150,0,1);e.enemies=[a];
 const p=fire(e),covered=(...victims)=>autoTargetsCovered([p],victims);
 assert(covered(a).has(a));
 a.motionY=500;assert(!covered(a).has(a));a.motionY=0;
 const b=enemy(e,70,0,90);assert(!covered(a,b).has(a));
 a.trialArmor=1;assert(!covered(a).has(a));a.trialArmor=0;
 p.lifetime=.01;assert(!covered(a).has(a));
});
test('real hit damage is unchanged; shots under a pending conversion use the conservative baseline',()=>{
 const e=make(),a=enemy(e,100,0,3);e.enemies=[a];
 const p=fire(e);p.damage=6;p.researchBaseDamage=1;
 rememberAutoShot(p,a);assert(!autoTargetsCovered([p],[a]).has(a));
 p.sectorPending=false;assert(autoTargetsCovered([p],[a]).has(a));
 p.x=a.x;p.y=a.y;e.checkProjectileCollisions();assert.equal(a.hp,0);
 assert.equal(e.enemies.some(v=>v===a),false);
});
