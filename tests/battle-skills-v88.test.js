import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy,{fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';
import {battleSkillEffects,tickBattleSkills} from '../src/games/star-breaker/core/battleSkillsV88.js';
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

test('orbital support picks one priority target, strikes once and survives snapshot roundtrip',()=>{
 const e=make();e.enemies=[enemy(e,80),enemy(e,150,'boss')];
 assert.ok(e.activateSkill('orbital'));
 const restored=make();restored.restore(JSON.parse(JSON.stringify(e.snapshot())));
 assert.equal(restored.skillStatus[2].remaining,25);
 const hits=[];restored.buffDamage=(target,damage)=>hits.push([target.isBoss,damage]);
 restored.state.elapsedTime=.349;tickBattleSkills(restored);assert.deepEqual(hits,[]);
 restored.state.elapsedTime=.351;tickBattleSkills(restored);
 assert.deepEqual(hits,[[true,Math.max(10,e.coreCombatStats.damage*5)]]);
 restored.state.elapsedTime=2;tickBattleSkills(restored);assert.equal(hits.length,1);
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
 assert.deepEqual(make({campaign:config}).skillEffects,{distance:76,duration:3.2,multiplier:5.5});
 assert.deepEqual(battleSkillEffects({shockwave:31,gravity:31,orbital:31}),{distance:192,duration:9,multiplier:20});
});
