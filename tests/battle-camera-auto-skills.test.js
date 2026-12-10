import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import {canvasToBattle} from '../src/games/star-breaker/core/battleCamera.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=()=>{const e=new GameEngine({width:960,height:960,getContext:()=>({})});e.running=true;e.state.start();return e;};

test('wide battle view shows the full entry boss and keeps the ship just below center',()=>{
 for(const height of [670,960,1240]){
  const e=make(),width=960;
  e.resize(width,height);
  assert.equal(e.player.y,height/2);
  assert.ok(Math.abs(e.camera.y+(height/2)*e.camera.scale-height*.55)<1e-8);
  e.spawnBoss();
  const b=e.enemies[0],{scale,x,y}=e.camera;
  for(let i=0;i<250;i++){
   const bx=b.x*scale+x,by=b.y*scale+y,r=b.radius*scale;
   assert.ok(bx-r>=0&&bx+r<=width&&by-r>=0&&by+r<=height,JSON.stringify({height,i,bx,by,r}));
   const point=canvasToBattle(e.camera,bx,by);
   assert.ok(Math.hypot(point.x-b.x,point.y-b.y)<1e-8);
   b.update(.13,e.player);
  }
 }
});

test('auto skills use only equipped ready skills and retry when a target arrives',()=>{
 const e=make();
 e.skillLoadout=['gravity'];
 assert.equal(e.autoSkills,false);
 e.autoSkills=true;
 e.useReadySkills();
 assert.deepEqual(e.skills.readyAt,{});
 const enemy=new Enemy(e.player.x+280,e.player.y,'normal');
 e.enemies.push(enemy);
 e.useReadySkills();
 assert.ok(e.skills.readyAt.gravity>0);
 assert.deepEqual(Object.keys(e.skills.readyAt),['gravity']);
 const next=e.skills.readyAt.gravity;
 e.state.elapsedTime=next-1;
 e.useReadySkills();
 assert.equal(e.skills.readyAt.gravity,next);
 e.state.elapsedTime=next;
 for(const key of ['paused','gameOver']){
  e.state[key]=true;e.useReadySkills();assert.equal(e.skills.readyAt.gravity,next);e.state[key]=false;
 }
 e.useReadySkills();
 assert.ok(e.skills.readyAt.gravity>next);
});
