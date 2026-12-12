import assert from 'node:assert/strict';
import test from 'node:test';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import {tickBattleSkills} from '../src/games/star-breaker/core/battleSkillsV88.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
function setup(){
 const e=new GameEngine({width:390,height:820,getContext:()=>({})},{campaignStage:5,campaign:{battleSkillLoadout:['orbital'],labV50:{'skill:orbital':1}}});
 e.running=true;e.state.start();e.state.elapsedTime=60;
 const mob=new Enemy(e.view.right+100,e.player.y,'normal');
 e.enemies=[mob];
 return {e,mob};
}
function emit(e,target,orbitalShot=false){
 const x=target.x+target.radius+10,y=target.y;
 const shot=Object.assign(new Projectile({x,y,target,damage:4,speed:100,radius:5,lifetime:1}),{orbitalShot});
 e.weaponManager.projectiles=[shot];
 e.weaponManager.update(.15,{enemies:e.enemies,view:e.projectileBattleView(),width:e.width,height:e.height});
 e.checkProjectileCollisions();
 return shot;
}
test('regular enemy remains protected; campaign boss takes damage while fully outside the camera',()=>{
 const {e,mob}=setup();
 assert.equal(e.findNearestEnemy(),null);
 assert.equal(e.targetVisible(mob),false);
 const old=mob.hp;emit(e,mob);assert.equal(mob.hp,old);
 e.spawnBoss();
 const boss=e.enemies.find(v=>v.isBoss);
 assert.equal(e.targetVisible(boss),false);
 assert.equal(e.findNearestEnemy(),boss);
 if(boss.x<e.view.left){boss.x=e.view.right+boss.radius+58;}
 const hp=boss.hp;
 emit(e,boss);
 assert.equal(e.targetVisible(boss),false);
 assert.ok(boss.hp<hp);
 assert.equal(mob.hp,old);
});
test('orbital support waits for a valid target, then aims and hits an off-camera boss',()=>{
 const {e,mob}=setup();assert.equal(e.activateSkill('orbital'),false);
 e.spawnBoss();const boss=e.enemies.find(v=>v.isBoss);
 boss.x=e.view.right+boss.radius+58;boss.y=e.player.y;
 e.predictOrbitalBossAim=(target)=>{assert.equal(target,boss);return target;};
 assert.ok(e.activateSkill('orbital'));
 const old=boss.hp;
 const random=Math.random;Math.random=()=>.6;
 try{tickBattleSkills(e);}finally{Math.random=random;}
 assert.ok(e.weaponManager.projectiles.some(p=>p.orbitalShot));
 for(let i=0;i<650&&boss.hp===old;i++){
   e.weaponManager.update(.01,{enemies:e.enemies,view:e.projectileBattleView(),width:e.width,height:e.height});
   e.checkProjectileCollisions();
 }
 assert.equal(e.targetVisible(boss),false);
 assert.ok(boss.hp<old);
 assert.ok(e.damageStats['궤도 지원']>0);
 assert.equal(e.targetVisible(mob),false);
 assert.equal(mob.hp,mob.maxHp);
});
