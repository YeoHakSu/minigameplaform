import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy,{fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';
import {battleSkillEffects,tickBattleSkills,orbitalLaunchSeconds} from '../src/games/star-breaker/core/battleSkillsV88.js';
import {labTechLevel,readLabSchedule,scheduleLabResearch,settleLabResearch} from '../src/games/star-breaker/core/labV50.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=(config={})=>{
 const e=new GameEngine({width:390,height:780,getContext:()=>({})},config);
 e.running=true;e.state.start();return e;
};
const enemy=(e,d,type='normal')=>{
 const v=new Enemy(e.player.x+d,e.player.y,type);
 if(type==='boss'){v.isBoss=true;fitBossOrbit(v,e.player);}
 return v;
};
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} ≠ ${b}`);

test('shockwave pushes every living normal enemy and boss without damage or snapping back',()=>{
 const e=make(),a=enemy(e,120),b=enemy(e,155,'boss'),dead=enemy(e,80);dead.alive=false;
 e.enemies=[a,b,dead];const hp=[a.hp,b.hp];
 assert.ok(e.activateSkill('shockwave'));
 approx(a.x-e.player.x,192);approx(b.x-e.player.x,227);approx(dead.x-e.player.x,80);
 assert.deepEqual([a.hp,b.hp],hp);
 assert.equal(e.activateSkill('shockwave'),false);
 b.update(.001,e.player);
 assert.ok(Math.hypot(b.x-e.player.x,b.y-e.player.y)>226);
 assert.equal(e.skillStatus[0].remaining,20);
});

test('gravity field applies only movement slow and expires; bosses receive the lower strength',()=>{
 const e=make(),a=enemy(e,300),b=enemy(e,300,'boss'),a0=enemy(e,300),b0=enemy(e,300,'boss');
 e.enemies=[a,b];const hpAndDamage=[a.hp,a.damage,b.hp,b.damage];
 assert.ok(e.activateSkill('gravity'));
 for(const v of [a,b,a0,b0])v.update(.1,e.player);
 approx((e.player.x+300-a.x)/(e.player.x+300-a0.x),.6);
 approx(b.orbitMotion/b0.orbitMotion,.75);
 assert.deepEqual([a.hp,a.damage,b.hp,b.damage],hpAndDamage);
 assert.equal(a.statusEffects[0].duration,2.9);
 a.updateStatusEffects(3);b.updateStatusEffects(3);
 assert.equal(a.statusEffects.length,0);assert.equal(b.statusEffects.length,0);
});

test('orbital support launches random bearings outside the arena across the level-specific launch window',()=>{
 for(const [level,count] of [[0,40],[1,50],[2,60],[3,70],[30,340]]){
  const e=make({campaign:{labV50:{'skill:orbital':level}}});
  e.enemies=[enemy(e,150,'boss')];
  const random=Math.random;let seed=721+level,second;
  try{Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   assert.ok(e.activateSkill('orbital'));
   const later=make({campaign:{labV50:{'skill:orbital':level}}});
   later.enemies=[enemy(later,150,'boss')];assert.ok(later.activateSkill('orbital'));second=later.skills.pending;
  }finally{Math.random=random;}
  const surge=e.skills.pending;
  assert.equal(surge.pellets.length,count);
  assert.equal(surge.damage,e.coreCombatStats.damage);
  for(const p of surge.pellets){
   const x=e.player.x+p.dx*p.radius,y=e.player.y+p.dy*p.radius;
   assert.ok(x<0||y<0||x>e.width||y>e.height);
  }
  assert.ok(surge.pellets.some(p=>p.dx<0)&&surge.pellets.some(p=>p.dx>0)&&surge.pellets.some(p=>p.dy<0)&&surge.pellets.some(p=>p.dy>0));
  const unique=new Set(surge.pellets.map(p=>Math.atan2(p.dy,p.dx).toFixed(5)));
  assert.ok(unique.size>count*.95);
  assert.notDeepEqual(surge.pellets.map(p=>p.dx),second.pellets.map(p=>p.dx));
  const duration=orbitalLaunchSeconds(count);
  approx(duration,.9+.1*level);
  surge.pellets.forEach((p,i)=>approx(p.delay,i*duration/count));
  approx(surge.pellets.at(-1).delay+duration/count,duration);
  const hp=e.player.hp;
  e.enemies=[];e.state.elapsedTime=duration+1;tickBattleSkills(e);
  assert.equal(e.skills.pending,null);assert.equal(e.player.hp,hp);
 }
});

test('orbital support only damages the first real collision per pellet across save and fast-forward',()=>{
 const e=make(),boss=enemy(e,150,'boss'),near=enemy(e,80);
 e.enemies=[near,boss];assert.ok(e.activateSkill('orbital'));
 const pellet=e.skills.pending.pellets[0];e.skills.pending.pellets=[pellet];
 for(const [target,r] of [[boss,.6],[near,.35]]){
  target.x=e.player.x+pellet.dx*pellet.radius*r;target.y=e.player.y+pellet.dy*pellet.radius*r;target.radius=1;
 }
 e.state.elapsedTime=.04;tickBattleSkills(e);
 assert.ok(pellet.progress>0&&pellet.progress<.1);
 const restored=make();restored.restore(JSON.parse(JSON.stringify(e.snapshot())));
 assert.ok(restored.skillStatus[2].remaining>24.9);
 const hits=[];restored.orbitalStrikeDamage=(target,damage)=>hits.push([target.isBoss,damage]);
 restored.state.elapsedTime=.1;tickBattleSkills(restored);assert.deepEqual(hits,[]);
 restored.state.elapsedTime=2;tickBattleSkills(restored);
 assert.deepEqual(hits,[[true,e.coreCombatStats.damage]]);
 restored.state.elapsedTime=3;tickBattleSkills(restored);assert.equal(hits.length,1);
});

test('skills cannot consume cooldowns with no target, while paused, or inside daily dungeons',()=>{
 const e=make();assert.equal(e.activateSkill('shockwave'),false);assert.equal(e.skillStatus[0].remaining,0);
 e.enemies=[enemy(e,130)];e.pause();assert.equal(e.activateSkill('shockwave'),false);
 const dungeon=make({campaignTrial:1});dungeon.enemies=[enemy(dungeon,130)];
 assert.equal(dungeon.activateSkill('shockwave'),false);
});

test('all three skill projects preserve levels and upgrade only their intended effect',()=>{
 let config={};let now=1_000_000;
 for(const id of ['shockwave','gravity','orbital']){
  config=scheduleLabResearch(config,'skill:'+id,now);
  now=readLabSchedule(config).active.endsAt;
  config=settleLabResearch(JSON.parse(JSON.stringify(config)),now);
  assert.equal(labTechLevel(config,'skill:'+id),1);
 }
 assert.deepEqual(make({campaign:config}).skillEffects,{distance:76,duration:3.2,projectiles:50});
 assert.deepEqual(battleSkillEffects({shockwave:31,gravity:31,orbital:31}),{distance:192,duration:9,projectiles:340});
});
