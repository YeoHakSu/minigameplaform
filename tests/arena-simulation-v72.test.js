import assert from 'node:assert/strict';
import test from 'node:test';
import { ARENA_SECONDS, ARENA_ORBIT_TURNS, arenaPositions, arenaSectorModules, arenaLaneContact, simulateArena } from '../src/arenaSimulationV72.js';

const profile = (permanent={}, growth={}) => ({campaign:{permanent,growth}});
const roster = (units, inner='classic-in', outer=null, extra={}) => {
  const followers = units.flatMap((type,slot) => type ? [{id:'f'+slot,type,stars:0,xp:0}] : []);
  return { followers, equipped:followers.map(unit=>unit.id), formation:units.map((type,slot)=>type?'f'+slot:null),
    slotGachaV65:true, slotOuterUnlocked:!!outer, ringLayouts:[inner,outer],...extra };
};

test('fixed orbit starts above the first ship and moves past all four local directions without changing distance', () => {
  const first = arenaPositions(0);
  assert.deepEqual(first.first, {x:-1,y:0});
  assert.deepEqual(first.second, {x:1,y:0});
  assert.equal(ARENA_SECONDS / ARENA_ORBIT_TURNS,10);
  const loop = ARENA_SECONDS / ARENA_ORBIT_TURNS;
  assert.deepEqual([0,1,2,3,4].map(i => arenaPositions(i*loop/4).second),
    [{x:1,y:0},{x:0,y:1},{x:-1,y:0},{x:0,y:-1},{x:1,y:0}]);
  for(let time=0;time<=30;time+=.1) {
    const {first:a,second:b}=arenaPositions(time);
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-2)<2e-5);
  }
  assert.deepEqual(arenaPositions(30).first,first.first);
});

test('slots use fixed screen directions and distinct inner and outer arc coverage', () => {
  const a=profile({},roster(['red','yellow','green','orange','homing',null],'classic-in','classic-out'));
  assert.deepEqual(arenaSectorModules(a,-Math.PI/2),[{id:'red',slot:0},{id:'orange',slot:3}]);
  assert.deepEqual(arenaSectorModules(a,0),[{id:'yellow',slot:1},{id:'orange',slot:3}]);
  assert.deepEqual(arenaSectorModules(a,Math.PI/2),[{id:'green',slot:2},{id:'homing',slot:4}]);
  assert.deepEqual(arenaSectorModules(a,Math.PI),[{id:'green',slot:2}]);
  const starter=profile({},roster(['red'],'starter'));
  assert.deepEqual(arenaSectorModules(starter,Math.PI/2),[]);
});

test('deterministic simulation preserves input snapshots and mirrors a balanced duel through the 30-second limit', () => {
  const a=profile({maxHp:100});
  const b=profile({maxHp:100});
  const before = JSON.stringify([a,b]);
  const result = simulateArena(a,b);
  assert.equal(JSON.stringify([a,b]),before);
  assert.deepEqual(result,simulateArena(a,b));
  assert.equal(result.elapsed,30);
  assert.equal(result.winner,'draw');
  assert.equal(result.reason,'timeout');
  assert.ok(result.first.hp>0);
  assert.deepEqual(result.first,result.second);
  assert.equal(result.frames.at(-1).time,30);
  assert.ok(result.frames.length<=302);
  assert.ok(result.frames.some(frame=>frame.shots.length>0));
});

test('timeout is ranked by remaining HP percentage, not absolute HP', () => {
  // Raise HP so the faster volleys run to the time limit without a KO.
  const r=simulateArena(profile({damage:9,maxHp:70}),profile({maxHp:100}));
  assert.equal(r.reason,'timeout');
  assert.equal(r.winner,'first');
  assert.ok(r.first.hp < r.second.hp);
  assert.ok(r.first.hp/r.first.maxHp > r.second.hp/r.second.maxHp);
});

test('strong opponent can knock out before the 30-second deadline and same-tick knockouts are fair', () => {
  const strong=profile({damage:100,attackSpeed:100});
  const victory=simulateArena(strong,profile());
  assert.equal(victory.winner,'first');
  assert.equal(victory.reason,'knockout');
  assert.ok(victory.elapsed<30);
  assert.equal(victory.second.hp,0);
  assert.equal(victory.frames.at(-1).time,victory.elapsed);
  const both=simulateArena(strong,strong);
  assert.equal(both.winner,'draw');
  assert.equal(both.reason,'double-knockout');
  assert.equal(both.first.hp,0);
  assert.equal(both.second.hp,0);
  const equalProgress=profile({damage:20,attackSpeed:20,crit:20,maxHp:20});
  assert.ok(simulateArena(equalProgress,equalProgress).elapsed>=10);
});

test('visible shot records use real follower slots and 제동탄 disrupts arena counterfire', () => {
  const braker=profile({},roster(['green'],'full'));
  const other=profile();
  const plain=simulateArena(other,other);
  const result=simulateArena(braker,other);
  assert.ok(result.frames.some(frame => frame.shots.some(shot => shot.side==='first'&&shot.modules.includes('green'))));
  assert.ok(result.first.hp>plain.first.hp);
  assert.equal(result.winner,'first');
});

test('all lanes end inside the opposing core or visible slot band, including the outer ring',()=>{
 assert.equal(arenaLaneContact({},0,.3).slot,null);
 const growth=roster(['red','yellow','green','orange','homing',null],'classic-in','classic-out');
 assert.ok(arenaLaneContact(growth,0,.01).slot>=3);
 const result=simulateArena(profile({},growth),profile({},growth));
 const shots=result.frames.flatMap(f=>f.shots);
 assert.ok(shots.length&&shots.every(s=>s.damage>0&&s.contacts.length>=1));
 assert.ok(shots.some(s=>s.contacts.length>1));
 assert.ok(shots.some(s=>s.contacts.some(p=>p.slot>=3)));
});

test('PvP volleys fire twice as often without changing orbit or timeout',()=>{
 const result=simulateArena(profile({maxHp:100}),profile({maxHp:100}));
 const launch=result.frames.flatMap(f=>f.shots).filter(s=>s.side==='first').map(s=>s.launchAt);
 assert.equal(result.elapsed,30);
 assert.ok(launch.length>40);
 assert.ok(Math.abs((launch[20]-launch[0])/20-.675)<.001);
});
