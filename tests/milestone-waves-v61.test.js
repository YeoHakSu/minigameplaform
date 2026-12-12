import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import {milestoneWave} from '../src/games/star-breaker/core/milestoneWaves.js';
import {abilityValues} from '../src/games/star-breaker/core/growthV31.js';
import {moduleHit} from '../src/games/star-breaker/core/combatModules.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const game=(stage,campaignTrial=0,width=390,height=650)=>new GameEngine({width,height,getContext:()=>({})},{campaignStage:stage,campaignTrial});
function withRandom(r,fn){const prev=Math.random;try{Math.random=r;return fn();}finally{Math.random=prev;}}

test('chapter 1–3 has no formation; 4–6 introduce them only in hard ranks',()=>{
 for(let i=1;i<=30;i++)assert.equal(milestoneWave(i),null);
 for(let i=31;i<=500;i++)assert.equal(Boolean(milestoneWave(i)),i%5===0);
 assert.deepEqual([35,40,45,50,55,60].map(n=>milestoneWave(n).id),['cluster','cluster','rush','rush','armor','armor']);
 assert.deepEqual([0,20,40].map(t=>milestoneWave(55,t).id),['armor','rush','cluster']);
});

test('chapter 4 enters three together, within Explosion radius; brake stops spawning extra shots',()=>{
 for(const side of [0,.25,.5,.75]){
  const g=game(40);let n=0;
  withRandom(()=>n++===0?side:0,()=>g.spawnCampaignWave(milestoneWave(40)));
  const [first,second,third]=g.enemies;
  assert.equal(g.enemies.length,3);
  const values=abilityValues({stars:0,level:1});
  for(const enemy of g.enemies){
   assert.equal(enemy.milestoneVariant,'cluster');
   assert.equal(enemy.radius,17);
  }
  assert.ok(Math.hypot(first.x-third.x,first.y-third.y)<=values.radius);
  assert.equal(new Set(g.enemies.map(v=>[v.x,v.y].join(':'))).size,3);
  const x=g.player.x-first.x,y=g.player.y-first.y;
  for(const enemy of g.enemies){enemy.x+=x;enemy.y+=y;}
  const damaged=[];
  g.buffDamage=v=>damaged.push(v);
  const shot={hitTargets:new Set([first]),dx:1,dy:0,damage:10,speed:720,moduleId:'orange',moduleData:values};
  moduleHit(g,first,shot);
  assert.deepEqual(damaged,[second,third]);
  moduleHit(g,first,{...shot,moduleId:'green'});
  assert.equal(g.weaponManager.projectiles.length,0);
  assert.equal(first.statusEffects.find(v=>v.id==='brake')?.value,.25);
 }
});

test('chapter 5 special enemies move fast, weave both ways, and retain movement across saves',()=>{
 const g=game(50);
 withRandom(()=>0,()=>g.spawnCampaignWave(milestoneWave(50)));
 const enemy=g.enemies[0];
 const baseline=game(50);
 withRandom(()=>.1,()=>baseline.spawnEnemy({type:'fast'}));
 assert.equal(enemy.type,'fast');assert.equal(enemy.milestoneVariant,'rush');
 assert.ok(enemy.speed>baseline.enemies[0].speed);
 const sign=new Set();
 for(let i=0;i<180;i++){
  const old={x:enemy.x,y:enemy.y},dx=g.player.x-old.x,dy=g.player.y-old.y;
  enemy.update(1/60,g.player);
  if(Math.hypot(dx,dy)<enemy.radius+g.player.radius)break;
  const vx=enemy.x-old.x,vy=enemy.y-old.y;
  assert.ok(vx*dx+vy*dy>0,'forward motion must remain positive');
  sign.add(Math.sign(dx*vy-dy*vx));
 }
 assert.ok(sign.has(-1)&&sign.has(1));
 g.state.start();
 const resume=game(50);resume.restore(g.snapshot());
 const restored=resume.enemies[0];
 assert.equal(restored.weaveAge,enemy.weaveAge);
 assert.equal(restored.weavePhase,enemy.weavePhase);
 enemy.update(1/60,g.player);restored.update(1/60,resume.player);
 assert.equal(restored.x,enemy.x);
 assert.equal(restored.y,enemy.y);
});

test('steering after the inner follower ring catches dodges a straight projectile misses',()=>{
 const results=[0,0];
 for(let phase=0;phase<8;phase++)for(const canHome of [false,true]){
  const g=game(50,0,390,650);g.state.elapsedTime=90;g.bossKills=6;
  withRandom(()=>.5,()=>g.spawnEnemy({side:1,offset:140,variant:'rush',type:'fast'}));
  const enemy=g.enemies[0];enemy.weavePhase=phase*Math.PI/4;
  const shot=new Projectile({...g.player,target:{x:enemy.x,y:enemy.y},speed:g.weaponManager.weapons.laser.projectileSpeed,homingTurnRate:abilityValues({stars:0,level:1}).homingTurnRate});
  for(let frame=0;frame<120;frame++){
   enemy.update(1/120,g.player);
   if(canHome&&Math.hypot(shot.x-g.player.x,shot.y-g.player.y)>=56)shot.homing=true;
   shot.update(1/120,[enemy]);
   if(shot.canHit(enemy)){results[Number(canHome)]++;break;}
  }
 }
 assert.ok(results[1]>=7,results.join('/'));
 assert.ok(results[1]>=results[0]+2,results.join('/'));
});

test('chapter 6 armored entrants respond to repeated hits, not larger single hits',()=>{
 const g=game(60);
 withRandom(()=>0,()=>g.spawnCampaignWave(milestoneWave(60)));
 const enemy=g.enemies[0],fullHp=enemy.hp;
 assert.equal(enemy.type,'tank');assert.equal(enemy.trialArmor,3);
 for(let i=0;i<3;i++){assert.equal(enemy.takeDamage(999),false);assert.equal(enemy.hp,fullHp);}
 assert.equal(enemy.trialArmor,0);
 assert.equal(enemy.takeDamage(999),true);
});

test('live update schedules clustered waves; normal-stage and dungeon spawns do not gain the variant, and boss stays separate',()=>{
 for(const [stage,trial,expected] of [[34,0,null],[35,0,'cluster'],[35,2,null]]){
  const g=game(stage,trial);
  g.running=true;g.state.start();g.nextBossTime=Infinity;g.spawnTimer=10;
  withRandom(()=>0,()=>g.update(1/60));
  assert.ok(g.enemies.length>0);
  assert.ok(g.enemies.every(enemy=>(enemy.milestoneVariant||null)===expected));
  if(expected)assert.equal(g.enemies.length,3);
 }
 const g=game(40);
 withRandom(()=>.5,()=>g.spawnBoss());
 assert.equal(g.enemies[0].isBoss,true);
 assert.equal(g.enemies[0].milestoneVariant,undefined);
 assert.equal(g.nextBossTime,30);
});
