import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine,{BOSS_COLOR_ORDER} from '../src/games/star-breaker/core/GameEngine.js';
import {campaignBossContactDamage,CAMPAIGN_BOSS_DAMAGE_MULTIPLIERS} from '../src/games/star-breaker/core/stageEconomyV77.js';
import {campaignPressure,campaignReferencePressure} from '../src/games/star-breaker/core/balance.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=(campaignStage)=>{const e=new GameEngine({width:390,height:780,getContext:()=>({})},{campaignStage});e.running=true;e.state.start();return e;};

test('campaign bosses use absolute stage and color for contact damage, independent of elapsed time',()=>{
 assert.deepEqual([1,100,200,300,400,500].map(n=>campaignBossContactDamage(n)),[10,20,30,40,50,60]);
 assert.equal(campaignBossContactDamage(101),20.1);
 assert.equal(campaignBossContactDamage(2,'blue').toFixed(1),'13.1');
 for(const stage of [1,2,15,21,30,100,101,200,500]){
  const a=make(stage),b=make(stage);b.state.elapsedTime=300;b.recruitUnlockedAt=0;
  for(let i=0;i<7;i++){a.spawnBoss();b.spawnBoss();}
  assert.deepEqual(a.enemies.map(v=>v.damage),b.enemies.map(v=>v.damage));
  for(let i=0;i<7;i++)assert.equal(a.enemies[i].damage,campaignBossContactDamage(stage)*CAMPAIGN_BOSS_DAMAGE_MULTIPLIERS[BOSS_COLOR_ORDER[i]]);
 }
});

test('restoring an in-flight boss migrates obsolete damage without changing its HP',()=>{
 const e=make(2);e.spawnBoss();e.enemies[0].hp=12;e.enemies[0].damage=999;
 const saved=e.snapshot(),next=make(2);next.restore(saved);
 assert.equal(next.enemies[0].hp,12);
 assert.equal(next.enemies[0].damage,campaignBossContactDamage(2));
});

test('stage density grows through 100, then is constant within each difficulty, keeping dungeon reference untouched',()=>{
 assert.ok(campaignPressure(1).density<campaignPressure(51).density);
 assert.ok(campaignPressure(51).density<campaignPressure(99).density);
 assert.equal(campaignPressure(100).density,campaignPressure(500).density);
 assert.equal(campaignPressure(105).density,campaignPressure(495).density);
 assert.equal(campaignPressure(101).density,campaignPressure(491).density);
 assert.ok(campaignPressure(105).density>campaignPressure(101).density);
 assert.ok(campaignPressure(491).enemyHp>campaignPressure(101).enemyHp);
 assert.ok(campaignReferencePressure(500).density>campaignReferencePressure(100).density);
});
