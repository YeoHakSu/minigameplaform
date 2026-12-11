import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import {canvasToBattle} from '../src/games/star-breaker/core/battleCamera.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=(campaign)=>{const e=new GameEngine({width:960,height:960,getContext:()=>({})},{campaign});e.running=true;e.state.start();return e;};

test('camera keeps the ship just below center and bosses enter from outside the visible view',()=>{
 for(const height of [670,960,1240]){
  const e=make(),width=960;
  e.resize(width,height);
  assert.equal(e.player.y,height/2);
  assert.ok(Math.abs(e.camera.y+(height/2)*e.camera.scale-height*.55)<1e-8);
  e.spawnBoss();
  const b=e.enemies[0],{scale,x,y}=e.camera;
  assert.equal(e.targetVisible(b),false);
  let entered=false;
  for(let i=0;i<250;i++){
   const bx=b.x*scale+x,by=b.y*scale+y,r=b.radius*scale;
   if(!b.enteringView)entered=true;
   else assert.ok(bx+r<=0||bx-r>=width||by+r<=0||by-r>=height);
   const point=canvasToBattle(e.camera,bx,by);
   assert.ok(Math.hypot(point.x-b.x,point.y-b.y)<1e-8);
   b.update(.13,e.player,1,0,e.view);
  }
  assert.ok(entered);
 }
});

test('auto skills use only equipped ready skills and retry when a target arrives',()=>{
 const e=make({battleSkillLoadout:['gravity'],labV50:{'skill:gravity':1}});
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
