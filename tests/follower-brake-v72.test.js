import test from 'node:test';
import assert from 'node:assert/strict';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import {moduleHit} from '../src/games/star-breaker/core/combatModules.js';
import {normalizeGrowth,FOLLOWER_BY_ID,abilityValues,brakeSlow} from '../src/games/star-breaker/core/growthV31.js';
import {LANGUAGES,translate} from '../src/localeTextV49.js';
import {followerText} from '../src/FollowerStringsV54.js';

const projectile=(moduleId,stars=0)=>({moduleId,moduleData:abilityValues({stars,level:1}),hitTargets:new Set(),dx:1,dy:0,damage:20,speed:720,radius:5});
const getBrake=enemy=>enemy.statusEffects.find(v=>v.id==='brake');
const e=(...enemies)=>({state:{gameOver:false},weaponManager:{projectiles:[]},enemies});

test('제동탄 slows a living hit without splitting and refreshes without stacking',()=>{
 const target=new Enemy(0,0,'normal',0,false),world=e(target);
 moduleHit(world,target,projectile('green'));
 assert.deepEqual(getBrake(target),{id:'brake',duration:2,value:.25,stacks:1});
 assert.equal(world.weaponManager.projectiles.length,0);
 target.updateStatusEffects(1);
 moduleHit(world,target,projectile('green'));
 assert.deepEqual(getBrake(target),{id:'brake',duration:2,value:.25,stacks:1});
 target.updateStatusEffects(2);
 assert.equal(getBrake(target),undefined);
});

test('both rings use the maximum slowdown and a weaker hit does not extend a stronger one',()=>{
 for(const stars of [[0,3],[3,0]]){
  const target=new Enemy(0,0,'normal',0,false);
  const world=e(target);
  const p={...projectile('green'),sectorEffects:stars.map(star=>projectile('green',star))};
  moduleHit(world,target,p);
  assert.equal(getBrake(target).value,.31);
  target.updateStatusEffects(1);
  moduleHit(world,target,projectile('green'));
  assert.equal(getBrake(target).duration,1);
  assert.equal(brakeSlow(1000),.45);
 }
});

test('ordinary enemies and spiral bosses continue moving under brake and pause only under separate root',()=>{
 const origin={x:0,y:0,radius:20};
 for(const type of ['normal','boss']){
  const baseline=new Enemy(450,0,type,0,false),target=new Enemy(450,0,type,0,false);
  baseline.isBoss=target.isBoss=(type==='boss');
  const world=e(target);
  moduleHit(world,target,projectile('green'));
  const dt=1/60;baseline.update(dt,origin);target.update(dt,origin);
  const base=Math.hypot(baseline.x-450,baseline.y),slow=Math.hypot(target.x-450,target.y);
  assert.ok(base>slow&&slow>0);
  assert.ok(Math.abs(slow/base-.75)<.002,`unexpected motion ratio ${slow/base}`);
  if(target.isBoss)assert.equal(target.orbitPhase,'spiral');
  target.addStatusEffect({id:'root',duration:.2});
  const at=[target.x,target.y];target.update(dt,origin);assert.deepEqual([target.x,target.y],at);
 }
});

test('plain ricochet remains one branch and braking only passes on with the combined shot',()=>{
 for(const mixed of [false,true]){
  const first=new Enemy(0,0,'normal',0,false),second=new Enemy(40,0,'normal',0,false),third=new Enemy(80,10,'normal',0,false);
  const world=e(first,second,third);
  let p=projectile('yellow');
  if(mixed)p={...p,sectorEffects:[p,projectile('green')]};
  moduleHit(world,first,p);
  const [next]=world.weaponManager.projectiles;
  assert.equal(world.weaponManager.projectiles.length,1);
  assert.equal(next.damage,15);
  assert.equal(next.moduleDepth,1);
  assert.equal(next.hitTargets.has(first),true);
  moduleHit(world,second,next);
  assert.equal(world.weaponManager.projectiles.length,1);
  assert.equal(Boolean(getBrake(first)),mixed);
  assert.equal(Boolean(getBrake(second)),mixed);
 }
});

test('legacy green and fusion IDs keep the same owned identity, ascension and ring placement',()=>{
 const previous={followers:[{id:'old',type:'green',xp:777,stars:2},{id:'fusion-old',type:'chainsplit',stars:1}],formation:['old'],equipped:['old']};
 const now=normalizeGrowth(previous);
 assert.equal(now.followers[0].id,'old');assert.equal(now.followers[0].type,'green');assert.equal(now.followers[0].xp,777);assert.equal(now.followers[0].stars,2);
 assert.equal(now.formation[0],'old');
 assert.equal(now.followers[1].type,'chainsplit');
 assert.equal(FOLLOWER_BY_ID.green.name,'제동탄');
 for(const [locale] of LANGUAGES){
  assert.ok(translate(FOLLOWER_BY_ID.green.name,locale));
  assert.match(followerText('brakeDetail',locale,{percent:25,seconds:2}),/25%/);
 }
});
