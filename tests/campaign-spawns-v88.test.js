import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import {campaignStageDifficulty} from '../src/games/star-breaker/core/balance.js';
import {stageGoldProfile} from '../src/games/star-breaker/core/stageEconomyV77.js';
import {campaignEnemyType} from '../src/games/star-breaker/core/milestoneWaves.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const game=stage=>new GameEngine({width:360,height:780,getContext:()=>({})},{campaignStage:stage});
test('Every 1-1 basic enemy pays positive gold even after its budget',()=>{
 const e=game(1);e.state.start();
 for(let i=0;i<stageGoldProfile(1).normalPoints+5;i++){
  e.spawnEnemy({side:0,offset:180});const normal=e.enemies.at(-1),before=e.gold;
  assert.equal(normal.type,'normal');e.awardEnemy(normal);assert.ok(e.gold>=before+1);
  const paid=e.gold;e.awardEnemy(normal);assert.equal(e.gold,paid);
 }
 assert.equal(e.goldEffects.at(-1).amount,1);
});
test('First three chapters unlock basic/fast/tank only, with 5 and 10 hard ranks',()=>{
 assert.deepEqual([1,5,9,10,15,20].map(campaignStageDifficulty),['normal','hard','normal','very-hard','hard','very-hard']);
 for(const roll of [0,.17,.3,.99])assert.equal(campaignEnemyType(10,roll,1),'normal');
 assert.equal(campaignEnemyType(11,0,1),'normal');assert.equal(campaignEnemyType(20,0,1),'fast');assert.equal(campaignEnemyType(21,0,1),'normal');assert.equal(campaignEnemyType(30,0,1),'tank');
 const e=game(60);e.state.elapsedTime=240;e.spawnEnemy({type:'tank'});assert.equal(e.enemies[0].trialArmor,undefined);
});
test('Normal enemies require a visible body; bosses can be acquired during off-screen entry',()=>{
 const e=game(1);e.spawnEnemy({side:3,offset:390});const enemy=e.enemies[0];enemy.x=e.view.left-enemy.radius-1;
 assert.equal(e.findNearestEnemy(),null);enemy.x=e.view.left-enemy.radius+1;assert.equal(e.findNearestEnemy(),enemy);
 const shot=new Projectile({x:180,y:390,target:enemy,speed:40});shot.homing=true;
 shot.update(.01,[enemy],()=>false);assert.equal(shot.homingTarget,null);
 shot.update(.01,[enemy],()=>true);assert.equal(shot.homingTarget,enemy);
 shot.update(.01,[enemy],()=>false);assert.equal(shot.homingTarget,enemy);
 enemy.x=e.view.left-enemy.radius-1;e.spawnBoss();
 const boss=e.enemies[1];assert.equal(e.targetVisible(boss),false);assert.equal(e.findNearestEnemy(),boss);boss.x=e.view.right+boss.radius-1;boss.y=e.player.y;assert.equal(e.findNearestEnemy(),boss);
});
