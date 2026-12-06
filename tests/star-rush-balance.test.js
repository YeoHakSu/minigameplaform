import test from "node:test";import assert from "node:assert/strict";
import {capturePrice,bodyDamageBonus,openingProgress,enemyInterval,enemyScales,bossScale,goldBonus,healBonus,specialValue} from "../src/games/star-breaker/core/balance.js";
import Fleet,{mergeResult,randomIdentity} from "../src/games/star-breaker/core/Fleet.js";
test("recruit pricing and level caps",()=>{assert.equal(capturePrice(0),5);assert.equal(capturePrice(10),45);assert.equal(capturePrice(20),105);assert.equal(bodyDamageBonus(1),0);assert.equal(bodyDamageBonus(100),.35);});
test("difficulty follows actual unlock time, not player level",()=>{assert.equal(openingProgress(70,null),0);assert.equal(openingProgress(100,100),0);assert.equal(openingProgress(145,100),.5);assert.equal(openingProgress(190,100),1);assert.ok(enemyInterval(60,null)>enemyInterval(180,60));assert.ok(enemyScales(600,60).hp>enemyScales(300,60).hp);assert.ok(bossScale(1,false)<bossScale(2,true));});
test("economic helpers retain caps; modules no longer grant passive economy or healing",()=>{assert.equal(goldBonus(100),2);assert.equal(healBonus(100,200),8);assert.equal(specialValue("red",27),150);assert.equal(specialValue("purple",27),150);const f=new Fleet({state:{level:15},bossKills:4,player:{maxHp:100}});f.units=[{shape:"hexagon",colorId:"green",slot:0},{shape:"hexagon",colorId:"yellow",slot:1}];assert.equal(f.bonuses.heal,0);assert.equal(f.bonuses.gold,0);assert.match(f.unitDetails(f.units[0]),/이동속도/);assert.match(f.unitDetails(f.units[1]),/반사/);});
test("recruit identity and evolution stay compatible",()=>{assert.equal(randomIdentity(()=>.99,100,false).colorId,"white");assert.equal(mergeResult({shape:"triangle",colorId:"red",level:10},{shape:"triangle",colorId:"blue"}),null);});

import {allowedSpeed,advanceFrame,lifeGoal,lifePower,addLifeCharge,spendLife,lifeChargeFor} from "../src/games/star-breaker/core/runProgress.js";
test("speed cannot unlock premium and stops at pause",()=>{assert.equal(allowedSpeed(4),1);assert.equal(allowedSpeed(5),1);let steps=0;const e={speed:3,running:true,state:{paused:false},update(){steps++;if(steps===2)this.state.paused=true;}};advanceFrame(e,.016);assert.equal(steps,2);});
test("life progress carries excess, spends lives and doubles damage",()=>{const s={lifeCharge:0,lives:0,livesEarned:0,livesUsed:0};addLifeCharge(s,265);assert.equal(s.lives,2);assert.equal(s.lifeCharge,5);assert.equal(lifeGoal(s.livesEarned),256);assert.equal(spendLife(s),true);assert.equal(lifePower(s.livesUsed),2);assert.equal(spendLife(s),true);assert.equal(lifePower(s.livesUsed),4);assert.equal(spendLife(s),false);assert.equal(lifeChargeFor("boss"),25);});

import {threatTier,lateThreat,coreVisualTier,hpLabel} from "../src/games/star-breaker/core/balance.js";
test("visual progression and readable enemy HP",()=>{assert.equal(threatTier(60),0);assert.equal(threatTier(150),1);assert.equal(lateThreat(60),1);assert.ok(lateThreat(600)>lateThreat(300));assert.equal(coreVisualTier({damage:3},1,0),0);assert.equal(coreVisualTier({},1,2),0);assert.deepEqual([99,100,199,200,299,300,1000].map(damage=>coreVisualTier({damage})),[0,1,1,2,2,3,10]);assert.equal(hpLabel(23.2),"24");assert.equal(hpLabel(1250),"1.3K");});

import {awardLifeSets,collectionProgress,SET_COLORS,SET_SHAPES,clearRevivalEnemies,REVIVE_INVULNERABILITY} from "../src/games/star-breaker/core/runProgress.js";
test("ten core sets, distinct fleet slots, persistent claims",()=>{const s={collection:new Set(SET_COLORS.flatMap(c=>SET_SHAPES.map(shape=>c+":"+shape))),lifeClaims:new Set(),lives:0,livesEarned:0,units:[]};awardLifeSets(s);awardLifeSets(s);assert.equal(s.lives,4);const units=(cs,shape='triangle',level=1)=>cs.map(colorId=>({colorId,shape,level}));s.units=units(Array(6).fill('red'),'hexagon',10);awardLifeSets(s);assert.equal(s.lives,5);s.units=units(['red','red','red','orange','orange','orange']);awardLifeSets(s);assert.equal(s.lives,6);s.units=units(Array(6).fill('yellow'));awardLifeSets(s);assert.equal(s.lives,7);s.units=units(['green','green','green','blue','blue','blue'],'square');awardLifeSets(s);assert.equal(s.lives,8);s.units=['triangle','square','pentagon','hexagon','triangle','square'].map(shape=>({shape,colorId:'purple',level:1}));awardLifeSets(s);assert.equal(s.lives,9);s.units=units(SET_COLORS,'pentagon');awardLifeSets(s);assert.equal(s.lives,10);s.units=[];awardLifeSets(s);assert.equal(s.lives,10);const progress=collectionProgress(s.collection,s.units,s.lifeClaims);assert.equal(progress.length,10);assert.equal(progress.filter(v=>v.hidden).length,5);assert.ok(progress.every(v=>v.claimed&&v.lights.every(Boolean)));assert.equal(collectionProgress(new Set(),[{colorId:'yellow',shape:'triangle'}]).find(v=>v.id==='gold').count,1);});
test("revival clears combat mobs but preserves bosses and comets",()=>{const enemies=[{alive:true,type:"normal"},{alive:true,isBoss:true},{alive:true,isComet:true},{alive:true,type:"tank"}];const e={enemies,defeatEnemy(v){v.alive=false;}};clearRevivalEnemies(e);assert.equal(e.enemies.length,2);assert.equal(e.enemies[0].isBoss,true);assert.equal(REVIVE_INVULNERABILITY,10);});

import {coreBaseDamage,coreHitDamage,enemyHealth,bossHealth,damageLabel,FLEET_BASE_DAMAGE} from "../src/games/star-breaker/core/balance.js";
import {getWeaponConfig} from "../src/games/star-breaker/weapons/configs/weaponConfig.js";
test("low-number combat starts at one and upgrades add one",()=>{assert.equal(getWeaponConfig("laser").damage,1);assert.deepEqual([0,1,2,3].map(coreBaseDamage),[1,2,3,4]);assert.equal(enemyHealth("normal",0,null),1);assert.equal(enemyHealth("fast",0,null),1);assert.equal(enemyHealth("normal",30,null),1);assert.equal(bossHealth(1),50);assert.ok(bossHealth(2)>bossHealth(1));assert.equal(FLEET_BASE_DAMAGE,1);assert.equal(coreHitDamage(3,1,1,4),12);assert.equal(damageLabel(1.3),"1.3");});

import {evolutionOffer,unitXpGoal,featureUnlocked,SHAPE_WEIGHTS,GRUNT_CHANCE,RAINBOW_CHANCE} from "../src/games/star-breaker/core/Fleet.js";
import {BOSS_ORDER,chapterNumber,chapterProgress} from "../src/games/star-breaker/core/balance.js";
test("staged unlocks, 5x XP and seven bosses per chapter",()=>{assert.equal(unitXpGoal({shape:'triangle',level:1}),100);assert.equal(unitXpGoal({shape:'hexagon',level:1}),800);assert.equal(featureUnlocked(2,'evolution'),false);assert.equal(featureUnlocked(3,'evolution'),true);assert.equal(featureUnlocked(3,'synergy'),false);assert.equal(featureUnlocked(4,'synergy'),true);assert.equal(BOSS_ORDER.length,7);assert.equal(chapterNumber(7),2);assert.equal(chapterProgress(7),0);assert.ok(Object.values(SHAPE_WEIGHTS).reduce((a,b)=>a+b,0)<100);assert.equal(evolutionOffer({shape:'triangle',level:10,evolutionFailures:1}).chance,85);assert.equal(evolutionOffer({shape:'triangle',level:9}),null);});

import {chapterLabel} from "../src/games/star-breaker/core/balance.js";
test("localized chapter names",()=>{assert.equal(chapterLabel(1,'ko'),'챕터 1');assert.equal(chapterLabel(2,'ja'),'第2章');assert.equal(chapterLabel(3,'en'),'Chapter 3');});

import {relicProgress,awardRelics,runSpeeds,allowedRunSpeed,TRIALS,trialPower,MAX_TRIAL_LIVES,relicMergeColor,relicBonuses} from "../src/games/star-breaker/core/runProgress.js";
test('V31 relic claims come only from permanent draws; speeds remain unlocked',()=>{const e={campaign:{growth:{relics:{damage:1,hp:2}}},lifeClaims:new Set(),state:{elapsedTime:0},player:{maxHp:100,hp:100},bossKills:7};awardRelics(e);assert.equal(e.lifeClaims.size,2);assert.equal(relicProgress(new Set(),[],e.lifeClaims,0,[],e).find(v=>v.id==='passive:3').level,2);assert.equal(e.player.maxHp,100);assert.deepEqual(runSpeeds(),[.5,1,2,3,4,5]);assert.equal(allowedRunSpeed(5,e.lifeClaims),5);let seconds=0;advanceFrame({availableSpeeds:[.5,1],speed:.5,running:true,state:{paused:false},update(dt){seconds+=dt;}},.02);assert.equal(seconds,.01);});

test("revival clears mobs without farming rewards",()=>{const mob={alive:true,type:'normal',hp:5},boss={alive:true,isBoss:true,hp:100},e={enemies:[mob,boss],defeatEnemy(){throw Error("revival must not grant rewards");}};clearRevivalEnemies(e);assert.equal(mob.rewardGiven,true);assert.equal(mob.hp,0);assert.deepEqual(e.enemies,[boss]);});

import {normalizeQueue,queueAllows,consumeReservation,inSlowZone,protectedStep,reserveEnemy} from '../src/games/star-breaker/core/recruitQueue.js';
test('ordered recruitment never skips and protection uses active real time',()=>{const queue=normalizeQueue(['red','blue','yellow','red','invalid']);assert.deepEqual(queue,['red','blue','yellow','red']);assert.equal(queueAllows(queue,{colorId:'yellow'}),false);assert.deepEqual(consumeReservation(queue,{colorId:'red'}),['blue','yellow','red']);assert.equal(inSlowZone(181),.5);assert.equal(inSlowZone(182),1);assert.equal(protectedStep(5,.15,3),4.95);const e={recruitQueue:queue,enemies:[],width:960,height:1200,playTone(){}};const v={alive:true,capturable:true,colorId:'red',radius:26,x:-30,y:300};assert.equal(reserveEnemy(e,v),true);assert.equal(v.recruitShield,5);assert.ok(v.x>=v.radius);e.enemies.push(v);assert.equal(reserveEnemy(e,{...v}),false);});




import {upgradeCooldown,upgradeCost,slotCapacity,coreSize,shapeSpawnMultiplier} from '../src/games/star-breaker/core/betaConfig.js';
test('V76 halves V75 battle attack speed gain per upgrade but preserves the base attack rate',()=>{assert.equal(1/upgradeCooldown(0),1);assert.equal(1/upgradeCooldown(20),3.25);assert.ok(Math.abs(1/upgradeCooldown(10)-2.125)<1e-9);for(let i=0;i<20;i++)assert.ok(upgradeCooldown(i)>upgradeCooldown(i+1));assert.equal(upgradeCooldown(21),upgradeCooldown(20));assert.ok(upgradeCost('damage',2,10)<Math.ceil(2*1.45**10));});

test('Legacy balance helpers remain readable; V30 speeds are all available',()=>{assert.deepEqual([0,2,4,6,7,9,11,13,15,17].map(n=>slotCapacity(n)),[0,0,0,0,1,2,3,4,5,6]);assert.equal(slotCapacity(0,true),6);assert.equal(shapeSpawnMultiplier(false),1);assert.equal(shapeSpawnMultiplier(true),10);assert.deepEqual(runSpeeds(new Set(),true),[.5,1,2,3,4,5]);assert.deepEqual(runSpeeds(new Set(),false),[.5,1,2,3,4,5]);assert.equal(coreSize(0),1);assert.equal(coreSize(99),1);assert.equal(coreSize(100),1.1);assert.equal(coreSize(300),1.3);});

import {enemyInterval as oldIntervalV45,tunedEnemyInterval,MIN_ENEMY_INTERVAL} from '../src/games/star-breaker/core/balance.js';
test('Opening enemy density stays low until recruitment and ramps gradually afterwards',()=>{assert.equal(tunedEnemyInterval(0,null),2.2);assert.equal(tunedEnemyInterval(0,null,.4,true),4.4);assert.equal(tunedEnemyInterval(300,null),2.2);for(const t of [0,30,60,80,120,180,240,360,480,600]){assert.ok(tunedEnemyInterval(t,0)>=MIN_ENEMY_INTERVAL);assert.ok(tunedEnemyInterval(t,0)>=tunedEnemyInterval(t+1,0));assert.equal(tunedEnemyInterval(t,0,.4,true),2*tunedEnemyInterval(t,0));}assert.ok(Math.abs(tunedEnemyInterval(240,0)-.8)<1e-9);assert.equal(tunedEnemyInterval(1000,0),MIN_ENEMY_INTERVAL);});

import {ACHIEVEMENTS,achievementBonuses,earnedAchievements} from '../src/games/star-breaker/core/achievements.js';
import {spawnWeights,recruitResult} from '../src/games/star-breaker/core/Fleet.js';
test('V46 piercing and capped spawn weights',()=>{assert.deepEqual([0,1,2,3,4].map(l=>upgradeCost('piercing',20,l)),[20,80,320,1280,5120]);assert.deepEqual(spawnWeights(1800),spawnWeights(36000));assert.equal(spawnWeights(1800).hexagon,.0001);assert.ok(spawnWeights(1800,true).hexagon>spawnWeights(1800).hexagon);assert.ok(spawnWeights(1800,false,100).hexagon>spawnWeights(1800).hexagon);});
test('V46 recruitment never evolves, rejects lower rank and fixed cap',()=>{const u={colorId:'red',shape:'triangle',level:10};assert.equal(recruitResult(u,u),null);assert.equal(recruitResult(u,{colorId:'red',shape:'square'}).shape,'square');assert.equal(recruitResult({colorId:'red',shape:'square'},u),null);assert.equal(recruitResult({...u,level:1},u).level,2);assert.equal(recruitResult(u,{colorId:'blue',shape:'square'}),null);});
test('Permanent achievement registry keeps combat IDs unique and prevents duplicate awards',()=>{
 const ids=ACHIEVEMENTS.map(a=>a.id);
 assert.equal(new Set(ids).size,ids.length);
 const e={state:{elapsedTime:0},bossKills:5,campaign:{growth:{relics:{damage:1}}},lifeClaims:new Set(),fleet:{units:[]},player:{maxHp:100,hp:100}};
 awardRelics(e);
 assert.ok(e.lifeClaims.has('passive:1'));
 const earned=earnedAchievements(e);
 assert.ok(earned.some(a=>a.id==='first:boss'));
 assert.ok(!earned.some(a=>a.id.startsWith('relic:')));
 assert.ok(achievementBonuses(earned.map(a=>a.id)).damage>0);
 assert.equal(earnedAchievements(e,earned.map(a=>a.id)).length,0);
 e.betaMode=true;
 assert.equal(earnedAchievements(e).length,0);
});
test('V30 speed selection is independent of module collection and relics',()=>{assert.deepEqual(runSpeeds(new Set()),[.5,1,2,3,4,5]);assert.deepEqual(runSpeeds(new Set(['passive:1'])),[.5,1,2,3,4,5]);assert.equal(allowedRunSpeed(9,new Set()),1);});

import {achievementLevel,upgradeAchievement,upgradeAchievementCost,runShardReward,rewardFinishedRun} from '../src/games/star-breaker/core/achievements.js';
test('Unlocked achievements immediately grant maximum level',()=>{const id=ACHIEVEMENTS[0].id,p={achievements:[id],starShards:100};assert.equal(achievementLevel(p.achievements,{},id),10);assert.equal(achievementLevel(p.achievements,{[id]:2},id),10);assert.equal(achievementLevel([],{},id),0);assert.equal(upgradeAchievement(p,id),null);assert.equal(upgradeAchievementCost(10),null);assert.equal(achievementBonuses(p.achievements,{}).damage,ACHIEVEMENTS[0].amount*10);});
test('V47 shards reward completed runs, beta and immediate deaths excluded, no double payment',()=>{assert.equal(runShardReward({time:59}),0);assert.equal(runShardReward({time:300,bossKills:3,relicCount:1}),24);assert.equal(runShardReward({time:300,bossKills:3,relicCount:1,beta:true}),0);const p=rewardFinishedRun({starShards:0},'run1',24);assert.equal(p.starShards,24);assert.equal(rewardFinishedRun(p,'run1',24),p);assert.equal(rewardFinishedRun(p,'run1',30).starShards,30);assert.equal(rewardFinishedRun(p,'run2',10).starShards,34);});

import {firstFreeSlot,gainUnitXp,SLOT_COLORS} from '../src/games/star-breaker/core/Fleet.js';
test('V31 persistent slots preserve duplicate followers and discard invalid slots',()=>{const f=new Fleet({slotCapacity:2});f.units=[{slot:0,colorId:'red',shape:'triangle',level:1},{slot:1,colorId:'red',shape:'triangle',level:1},{slot:5,colorId:'blue',shape:'square',level:2}];f.ensureSlots();assert.equal(f.units.length,2);assert.deepEqual(f.units.map(u=>u.slot),[0,1]);});
test('V31 five basic colors spawn and fifteen abilities exist',()=>{const vals=[0,.99];assert.equal(randomIdentity(()=>vals.shift(),0,true,false,1).colorId,'homing');assert.equal(SLOT_COLORS.length,15);assert.equal(randomIdentity(()=>0,0,true,false,0).capturable,false);});
test('V49 combat XP accumulates, carries excess and caps at 10 without changing shape',()=>{const u={shape:'triangle',level:1,xp:0};assert.equal(gainUnitXp(u,75),0);assert.equal(u.xp,75);assert.equal(gainUnitXp(u,30),1);assert.equal(u.level,2);assert.equal(u.xp,5);assert.equal(gainUnitXp(u,1e6),8);assert.equal(u.level,10);assert.equal(u.shape,'triangle');assert.equal(u.xp,0);assert.equal(gainUnitXp(u,100),0);});

import {emptyBossBuffs,rollBossReward,applyBossBuff,bossBuffLabel} from '../src/games/star-breaker/core/bossBuffs.js';
test('V50 boss reward choices are unique and purple is triple',()=>{const a=rollBossReward('purple',()=>0);assert.equal(a.multiplier,3);assert.equal(new Set(a.options).size,3);assert.equal(rollBossReward('red',()=>0).multiplier,1);let b=applyBossBuff(emptyBossBuffs(),'damage',3);b=applyBossBuff(b,'damage',1);assert.ok(Math.abs(b.damage-.4)<1e-9);assert.equal(bossBuffLabel('crit',3),'치명타 확률 +3%');});
test('V30 module attack mode and displayed per-hit stats match growth',()=>{const f=new Fleet({shopLevels:{damage:0},lifeMultiplier:1,relicAttack:1,fleetRelic:1,relicEffects:{speed:0}});const u={colorId:'red',shape:'triangle',level:1,attackType:'rapid'};const a=f.combatStats(u),b=f.combatStats(u,2);assert.equal(a.mode,'red');assert.equal(a.damage,0);assert.equal(b.rate,0);assert.equal(f.buffValue(u),1);assert.equal(f.configure(0,'attackType','rapid'),false);});

import {normalizeBossBuffs,bossBuffGain} from '../src/games/star-breaker/core/bossBuffs.js';
import {FLEET_EFFECT_KIND,makeFleetEffect} from '../src/games/star-breaker/core/fleetEffects.js';
test('V51 boss crit cap clamps purple bonus and removes maxed crit from choices',()=>{const b=applyBossBuff({...emptyBossBuffs(),crit:.18},'crit',3);assert.equal(b.crit,.2);assert.equal(bossBuffLabel('crit',3,{crit:.18}),'치명타 확률 +2%');assert.equal(bossBuffGain('crit',3,b),0);assert.equal(normalizeBossBuffs({crit:.8}).crit,.2);assert.equal(rollBossReward('purple',()=>.8,b,['crit','damage']).options.includes('crit'),false);assert.equal(rollBossReward('red',()=>0,b).options.length,3);});
test('V51 all six fleet colors have distinct visual effects',()=>{assert.equal(new Set(Object.values(FLEET_EFFECT_KIND)).size,6);const fx=makeFleetEffect('chain',1,2,3,4,'#fff',2,.25);assert.equal(fx.until,2.25);assert.equal(fx.kind,'chain');});

test('V52 fractional boss buffs are preserved in hit damage and combat labels',()=>{assert.equal(coreHitDamage(1,1,1.5,1),1.5);assert.equal(coreHitDamage(100,1,1.5,1),150);assert.equal(coreHitDamage(1,2,1,1),1.01);assert.equal(damageLabel(1.5),'1.5');assert.equal(damageLabel(1.01),'1.01');});

import {bossBuffLevel,bossBuffCap,bossBuffMaxLevel,MAX_BOSS_BUFF_LEVEL} from '../src/games/star-breaker/core/bossBuffs.js';
test('V53 boss rewards cap at 99 levels and never offer maxed buffs',()=>{let b=applyBossBuff({...emptyBossBuffs(),damage:9.8},'damage',3);assert.equal(bossBuffLevel('damage',b),99);assert.equal(b.damage,bossBuffCap('damage'));assert.equal(bossBuffGain('damage',3,b),0);assert.equal(MAX_BOSS_BUFF_LEVEL,99);assert.equal(bossBuffLevel('crit',{crit:.2}),20);assert.equal(bossBuffMaxLevel('crit'),20);assert.equal(bossBuffMaxLevel('damage'),99);assert.equal(bossBuffLabel('crit',1),'치명타 확률 +1%');assert.equal(bossBuffLevel('crit',applyBossBuff(emptyBossBuffs(),'crit',3)),3);const max=Object.fromEntries(Object.keys(emptyBossBuffs()).map(k=>[k,bossBuffCap(k)]));assert.deepEqual(rollBossReward('purple',()=>0,max).options,[]);});

import {totalUpgradeLevel,AUTO_UPGRADE_LEVEL,RECRUIT_UPGRADE_LEVEL} from '../src/games/star-breaker/core/betaConfig.js';
test('V54 total upgrades unlock thresholds',()=>{assert.equal(totalUpgradeLevel({damage:15,attackSpeed:5,unknown:99}),20);assert.equal(AUTO_UPGRADE_LEVEL,15);assert.equal(RECRUIT_UPGRADE_LEVEL,50);});

import {coreEvolutionHp} from '../src/games/star-breaker/core/balance.js';
test('Core evolution adds 100 base HP every 100 upgrade levels',()=>{assert.deepEqual([0,1,2,3,10].map(coreEvolutionHp),[0,100,200,300,1000]);});

test('Boss enemies cannot be directly recruited even through the internal accept method',()=>{const boss={alive:true,isBoss:true,shape:'pentagon',colorId:'red'};const f=new Fleet({slotCapacity:1,enemies:[boss],gold:100});assert.equal(f.capture(boss),false);assert.equal(f.accept(boss,'pentagon','red'),false);assert.equal(boss.alive,true);assert.equal(f.engine.gold,100);assert.equal(f.units.length,0);});

import {FIRST_BOSS_TIME,BOSS_INTERVAL} from '../src/games/star-breaker/core/balance.js';
test('First boss gives players 60 seconds to prepare while later boss intervals remain 30 seconds',()=>{assert.equal(FIRST_BOSS_TIME,60);assert.equal(BOSS_INTERVAL,30);});

test('Hard trials have increased armor and progressively demanding health',()=>{assert.deepEqual(TRIALS.map(t=>t.armor),[0,72,0,0,144]);assert.ok(TRIALS[0].hp>=17000);for(let i=1;i<TRIALS.length;i++)assert.ok(TRIALS[i].hp>TRIALS[i-1].hp);assert.deepEqual(TRIALS.map(t=>t.duration),[40,45,50,55,60]);});

import {openingBossHealth,openingGoldMultiplier} from '../src/games/star-breaker/core/balance.js';
test('Beginner difficulty remains gentle until recruitment and restores normal stats afterwards',()=>{assert.equal(enemyHealth('normal',300,null),1);assert.equal(enemyScales(300,null).speed,.45);assert.equal(openingBossHealth(1,null,80),20);assert.equal(openingBossHealth(20,null,300),150);assert.equal(openingBossHealth(1,100,190),50);assert.equal(openingGoldMultiplier(80,null),2);assert.equal(openingGoldMultiplier(190,100),1);});

import OpeningPlayer from '../src/games/star-breaker/entities/Player.js';
test('Player contact damage has a half-second recovery window',()=>{const player=new OpeningPlayer(0,0);player.takeDamage(10);assert.equal(player.hp,90);player.takeDamage(10);assert.equal(player.hp,90);player.updateStatusEffects(.49);player.takeDamage(10);assert.equal(player.hp,90);player.updateStatusEffects(.02);player.takeDamage(10);assert.equal(player.hp,80);});

import {BETA_START_GOLD,BETA_START_SHARDS,AUTO_UPGRADE_INTERVAL} from '../src/games/star-breaker/core/betaConfig.js';
import {toggleBetaAchievement} from '../src/games/star-breaker/core/achievements.js';
test('Beta starts with gold but no shards and toggles maximum achievements',()=>{assert.equal(BETA_START_GOLD,1000000);assert.equal(BETA_START_SHARDS,0);assert.ok(Math.abs(AUTO_UPGRADE_INTERVAL-.1875)<1e-9);const p={achievements:[],achievementLevels:{},starShards:0},id=ACHIEVEMENTS[0].id,q=toggleBetaAchievement(p,id);assert.equal(achievementLevel(q.achievements,q.achievementLevels,id),10);const locked=toggleBetaAchievement(q,id);assert.equal(achievementLevel(locked.achievements,locked.achievementLevels,id),0);assert.equal(achievementLevel(toggleBetaAchievement(locked,id).achievements,{},id),10);assert.deepEqual(p.achievements,[]);});

import {withStartingShards,START_STAR_SHARDS} from '../src/games/star-breaker/core/achievements.js';
test('Shard allocation resets once to zero and subsequent earnings survive',()=>{assert.equal(withStartingShards().starShards,0);assert.equal(START_STAR_SHARDS,0);const old={starShards:1000055,startingShardsVersion:1,achievements:['first:boss'],achievementLevels:{'first:boss':2}};const p=withStartingShards(old);assert.equal(p.starShards,0);assert.deepEqual(p.achievements,old.achievements);assert.equal(achievementLevel(p.achievements,p.achievementLevels,'first:boss'),10);const earned=rewardFinishedRun(p,'new-run',24);assert.equal(withStartingShards(earned).starShards,24);assert.equal(old.starShards,1000055);});

import {claimAchievementRewards} from '../src/games/star-breaker/core/achievements.js';
test('V42 manual achievement rewards prevent duplicate and legacy claims',()=>{let p=withStartingShards({achievements:['first:boss'],campaign:{currency:100}});assert.equal(claimAchievementRewards(p,'all').campaign.currency,100);p={...p,achievements:[...p.achievements,'first:recruit']};p=claimAchievementRewards(p,'all');assert.equal(p.campaign.currency,100);assert.equal(p.campaign.growth.coins,100);assert.equal(claimAchievementRewards(p,'all').campaign.growth.coins,100);});
