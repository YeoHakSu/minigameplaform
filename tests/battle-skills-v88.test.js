import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy,{fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';
import {battleSkillEffects,tickBattleSkills,orbitalLaunchSeconds} from '../src/games/star-breaker/core/battleSkillsV88.js';
import {convertOrbitalShots,sectorBands} from '../src/games/star-breaker/core/combatModules.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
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

test('orbital support is spread evenly over five times the old launch window, aiming at the nearest enemy at emission',()=>{
 const random=Math.random;Math.random=()=>0;
 try {
  for(const [level,count] of [[0,40],[1,50],[2,60],[3,70],[30,340]]){
   const e=make({campaign:{labV50:{'skill:orbital':level}}});
   const far=enemy(e,160),near=enemy(e,90);near.y+=40;e.enemies=[far,near];
   assert.ok(e.activateSkill('orbital'));assert.equal(e.skills.pending.count,count);
   const duration=orbitalLaunchSeconds(count);
   approx(duration,4.5+.5*level);
   const interval=duration/count;
   for(let i=0;i<count;i++){
    e.state.elapsedTime=i*interval;tickBattleSkills(e);
    assert.equal(e.weaponManager.projectiles.length,1);
    const [p]=e.weaponManager.projectiles;
    assert.ok(p.x>e.width);assert.equal(p.damage,e.coreCombatStats.damage);
    if(i<1)assert.ok(p.dy>0);else assert.ok(p.dy<0);
    e.weaponManager.projectiles.length=0;
    near.y=e.player.y-40;
    if(i<count-1){e.state.elapsedTime=(i+.8)*interval;tickBattleSkills(e);assert.equal(e.weaponManager.projectiles.length,0);}
   }
   assert.equal(e.skills.pending,null);
  }
 }finally{Math.random=random;}
});

test('orbital support hits the first real interception after resuming, never both enemies',()=>{
 const e=make(),near=enemy(e,60),blocker=enemy(e,145);
 for(const enemy of [near,blocker]){enemy.radius=1;enemy.hp=enemy.maxHp=100;}
 e.enemies=[near,blocker];
 const random=Math.random;Math.random=()=>0;
 try{assert.ok(e.activateSkill('orbital'));tickBattleSkills(e);}finally{Math.random=random;}
 assert.equal(e.weaponManager.projectiles.length,1);
 assert.equal(e.skills.pending.next,1);
 const restored=make();restored.restore(JSON.parse(JSON.stringify(e.snapshot())));
 assert.equal(restored.skills.pending.next,1);
 assert.ok(restored.skillStatus[2].remaining>24.9);
 for(let i=0;i<14;i++){
  restored.weaponManager.update(.05,{width:restored.width,height:restored.height,enemies:restored.enemies});
  convertOrbitalShots(restored);restored.checkProjectileCollisions();
 }
 assert.equal(restored.enemies[0].hp,100);
 assert.equal(restored.enemies[1].hp,100-e.coreCombatStats.damage);
 assert.equal(restored.weaponManager.projectiles.filter(p=>!p.destroyed).length,0);
 assert.equal(restored.player.hp,e.player.hp);
});

test('inbound orbital ammunition inherits multishot only after a real ring entry and not again on re-entry',()=>{
 const e=make();
 e.campaign.growth.ringLayouts=['full',null];
 e.fleet.units=[{slot:0,colorId:'red',stars:1,level:1}];
 const r=sectorBands(e)[0].outer, y=e.player.y,x=e.player.x;
 const p=new Projectile({x:x+r+12,y,target:e.player,damage:10,speed:200,lifetime:3});
 Object.assign(p,{orbitalShot:true,orbitalRings:0,sectorEffects:[]});
 const list=e.weaponManager.projectiles=[p];
 convertOrbitalShots(e);assert.equal(list.length,1);
 p.update(.1);convertOrbitalShots(e);
 const count=list.length;assert.ok(count>1);assert.equal(p.sectorEffects[0].moduleId,'red');
 assert.ok(list.every(q=>q.orbitalShot&&q.orbitalRings===1));
 convertOrbitalShots(e);assert.equal(list.length,count);
});

test('when the same frame crosses a ring and intercepts an enemy first, no effect is applied to that hit',()=>{
 const e=make();
 e.campaign.growth.ringLayouts=['full',null];
 e.fleet.units=[{slot:0,colorId:'red',stars:1,level:1}];
 const r=sectorBands(e)[0].outer;
 const target=enemy(e,r+25);target.radius=1;target.hp=100;
 e.enemies=[target];
 const p=new Projectile({x:e.player.x+r+40,y:e.player.y,target:e.player,damage:10,speed:1000,lifetime:3});
 Object.assign(p,{orbitalShot:true,orbitalRings:0,sectorEffects:[]});
 e.weaponManager.projectiles=[p];p.update(.05);
 convertOrbitalShots(e);e.checkProjectileCollisions();
 assert.equal(e.weaponManager.projectiles.length,1);assert.equal(target.hp,90);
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
