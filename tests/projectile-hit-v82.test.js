import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import {moduleHit,convertSectorShots} from '../src/games/star-breaker/core/combatModules.js';
import {advanceFrame} from '../src/games/star-breaker/core/runProgress.js';
import {leadTarget} from '../src/games/star-breaker/core/projectileAim.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
function game(speed){
  const g=new GameEngine({width:520,height:900,getContext:()=>({})},
    {campaignStage:150,publicBetaAllSpeeds:true,campaign:{growth:{ringLayouts:['starter',null]}}});
  g.state.start();g.running=true;assert.equal(g.setSpeed(speed),speed);
  g.firstShotAt=20;g.spawnCampaignWave=()=>{};
  return g;
}
function moving(x,y,vx,vy){
  const e=new Enemy(x,y);
  e.radius=8;e.hp=e.maxHp=1000;e.motionX=vx;e.motionY=vy;
  e.update=dt=>{e.x+=vx*dt;e.y+=vy*dt;};
  return e;
}
function run(g,until){
  for(let i=0;i<90&&!until();i++)advanceFrame(g,1/60);
}

for(const speed of [1,5]){
  test(`ricochet hits crossing target at ${speed}x without turning or revisiting the first target`,()=>{
    const g=game(speed),origin=moving(100,220,0,0),target=moving(300,220,0,135);
    g.enemies=[origin,target];
    moduleHit(g,origin,{moduleId:'yellow',moduleData:{bounces:1},moduleDepth:0,damage:80,radius:4,speed:520,dx:1,dy:0,hitTargets:new Set([origin])});
    const p=g.weaponManager.projectiles[0];
    assert.ok(p.dy>.2,'shot leads rather than aiming at the old position');
    const dx=p.dx,dy=p.dy;
    run(g,()=>p.destroyed);
    assert.equal(origin.hp,1000);
    assert.equal(target.hp,940);
    assert.equal(p.dx,dx);assert.equal(p.dy,dy);
    assert.ok(g.weaponManager.projectiles.every(q=>q.moduleDepth<=1));
  });

  test(`homing sector follows and hits a crossing enemy at ${speed}x`,()=>{
    const g=game(speed);
    g.fleet.units=[{slot:0,colorId:'homing',level:1,stars:0}];
    const p=new Projectile({x:260,y:388,target:{x:260,y:100},speed:520,radius:4,damage:80});
    p.sectorPending=true;p.sectorLayer=0;
    g.weaponManager.projectiles=[p];
    const target=moving(248,205,135,0),behind=moving(259,410,0,0);
    g.enemies=[target,behind];
    convertSectorShots(g);
    assert.equal(p.homing,true);
    run(g,()=>p.destroyed);
    assert.equal(p.homingTarget,target);
    assert.ok(target.hp<1000);
    assert.equal(behind.hp,1000);
  });
}

test('crossed hitboxes count in path order, but near misses and unrelated shots do not',()=>{
  const g=game(1),origin={x:100,y:100};
  const first=moving(118,100,0,0),second=moving(139,100,0,0),miss=moving(130,121,0,0);
  const p=new Projectile({...origin,target:{x:220,y:100},speed:520,radius:4,damage:80});
  p.ricochetShot=true;p.update(.1);
  assert.equal(p.canHit(miss),false);
  g.enemies=[miss,second,first];g.weaponManager.projectiles=[p];
  g.checkProjectileCollisions();
  assert.equal(first.hp,920);assert.equal(second.hp,1000);assert.equal(miss.hp,1000);
  const ordinary=new Projectile({...origin,target:{x:220,y:100},speed:520,radius:4,damage:80});
  ordinary.update(.1);
  assert.equal(ordinary.canHit(first),false);
});

test('unreachable and stationary targets fall back to current position',()=>{
  const origin={x:0,y:0};
  for(const v of [0,520,1000]){
    const target={x:100,y:0,motionX:v,motionY:0};
    assert.equal(leadTarget(origin,target,520,.32),target);
  }
});
