import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};

test('same-volley collisions have individual damage popups, a miss does not create one',()=>{
 const game=new GameEngine({width:390,height:550,getContext:()=>({})});
 const target=new Enemy(195,100,'boss');
 target.hp=target.maxHp=100;
 target.colorId='orange';
 game.enemies=[target];
 const shot=(x,damage)=>new Projectile({x,y:100,target,damage});
 game.weaponManager.projectiles=[shot(194,2.25),shot(196,1.75),shot(10,2.25)];
 game.checkProjectileCollisions();
 assert.equal(target.hp,96);
 assert.deepEqual(game.damageEffects.map(({amount,lane})=>[amount,lane]),[[2.25,0],[1.75,1]]);
 assert.equal(game.damageStats['본체'],4);
});
