import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaPveCombat,PVE_TEST_FRAMES,PVE_TEST_RULES,normalizePveActions,replayArenaPve} from '../src/arenaPveCombatV203.js';
import Projectile from '../src/games/star-breaker/entities/Projectile.js';
import {addFollower,normalizeGrowth} from '../src/games/star-breaker/core/growthV31.js';

const step=(engine,frames)=>{for(let i=0;i<frames;i++)engine.step();return engine;};
const incoming=(x,y,targetX)=>{
 const p=new Projectile({x,y,target:{x:targetX,y},speed:1200,radius:2});
 p.customBodySweep=true;return p;
};

test('one annular boss contracts to a stop, its hole is empty, and both entry paths hit the same HP pool',()=>{
 const e=new ArenaPveCombat(),boss=e.enemies[0],{cx,cy}=boss;
 const first=boss.inner;
 step(e,200);
 assert.equal(e.enemies.length,1);assert.equal(e.enemies[0],boss);
 assert.ok(boss.inner<first&&boss.inner===boss.minInner);
 step(e,60);assert.equal(boss.inner,boss.minInner);
 const throughHole=incoming(cx-10,cy,cx+10);throughHole.update(.02);assert.equal(throughHole.canHit(boss),false);
 const exiting=incoming(cx,cy,cx+500);exiting.update(.24);
 assert.ok(exiting.hasSweptPath&&exiting.canHit(boss));
 const entering=incoming(cx+350,cy,cx);entering.update(.24);
 assert.ok(entering.hasSweptPath&&entering.canHit(boss));
 const position=[e.player.x,e.player.y];
 e.player.takeDamage(1_000_000);assert.equal(e.player.hp,e.player.maxHp);
 assert.deepEqual([e.player.x,e.player.y],position);assert.equal(e.player.alive,true);
});

test('one shared-combat hit kills a boss, next boss begins at full increased HP in the exact same frame',()=>{
 const e=new ArenaPveCombat(),old=e.enemies[0],gold=e.gold,totalGold=e.totalGold;
 old.hp=1;
 // Inject an ordinary projectile into the shared combat pipeline, not the
 // old test-damage function. Its overkill must never reach the next ring.
 const p=new Projectile({x:old.cx+old.inner-4,y:old.cy,target:{x:old.cx+700,y:old.cy},damage:10_000,speed:900});
 e.weaponManager.projectiles.push(p);
 e.step();
 assert.equal(old.alive,false);assert.equal(e.bossKills,1);
 assert.equal(e.enemies.length,1);assert.notEqual(e.enemies[0],old);
 assert.equal(e.enemies[0].maxHp,Math.round(PVE_TEST_RULES.firstBossHp*PVE_TEST_RULES.hpGrowth));assert.equal(e.enemies[0].hp,e.enemies[0].maxHp);
 assert.equal(e.snapshot().damageRate,0);assert.ok(e.gold>gold);assert.equal(e.campaignWon,false);
 const effect=e.goldEffects[0];
 assert.deepEqual([effect.x,effect.y,effect.amount],[e.player.x,e.player.y-78,e.gold-gold]);
 assert.equal(e.totalGold-totalGold,effect.amount);
 const after=e.gold;e.awardEnemy(old);assert.equal(e.gold,after);assert.equal(e.goldEffects.length,1);
});

test('PvE uses actual slot follower and permanent research, and orbital damage replays deterministically',()=>{
 const starter=addFollower(normalizeGrowth({}),'red'),campaign={
  growth:starter,permanent:{damage:12,attackSpeed:8,crit:17},
  labV50:{'boost:damage':12,'skill:orbital':2},battleSkillLoadout:['orbital']};
 const e=new ArenaPveCombat(null,{campaign,seed:311});
 assert.ok(e.coreCombatStats.damage>new ArenaPveCombat().coreCombatStats.damage);
 assert.equal(e.fleet.units[0]?.colorId,'red');
 assert.equal(e.activateSkill('orbital'),false);
 const actions=[{frame:5,aim:30},{frame:315,skill:'orbital'},{frame:740,aim:270}];
 for(let i=0,index=0;i<PVE_TEST_FRAMES;i++)e.step(actions[index]?.frame===i?actions[index++]:null);
 const {cleared,damageRate,done,seconds}=e.snapshot();
 assert.ok(done&&seconds===0);assert.ok(cleared>0);
 assert.ok(e.damageStats['궤도 지원']>0);
 assert.ok(e.moduleSeen.has('red'));
 assert.deepEqual(replayArenaPve({campaign,seed:311,actions}),{cleared,damageRate});
 assert.deepEqual(replayArenaPve({campaign,seed:311,actions}),replayArenaPve({campaign,seed:311,actions}));
});

test('ranked replay rejects unbounded or unordered input and equipment adds no combat power',()=>{
 for(const actions of [null,[{frame:0}],[{frame:0,aim:360}],[{frame:3,skill:'magic'}],[{frame:PVE_TEST_FRAMES,aim:0}],
  [{frame:1,aim:180},{frame:0,aim:90}],[{frame:1,aim:90},{frame:1,skill:'orbital'}]])assert.throws(()=>normalizePveActions(actions));
 assert.throws(()=>replayArenaPve({campaign:{},seed:-1,actions:[]}));
 const legacy={growth:{partsV48:true,partInventory:[[{id:'boss-power',key:'boss',quality:100,stars:2}]],partEquipped:['boss-power']}};
 assert.deepEqual(replayArenaPve({campaign:legacy,seed:0,actions:[]}),replayArenaPve({campaign:{},seed:0,actions:[]}));
});

test('the rendered battle keeps the core and the one continuous ring centered in the viewport',()=>{
 const arcs=[],gradient={addColorStop(){}};
 const ctx=new Proxy({}, {get:(o,k)=>o[k]??(k==='arc'?((...args)=>arcs.push(args)):
  k==='createRadialGradient'||k==='createLinearGradient'?(()=>gradient):k==='measureText'?(()=>({width:10})):()=>{})});
 const e=new ArenaPveCombat({width:640,height:640,getContext:()=>ctx});
 e.step({aim:210});
 assert.ok(Math.abs(e.camera.y+e.player.y*e.camera.scale-320)<1e-9);
 assert.ok(Math.abs(e.camera.x+e.player.x*e.camera.scale-320)<1e-9);
 e.render();
 assert.ok(arcs.some(([x,y,r,from,to])=>x===e.player.x&&y===e.player.y&&Math.abs(r-(e.enemies[0].inner+11))<1e-9&&from===0&&to===Math.PI*2));
});

test('PvE has sixty in-game seconds, halved by 2x and stopped by pause',()=>{
 const fast=new ArenaPveCombat(null,{seed:555});
 fast.setSpeed(2);fast.pause();
 fast.advanceWallTime(8);
 assert.equal(fast.snapshot().seconds,60);
 fast.resume();
 fast.advanceWallTime(15);
 assert.equal(fast.snapshot().seconds,30);
 fast.advanceWallTime(15);
 assert.equal(fast.snapshot().seconds,0);
 assert.equal(replayArenaPve({seed:555,actions:fast.controls,withTiming:true}).wallSeconds.toFixed(2),'30.00');
 assert.deepEqual(replayArenaPve({seed:555,actions:fast.controls}),{cleared:fast.bossKills,damageRate:fast.snapshot().damageRate});
});
test('PvE uses researched starting gold and income and replays actual stage shop purchases',()=>{
 const campaign={permanent:{goldRate:10},labV50:{startGold:10,'boost:goldRate':20}};
 const plain=new ArenaPveCombat(),e=new ArenaPveCombat(null,{campaign,seed:7});
 assert.ok(e.gold>plain.gold&&e.goldRate>plain.goldRate);
 assert.equal(e.buyUpgrade('goldRate'),true);
 assert.equal(e.buyUpgrade('damage'),true);
 assert.equal(e.controls[0].commands.length,2);
 const rate=e.goldRate,paid=e.gold;
 e.advanceWallTime(1);
 assert.ok(e.gold>=paid+rate-1e-8);
 e.advanceWallTime(59);
 assert.deepEqual(replayArenaPve({campaign,seed:7,actions:e.controls}),{cleared:e.bossKills,damageRate:e.snapshot().damageRate});
 assert.throws(()=>replayArenaPve({seed:7,actions:[{frame:0,commands:['damage']}]}),/PVE_INPUT_INVALID/);
 assert.throws(()=>replayArenaPve({seed:7,testAllSpeeds:false,actions:[{frame:0,speed:5}]}),/PVE_INPUT_INVALID/);
});

test('temporary PvE 5x delivers the same result in the live engine and ranked replay, with a 12-second minimum',()=>{
 const live=new ArenaPveCombat(null,{seed:7});
 assert.equal(live.setSpeed(5),5);
 live.advanceWallTime(12);
 assert.equal(live.state.gameOver,true);
 const replay=replayArenaPve({seed:7,actions:live.controls,withTiming:true});
 assert.equal(replay.cleared,live.snapshot().cleared);
 assert.equal(replay.damageRate,live.snapshot().damageRate);
 assert.ok(Math.abs(replay.wallSeconds-12)<1e-8);
});
