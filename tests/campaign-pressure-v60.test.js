import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {campaignPressure,isHardCampaignStage,tunedEnemyInterval} from '../src/games/star-breaker/core/balance.js';
import {stageScale} from '../src/games/star-breaker/core/campaignV30.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const engine=config=>new GameEngine({width:360,height:780,getContext:()=>({})},config);

test('fresh campaign opens at 0 combat gold, research adds on top, and dungeon and resume values stay intact',()=>{
 const campaign={labV50:{startGold:3},growth:{coins:12_345}};
 assert.equal(engine({campaignStage:1}).gold,0);
 const run=engine({campaign,campaignStage:1});
 assert.equal(run.gold,75);
 assert.equal(run.campaign.growth.coins,12345);
 assert.equal(engine({campaign,campaignTrial:1}).gold,115);
 assert.equal(engine({campaign,betaStartingGold:2400}).gold,75);
 const betaCampaign={...campaign,betaV76:{}};
 assert.equal(engine({campaign:betaCampaign,betaStartingGold:2400}).gold,2475);
 assert.equal(engine({campaign:betaCampaign,betaStartingGold:40000}).gold,40075);
 assert.equal(engine({campaign:betaCampaign,betaStartingGold:-2}).gold,75);
 assert.equal(engine({campaign:betaCampaign,campaignTrial:1,betaStartingGold:2400}).gold,115);
 run.gold=27;
 const resumed=engine({campaign,campaignStage:1});
 resumed.restore(run.snapshot());
 assert.equal(resumed.gold,27);
});

test('Stage 1 is neutral, ordinary pressure rises, fifth and tenth stages have graded extra enemies',()=>{
 assert.deepEqual(campaignPressure(1),{hard:false,density:1,enemyHp:1,enemyDamage:1,bossHp:1,bossDamage:1});
 let normal=0;
 for(let stage=1;stage<=500;stage++){
  assert.equal(isHardCampaignStage(stage),stage%5===0);
  const p=campaignPressure(stage);
  if(p.hard){
   const ratio=p.density/campaignPressure(stage-1).density;
   const bracket=Math.min(5,Math.ceil(Math.ceil(stage/10)/2));
   const factor=(10+bracket*(stage%10===0?2:1))/10;
   assert.ok(ratio>=factor&&ratio<factor+.03,'stage '+stage+' density ratio '+ratio);
  }else{
   assert.ok(stage<=100?p.density>=normal:p.density===campaignPressure(101).density);
   normal=p.density;
  }
 }
 assert.ok(campaignPressure(99).density>1.65);
 assert.ok(campaignPressure(100).enemyHp>=1.7);
});

test('fresh campaign actually emits a harder regular wave; daily dungeons keep their existing spawn density',()=>{
 function count(stage,campaignTrial=0){
  const game=engine({campaignStage:stage,campaignTrial});
  game.running=true;game.state.start();
  game.state.elapsedTime=70;
  // Compare like-for-like while the same boss is alive, not the special
  // first tutorial's pre-boss wave against regular combat.
  if(!campaignTrial){game.spawnBoss();game.autoAttack=()=>{};game.checkPlayerCollisions=()=>{};}
  game.nextBossTime=Infinity;
  let n=0;
  game.spawnEnemy=()=>{n++;};
  game.startTrial=()=>false;game.updateTrials=()=>{};
  for(let i=0;i<1800;i++)game.update(1/60);
  return n;
 }
 const stageOne=count(1), nine=count(9), ten=count(10), late=count(99);
 assert.ok(stageOne>0&&nine>=stageOne);
 assert.ok(ten>nine,`${nine}->${ten}`);
 assert.ok(late>=stageOne*1.5,`${stageOne}->${late}`);
 assert.equal(count(1,2),count(100,2));
});

test('later campaign regular enemies and bosses are stronger than the previous multiplier alone',()=>{
 const game=engine({campaignStage:100});
 game.state.elapsedTime=90;
 const random=Math.random;
 try {
  Math.random=()=>.99;
  game.spawnEnemy();
  game.spawnBoss();
 } finally {Math.random=random;}
 const [enemy,boss]=game.enemies;
 const stage1=engine({campaignStage:1});stage1.state.elapsedTime=90;
 try {
  Math.random=()=>.99;
  stage1.spawnEnemy();
  stage1.spawnBoss();
 } finally {Math.random=random;}
 assert.ok(enemy.maxHp>stage1.enemies[0].maxHp*stageScale(100).hp);
 assert.ok(boss.maxHp>stage1.enemies[1].maxHp*stageScale(100).hp);
});
