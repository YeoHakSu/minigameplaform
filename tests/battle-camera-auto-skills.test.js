import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {hasCastBattleSkill,restoreBattleSkills,saveBattleSkills} from '../src/games/star-breaker/core/battleSkillsV88.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import {canvasToBattle} from '../src/games/star-breaker/core/battleCamera.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=(campaign,campaignTrial=0)=>{const e=new GameEngine({width:960,height:960,getContext:()=>({})},{campaign,campaignTrial});e.running=true;e.state.start();return e;};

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
 assert.deepEqual(e.skills.readyAt,{gravity:5});
 e.state.elapsedTime=5;
 e.useReadySkills();
 assert.equal(e.skills.readyAt.gravity,5);
 const enemy=new Enemy(e.player.x+280,e.player.y,'normal');
 e.enemies.push(enemy);
 e.useReadySkills();
 assert.equal(e.skills.readyAt.gravity,35);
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


test('all equipped skills wait five battle seconds in campaign and dungeon; pause and restore preserve the opening timer',()=>{
 const ids=['barrier','amplify','rapid'];
 const campaign={battleSkillLoadout:ids,labV50:Object.fromEntries(ids.map(id=>['skill:'+id,1]))};
 for(const trial of [0,2]){
  const e=make(campaign,trial);
  for(const id of ids){
   const status=e.skillStatus.find(s=>s.id===id);
   assert.equal(status.remaining,5);
   assert.equal(status.cooldownDuration,5);
   assert.equal(e.activateSkill(id),false);
  }
  e.autoSkills=true;
  e.state.elapsedTime=4.999;
  e.useReadySkills();
  assert.deepEqual(Object.values(e.skills.readyAt),[5,5,5]);
  const restored=restoreBattleSkills(saveBattleSkills(e.skills),e.enemies,3,e.skillEffects,ids);
  assert.equal(restored.readyAt.barrier,5);
  assert.equal(hasCastBattleSkill(restored,'barrier'),false);
  e.state.paused=true;e.update(1);
  assert.equal(e.state.elapsedTime,4.999);
  e.state.paused=false;e.state.elapsedTime=5;
  e.useReadySkills();
  for(const id of ids){
   const s=e.skillStatus.find(v=>v.id===id);
   assert.equal(s.remaining,s.cooldown);
   assert.equal(s.cooldownDuration,s.cooldown);
  }
 }
});
