import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {campaignBossKillGold,CAMPAIGN_BOSS_GOLD_COLORS,campaignContactDamage,nominalUpgradeGold,stageGoldProfile,stageGoldRate} from '../src/games/star-breaker/core/stageEconomyV77.js';
import {combatDungeonMission,trialBossStats} from '../src/games/star-breaker/core/dungeonCombatV64.js';
import {stageScale} from '../src/games/star-breaker/core/campaignV30.js';

globalThis.window??={addEventListener(){},removeEventListener(){}};
const engine=config=>new GameEngine({width:360,height:780,getContext:()=>({})},config);
function active(config){
 const e=engine(config);e.running=true;e.state.start();return e;
}
function seedRandom(seed){
 const restore=Math.random;
 Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 return ()=>{Math.random=restore;};
}
test('V83 preserves early health and contact damage but eases growth past stage 50',()=>{
 assert.equal(stageScale(1).hp,1);
 assert.equal(stageScale(50).hp,1.04**49);
 assert.deepEqual(campaignContactDamage(1),{normal:8,boss:25});
 assert.deepEqual(campaignContactDamage(50),{normal:16,boss:50});
 const old150Hp=1.04**49*3.5**1.7, hpRatio=stageScale(150).hp/old150Hp;
 assert.ok(hpRatio>.87&&hpRatio<.9);
 assert.equal(campaignContactDamage(150).normal.toFixed(2),'22.24');
 assert.equal(campaignContactDamage(150).boss.toFixed(2),'69.50');
 for(let stage=51;stage<=500;stage++){
  assert.ok(stageScale(stage).hp>stageScale(stage-1).hp);
  const prev=campaignContactDamage(stage-1),next=campaignContactDamage(stage);
  assert.ok(next.normal>prev.normal&&next.boss>prev.boss);
 }
});
test('stage gold checkpoints use all seven nominal tracks and a separate continuous logarithm per hundred',()=>{
 for(const [s,rate,cost,gold] of [[1,.8,27,22],[100,.7,687,481],[200,.6,4759,2855],[300,.5,34184,17092],[400,.4,274653,109861]]){
  const plan=stageGoldProfile(s);
  assert.equal(plan.rate,rate);
  assert.equal(nominalUpgradeGold(plan.level),cost);
  assert.equal(plan.target,gold);
 }
 assert.equal(stageGoldRate(150).toFixed(3),'0.642');
 assert.equal(stageGoldRate(500).toFixed(3),'0.378');
 assert.equal(stageGoldRate(1000).toFixed(3),'0.308');
 assert.ok(stageGoldRate(451)<stageGoldRate(450));
 assert.ok(stageGoldRate(401)<.4);
 assert.ok(stageGoldRate(400)<stageGoldRate(399));
 assert.equal(engine({campaignStage:1000}).campaignStage,500);
});
test('campaign retains the one-gold floor and all seven bosses award gold',()=>{
 const e=active({campaignStage:400});
 const kill=type=>e.awardEnemy({type,isBoss:type==='boss',getReward:()=>({score:0,xp:0})});
 e.state.elapsedTime=250;
 const budget=stageGoldProfile(400);
 for(let i=0;i<budget.normalPoints+30;i++)kill('normal');
 assert.equal(e.totalGold,budget.normalBudget+30);
 const saved=e.snapshot(),resume=active({campaignStage:400});resume.restore(saved);
 resume.awardEnemy({type:'normal',getReward:()=>({score:0,xp:0})});
 assert.equal(resume.totalGold,budget.normalBudget+31);
 for(let i=0;i<6;i++)kill('boss');
 const firstSix=CAMPAIGN_BOSS_GOLD_COLORS.slice(0,6).reduce((sum,color)=>sum+campaignBossKillGold(budget,color),0);
 assert.equal(e.totalGold,budget.normalBudget+30+firstSix);
 assert.equal(e.campaignWon,false);
 e.bossSpawnCount=7;kill('boss');
 assert.equal(e.campaignWon,true);
 assert.equal(e.totalGold,budget.normalBudget+30+firstSix+campaignBossKillGold(budget,'purple'));
});
test('kill research boosts kill gold only, and passive production boosts only timed gold',()=>{
 const e=active({campaignStage:100});
 e.permanent.goldGain=.4;e.permanent.goldRate=.25;e.shopLevels.goldRate=1;
 const type='tank';
 e.awardEnemy({type,getReward:()=>({score:0,xp:0})});
 assert.ok(Math.abs(e.totalGold-1.4*Math.floor(stageGoldProfile(100).normalBudget*3/stageGoldProfile(100).normalPoints))<1e-9);
 const kills=e.totalGold;
 e.update(.1);
 assert.ok(Math.abs(e.totalGold-kills-.0125)<1e-9);
});
test('first otherwise-eligible automatic or manual shot is delayed exactly .2s; snapshot and second shot preserve cadence',()=>{
 for(const config of [{campaignStage:1},{campaignTrial:1}]){
  const e=active(config);let t=2.3;e.state.elapsedTime=t;
  if(config.campaignTrial)e.manualAim=true;
  else{e.spawnEnemy({side:1});Object.assign(e.enemies.at(-1),{x:e.player.x+140,y:e.player.y,hp:50,maxHp:50});}
  e.autoAttack(0);
  assert.ok(Math.abs(e.firstShotAt-2.5)<1e-8);
  assert.equal(e.weaponManager.projectiles.length,0);
  const saved=e.snapshot(),f=active(config);f.restore(saved);
  if(config.campaignTrial)f.manualAim=true;
  assert.ok(Math.abs(f.firstShotAt-2.5)<1e-8);
  f.state.elapsedTime=t+.19;f.autoAttack(0);
  assert.equal(f.weaponManager.projectiles.length,0);
  f.state.elapsedTime=t+.2;f.autoAttack(0);
  assert.equal(f.weaponManager.projectiles.length,1);
  assert.equal(f.firstShotAt,0);
  const cooldown=f.weaponManager.weapons.laser.cooldownRemaining;
  f.state.elapsedTime+=cooldown;
  f.weaponManager.updateWeapons(cooldown);
  f.autoAttack(0);
  assert.equal(f.weaponManager.projectiles.length,2);
 }
});
test('crit preview and actual gain five points; HP research scales new purchases and heals by the gain without scaling evolution',()=>{
 const e=active({});
 e.permanent.maxHp=.4;e.player.maxHp=140;e.player.hp=100;e.gold=100;
 assert.equal(e.getShop().find(x=>x.id==='maxHp').next,'168');
 assert.equal(e.getShop().find(x=>x.id==='critDamage').next,'+5%');
 assert.equal(e.buyUpgrade('maxHp'),true);
 assert.equal(e.player.maxHp,168);assert.equal(e.player.hp,128);
 assert.equal(e.buyUpgrade('critDamage'),true);
 assert.equal(e.coreCombatStats.critDamage,1.05);
 assert.equal(e.getShop().find(x=>x.id==='critDamage').next,'+10%');
});
test('starter clears with the kill floor and continuous passive production',()=>{
 const strategies=[
  {sequence:['damage','regen','damage','attackSpeed','regen','maxHp','damage']},
  {sequence:['goldRate','damage','attackSpeed','regen','damage','regen','maxHp','damage']}
 ];
 // Removing XP-level damage in V87 changes the margin of close fights.
 // Count regular and boss gold separately from passive production.
 for(const {sequence} of strategies){
  let clears=0;
  for(const seed of [27,41,53]){
   const restore=seedRandom(seed);
   try{
    const game=active({campaignStage:1});
    game.bossPriority=true;
    let pick=0,overflowKills=0,passiveGold=0,bossGold=0;
    const award=game.awardEnemy.bind(game),profile=stageGoldProfile(1);
    game.awardEnemy=enemy=>{
     if(!enemy.rewardGiven&&enemy.isBoss)bossGold+=campaignBossKillGold(profile,enemy.colorId,game.bossKills+1);
     if(!enemy.rewardGiven&&!enemy.isBoss&&game.campaignNormalGoldPoints>=profile.normalPoints)overflowKills++;
     return award(enemy);
    };
    for(let i=0;i<60*720&&!game.state.gameOver;i++){
     if(i%9===0&&game.buyUpgrade(sequence[Math.min(pick,sequence.length-1)]))pick++;
     passiveGold+=game.goldRate/60;
     game.update(1/60);
    }
    assert.ok(Math.abs(game.totalGold-profile.normalBudget-bossGold-overflowKills-passiveGold)<1e-6,JSON.stringify({gold:game.totalGold,bossGold,normalBudget:profile.normalBudget,overflowKills,passiveGold,seed}));
    if(game.campaignWon)clears++;
   }finally{restore();}
  }
  assert.ok(clears>=2,`expected at least two stage 1 clears with ${sequence.join(', ')}; got ${clears}`);
 }
});
test('quarter HP four-boss setup stays an independent 30s dungeon and preserves color roles',()=>{
 for(let difficulty=1;difficulty<=10;difficulty++){
  const one=combatDungeonMission({kind:0,difficulty}),four=combatDungeonMission({kind:1,difficulty});
  assert.equal(one.limit,30);
  assert.equal(four.limit,30);
  assert.equal(four.bossHp,one.bossHp/4);
  const stats=four.bosses.map(({color})=>trialBossStats(four,color,difficulty));
  assert.ok(stats.every(s=>s.maxHp===one.bossHp/4));
  assert.ok(stats[1].speed>stats[0].speed);
 }
});

test('campaign boss gold follows actual color from 3x to 5x, even out of order',()=>{
 for(const stage of [1,2,10,100,500]){
  const p=stageGoldProfile(stage),normal=Math.max(1,Math.round(p.normalBudget/p.normalPoints));
  const rewards=CAMPAIGN_BOSS_GOLD_COLORS.map(color=>campaignBossKillGold(p,color,1));
  assert.equal(rewards[0],3*normal);
  assert.equal(rewards.at(-1),5*normal);
  assert.deepEqual(rewards,[...rewards].sort((a,b)=>a-b));
 }
 const e=active({campaignTrial:1});
 e.trialStatus[1]='active';
 e.awardEnemy({type:'boss',isBoss:true,colorId:'yellow',trialId:1,getReward:()=>({score:0,xp:0})});
 assert.equal(e.totalGold,75);
});
